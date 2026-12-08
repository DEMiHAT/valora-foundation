import "server-only";
import { siteOrigin } from "./site-origin";
import { postgresStore } from "./postgres-store";
import {
  readFile,
  writeFile,
  mkdir,
  rename,
  open,
  unlink,
  stat,
} from "node:fs/promises";
import { randomUUID, randomBytes } from "node:crypto";
import path from "node:path";
import { events, getEvent } from "@/data/events";
import { volunteerPrograms } from "@/data/volunteer-programs";
import {
  adminCommand,
  settleGatewayPayment,
  createDelegationRegistrations,
  type CapturedPayment,
  createRegistration,
  emptyState,
  publicCredential,
  consumeRate,
  updateMatrix,
  DomainError,
  claimEmail,
  finishEmail,
  createVolunteer,
  publicVolunteerCredential,
  volunteerCount as domainVolunteerCount,
  volunteerCommand,
  managedEventCommand,
  delegateViews,
  findEvent,
  type DomainState,
  type Runtime,
} from "./domain";
import {
  poCommand,
  poByEmail as domainPoByEmail,
  committeeDelegates as domainCommitteeDelegates,
  getOrCreateSession,
  gslAction as domainGslAction,
  timerAction as domainTimerAction,
  setAttendance as domainSetAttendance,
  postAnnouncement as domainPostAnnouncement,
  submitDocument as domainSubmitDocument,
  reviewDocument as domainReviewDocument,
  saveEvaluation as domainSaveEvaluation,
  lockEvaluation as domainLockEvaluation,
  submitReimbursement as domainSubmitReimbursement,
  decideReimbursement as domainDecideReimbursement,
  toggleAward as domainToggleAward,
  recordUpload as domainRecordUpload,
  getUpload as domainGetUpload,
  postNotification as domainPostNotification,
  deleteNotification as domainDeleteNotification,
  updateParticipantProfile as domainUpdateParticipantProfile,
  type PoCommandInput,
  type GslAction,
  type TimerAction,
  type DocumentSubmitInput,
  type EvaluationSaveInput,
  type ReimbursementSubmitInput,
  type UploadInput,
} from "./committee-domain";
import type {
  PresidingOfficer,
  CommitteeSession,
  DelegateDocument,
  Evaluation,
  Reimbursement,
  UploadMeta,
  Notification,
  NotificationAudience,
  Participant,
} from "./models";
import type {
  AdminCommand,
  RegistrationInput,
  RegistrationView,
  PublicCredential,
  DeliveryEnvelope,
  VolunteerInput,
  VolunteerRegistration,
  PublicVolunteerCredential,
  VolunteerCommand,
  ManagedEvent,
  ManagedEventCommand,
} from "./models";
const runtime: Runtime = {
  uuid: randomUUID,
  token: () => randomBytes(32).toString("hex"),
  now: () => new Date().toISOString(),
};
export interface Repository {
  importDelegation(inputs: RegistrationInput[]): Promise<RegistrationView[]>;
  settlePayment(payment: CapturedPayment): Promise<RegistrationView>;
  claimEmail(): Promise<DeliveryEnvelope | null>;
  finishEmail(
    id: string,
    lease: string,
    result: { sent: boolean; messageId?: string; error?: string }
  ): Promise<void>;
  snapshot(): Promise<DomainState>;
  importRegistration(
    input: RegistrationInput,
    actor: string
  ): Promise<RegistrationView>;
  command(command: AdminCommand, actor: string): Promise<RegistrationView>;
  volunteer(command: VolunteerCommand, actor: string): Promise<VolunteerRegistration>;
  importVolunteers(commands: VolunteerCommand[], actor: string): Promise<{ imported: number; skipped: number }>;
  manageEvent(command: ManagedEventCommand, actor: string): Promise<ManagedEvent>;
  verify(token: string, id?: string): Promise<PublicCredential | null>;
  delegateViews(email: string): Promise<RegistrationView[]>;
  poCommand(input: PoCommandInput, actor: string): Promise<PresidingOfficer>;
  poByEmail(email: string): Promise<PresidingOfficer | null>;
  committeeDelegates(eventId: string, committeeId: string): Promise<{ registration_id: string; name: string; portfolio: string }[]>;
  committeeSession(eventId: string, committeeId: string): Promise<CommitteeSession>;
  gslAction(eventId: string, committeeId: string, action: GslAction, actor: string): Promise<CommitteeSession>;
  timerAction(eventId: string, committeeId: string, action: TimerAction): Promise<CommitteeSession>;
  setAttendance(eventId: string, committeeId: string, registrationId: string, status: "PRESENT" | "ABSENT", actor: string): Promise<CommitteeSession>;
  postAnnouncement(eventId: string, committeeId: string, body: string, actor: string): Promise<CommitteeSession>;
  submitDocument(input: DocumentSubmitInput): Promise<DelegateDocument>;
  reviewDocument(documentId: string, action: "approve" | "revise" | "reject", feedback: string | undefined, actor: string): Promise<DelegateDocument>;
  saveEvaluation(input: EvaluationSaveInput): Promise<Evaluation>;
  lockEvaluation(evaluationId: string, actor: string): Promise<Evaluation>;
  submitReimbursement(input: ReimbursementSubmitInput): Promise<Reimbursement>;
  decideReimbursement(reimbursementId: string, action: "approve" | "reject" | "paid", actor: string): Promise<Reimbursement>;
  toggleAward(evaluationId: string, actor: string): Promise<Evaluation>;
  recordUpload(input: UploadInput): Promise<UploadMeta>;
  getUpload(id: string): Promise<UploadMeta | null>;
  postNotification(audience: NotificationAudience, title: string, body: string, actor: string): Promise<Notification>;
  deleteNotification(id: string, actor: string): Promise<Notification>;
  updateParticipantProfile(email: string, bio: string, photo: string | undefined): Promise<Participant>;
  rateLimit(key: string, limit: number, windowMs: number): Promise<boolean>;
  matrix(
    eventId: string,
    categoryId: string,
    portfolios: string[],
    capacity: number,
    actor: string
  ): Promise<void>;
  registerVolunteer(input: VolunteerInput): Promise<VolunteerRegistration>;
  verifyVolunteer(token: string, id?: string): Promise<PublicVolunteerCredential | null>;
  countVolunteers(programId?: string): Promise<number>;
}
const file = path.join(process.cwd(), ".data", "state.json");
async function readState(): Promise<DomainState> {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return emptyState();
    throw e;
  }
}
async function transact<T>(fn: (state: DomainState) => T): Promise<T> {
  await mkdir(path.dirname(file), { recursive: true });
  const lock = file + ".lock";
  let handle;
  for (let i = 0; i < 100; i++) {
    try {
      handle = await open(lock, "wx");
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      try {
        if (Date.now() - (await stat(lock)).mtimeMs > 60000) await unlink(lock);
      } catch {}
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  if (!handle)
    throw new DomainError(
      "BUSY",
      "The platform is busy. Please try again.",
      503
    );
  try {
    const state = await readState();
    const result = fn(state);
    const temp = file + "." + randomUUID();
    await writeFile(temp, JSON.stringify(state), { mode: 0o600 });
    await rename(temp, file);
    return result;
  } finally {
    await handle.close();
    await unlink(lock);
  }
}
class LocalRepository implements Repository {
  protected transact<T>(fn: (state: DomainState) => T): Promise<T> { return transact(fn); }
  importDelegation(inputs: RegistrationInput[]) {
    return this.transact(s => createDelegationRegistrations(s, inputs, events, runtime));
  }
  settlePayment(payment: CapturedPayment) {
    return this.transact(s => settleGatewayPayment(s, payment, events, runtime, appUrl()));
  }
  claimEmail() {
    return this.transact((s) => claimEmail(s, events, runtime, volunteerPrograms));
  }
  finishEmail(
    id: string,
    lease: string,
    result: { sent: boolean; messageId?: string; error?: string }
  ) {
    return this.transact((s) => finishEmail(s, id, lease, result, runtime));
  }
  snapshot() {
    return this.transact((s) => s);
  }
  importRegistration(input: RegistrationInput, actor: string) {
    return this.transact((s) =>
      createRegistration(s, input, events, runtime, actor)
    );
  }
  command(command: AdminCommand, actor: string) {
    return this.transact((s) =>
      adminCommand(s, command, events, runtime, actor, appUrl())
    );
  }
  volunteer(command: VolunteerCommand, actor: string) {
    return this.transact((s) => volunteerCommand(s, command, volunteerPrograms, runtime, actor));
  }
  importVolunteers(commands: VolunteerCommand[], actor: string) {
    return this.transact((state) => {
      let imported = 0, skipped = 0;
      for (const command of commands) {
        const email = command.email.trim().toLowerCase();
        if ((state.volunteers ?? []).some((item) => item.program_id === command.program_id && item.email === email)) {
          skipped++;
          continue;
        }
        volunteerCommand(state, command, volunteerPrograms, runtime, actor);
        imported++;
      }
      return { imported, skipped };
    });
  }
  manageEvent(command: ManagedEventCommand, actor: string) {
    return this.transact((state) => managedEventCommand(state, command, runtime, actor));
  }
  verify(token: string, id?: string) {
    return this.transact((s) =>
      publicCredential(s, token, events, runtime.now(), id)
    );
  }
  rateLimit(key: string, limit: number, windowMs: number) {
    return this.transact((s) => consumeRate(s, key, limit, windowMs, Date.now()));
  }
  delegateViews(email: string) {
    return this.transact((s) => delegateViews(s, email));
  }
  poCommand(input: PoCommandInput, actor: string) {
    return this.transact((s) => poCommand(s, input, events, runtime, actor));
  }
  poByEmail(email: string) {
    return this.transact((s) => domainPoByEmail(s, email));
  }
  committeeDelegates(eventId: string, committeeId: string) {
    return this.transact((s) => domainCommitteeDelegates(s, eventId, committeeId));
  }
  committeeSession(eventId: string, committeeId: string) {
    return this.transact((s) => getOrCreateSession(s, findEvent(events, eventId), committeeId, runtime));
  }
  gslAction(eventId: string, committeeId: string, action: GslAction, actor: string) {
    return this.transact((s) => domainGslAction(s, findEvent(events, eventId), committeeId, action, runtime, actor));
  }
  timerAction(eventId: string, committeeId: string, action: TimerAction) {
    return this.transact((s) => domainTimerAction(s, findEvent(events, eventId), committeeId, action, runtime));
  }
  setAttendance(eventId: string, committeeId: string, registrationId: string, status: "PRESENT" | "ABSENT", actor: string) {
    return this.transact((s) => domainSetAttendance(s, findEvent(events, eventId), committeeId, registrationId, status, runtime, actor));
  }
  postAnnouncement(eventId: string, committeeId: string, body: string, actor: string) {
    return this.transact((s) => domainPostAnnouncement(s, findEvent(events, eventId), committeeId, body, runtime, actor));
  }
  submitDocument(input: DocumentSubmitInput) {
    return this.transact((s) => domainSubmitDocument(s, input, events, runtime));
  }
  reviewDocument(documentId: string, action: "approve" | "revise" | "reject", feedback: string | undefined, actor: string) {
    return this.transact((s) => domainReviewDocument(s, documentId, action, feedback, runtime, actor));
  }
  saveEvaluation(input: EvaluationSaveInput) {
    return this.transact((s) => domainSaveEvaluation(s, input, events, runtime));
  }
  lockEvaluation(evaluationId: string, actor: string) {
    return this.transact((s) => domainLockEvaluation(s, evaluationId, runtime, actor));
  }
  submitReimbursement(input: ReimbursementSubmitInput) {
    return this.transact((s) => domainSubmitReimbursement(s, input, events, runtime));
  }
  decideReimbursement(reimbursementId: string, action: "approve" | "reject" | "paid", actor: string) {
    return this.transact((s) => domainDecideReimbursement(s, reimbursementId, action, runtime, actor));
  }
  toggleAward(evaluationId: string, actor: string) {
    return this.transact((s) => domainToggleAward(s, evaluationId, runtime, actor));
  }
  recordUpload(input: UploadInput) {
    return this.transact((s) => domainRecordUpload(s, input, runtime));
  }
  getUpload(id: string) {
    return this.transact((s) => domainGetUpload(s, id));
  }
  postNotification(audience: NotificationAudience, title: string, body: string, actor: string) {
    return this.transact((s) => domainPostNotification(s, audience, title, body, runtime, actor));
  }
  deleteNotification(id: string, actor: string) {
    return this.transact((s) => domainDeleteNotification(s, id, runtime, actor));
  }
  updateParticipantProfile(email: string, bio: string, photo: string | undefined) {
    return this.transact((s) => domainUpdateParticipantProfile(s, email, bio, photo, runtime));
  }
  matrix(
    eventId: string,
    categoryId: string,
    portfolios: string[],
    capacity: number,
    actor: string
  ) {
    const event = getEvent(eventId);
    if (!event) throw new DomainError("NOT_FOUND", "Event not found.", 404);
    return this.transact((s) =>
      updateMatrix(s, event, categoryId, portfolios, capacity, runtime, actor)
    );
  }
  registerVolunteer(input: VolunteerInput) {
    return this.transact((s) => createVolunteer(s, input, volunteerPrograms, runtime));
  }
  verifyVolunteer(token: string, id?: string) {
    return this.transact((s) =>
      publicVolunteerCredential(s, token, volunteerPrograms, runtime.now(), id)
    );
  }
  countVolunteers(programId?: string) {
    return this.transact((s) => domainVolunteerCount(s, programId));
  }
}
export function appUrl() {
  const u = new URL(siteOrigin());
  if (process.env.NODE_ENV === "production" && u.protocol !== "https:")
    throw new DomainError(
      "CONFIG",
      "A secure APP_URL must be configured.",
      503
    );
  return u.origin;
}
class AppsScriptRepository implements Repository {
  importDelegation(inputs: RegistrationInput[]) {
    return this.call<RegistrationView[]>("delegation-import", { inputs });
  }
  settlePayment(payment: CapturedPayment) {
    return this.call<RegistrationView>("settle-payment", { payment });
  }
  claimEmail() {
    return this.call<DeliveryEnvelope | null>("email-claim", {});
  }
  finishEmail(
    id: string,
    lease: string,
    result: { sent: boolean; messageId?: string; error?: string }
  ) {
    return this.call<void>("email-finish", { id, lease, result });
  }
  private async call<T>(action: string, payload: unknown): Promise<T> {
    const url = process.env.APPS_SCRIPT_URL,
      secret = process.env.APPS_SCRIPT_SECRET;
    if (!url || !secret || secret.length < 32)
      throw new DomainError(
        "CONFIG",
        "The operational datastore is not configured.",
        503
      );
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url))
      throw new DomainError(
        "CONFIG",
        "Invalid Apps Script deployment URL.",
        503
      );
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        action,
        payload,
        events,
        volunteerPrograms,
        appUrl: appUrl(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok)
      throw new DomainError(
        "DATASTORE",
        "The operational datastore is unavailable. Please try again.",
        503
      );
    const result = await response.json();
    if (!result.ok)
      throw new DomainError(
        result.code ?? "DATASTORE",
        result.error ?? "The operation failed.",
        result.status ?? 503
      );
    return result.data as T;
  }
  snapshot() {
    return this.call<DomainState>("snapshot", {});
  }
  importRegistration(input: RegistrationInput, actor: string) {
    return this.call<RegistrationView>("import", { input, actor });
  }
  command(command: AdminCommand, actor: string) {
    return this.call<RegistrationView>("command", { command, actor });
  }
  volunteer(command: VolunteerCommand, actor: string) {
    return this.call<VolunteerRegistration>("volunteer-admin", { command, actor });
  }
  importVolunteers(commands: VolunteerCommand[], actor: string) {
    return this.call<{ imported: number; skipped: number }>("volunteer-import", { commands, actor });
  }
  manageEvent(command: ManagedEventCommand, actor: string) {
    return this.call<ManagedEvent>("event-admin", { command, actor });
  }
  verify(token: string, id?: string) {
    return this.call<PublicCredential | null>("verify", { token, id });
  }
  rateLimit(key: string, limit: number, windowMs: number) {
    return this.call<boolean>("rate", { key, limit, windowMs });
  }
  delegateViews(email: string) {
    return this.call<RegistrationView[]>("delegate-views", { email });
  }
  poCommand(input: PoCommandInput, actor: string) {
    return this.call<PresidingOfficer>("po-command", { input, actor });
  }
  poByEmail(email: string) {
    return this.call<PresidingOfficer | null>("po-by-email", { email });
  }
  committeeDelegates(eventId: string, committeeId: string) {
    return this.call<{ registration_id: string; name: string; portfolio: string }[]>("committee-delegates", { eventId, committeeId });
  }
  committeeSession(eventId: string, committeeId: string) {
    return this.call<CommitteeSession>("committee-session", { eventId, committeeId });
  }
  gslAction(eventId: string, committeeId: string, action: GslAction, actor: string) {
    return this.call<CommitteeSession>("gsl-action", { eventId, committeeId, action, actor });
  }
  timerAction(eventId: string, committeeId: string, action: TimerAction) {
    return this.call<CommitteeSession>("timer-action", { eventId, committeeId, action });
  }
  setAttendance(eventId: string, committeeId: string, registrationId: string, status: "PRESENT" | "ABSENT", actor: string) {
    return this.call<CommitteeSession>("set-attendance", { eventId, committeeId, registrationId, status, actor });
  }
  postAnnouncement(eventId: string, committeeId: string, body: string, actor: string) {
    return this.call<CommitteeSession>("post-announcement", { eventId, committeeId, body, actor });
  }
  submitDocument(input: DocumentSubmitInput) {
    return this.call<DelegateDocument>("submit-document", { input });
  }
  reviewDocument(documentId: string, action: "approve" | "revise" | "reject", feedback: string | undefined, actor: string) {
    return this.call<DelegateDocument>("review-document", { documentId, action, feedback, actor });
  }
  saveEvaluation(input: EvaluationSaveInput) {
    return this.call<Evaluation>("save-evaluation", { input });
  }
  lockEvaluation(evaluationId: string, actor: string) {
    return this.call<Evaluation>("lock-evaluation", { evaluationId, actor });
  }
  submitReimbursement(input: ReimbursementSubmitInput) {
    return this.call<Reimbursement>("submit-reimbursement", { input });
  }
  decideReimbursement(reimbursementId: string, action: "approve" | "reject" | "paid", actor: string) {
    return this.call<Reimbursement>("decide-reimbursement", { reimbursementId, action, actor });
  }
  toggleAward(evaluationId: string, actor: string) {
    return this.call<Evaluation>("toggle-award", { evaluationId, actor });
  }
  recordUpload(input: UploadInput) {
    return this.call<UploadMeta>("record-upload", { input });
  }
  getUpload(id: string) {
    return this.call<UploadMeta | null>("get-upload", { id });
  }
  postNotification(audience: NotificationAudience, title: string, body: string, actor: string) {
    return this.call<Notification>("post-notification", { audience, title, body, actor });
  }
  deleteNotification(id: string, actor: string) {
    return this.call<Notification>("delete-notification", { id, actor });
  }
  updateParticipantProfile(email: string, bio: string, photo: string | undefined) {
    return this.call<Participant>("update-profile", { email, bio, photo });
  }
  matrix(
    eventId: string,
    categoryId: string,
    portfolios: string[],
    capacity: number,
    actor: string
  ) {
    return this.call<void>("matrix", {
      eventId,
      categoryId,
      portfolios,
      capacity,
      actor,
    });
  }
  registerVolunteer(input: VolunteerInput) {
    return this.call<VolunteerRegistration>("volunteer-register", { input });
  }
  verifyVolunteer(token: string, id?: string) {
    return this.call<PublicVolunteerCredential | null>("volunteer-verify", { token, id });
  }
  countVolunteers(programId?: string) {
    return this.call<number>("volunteer-count", { programId });
  }
}
class SupabaseRepository extends LocalRepository {
  protected override transact<T>(fn: (state: DomainState) => T): Promise<T> {
    return postgresStore().transact(fn);
  }
  override snapshot() { return postgresStore().read(); }
  override verify(token: string, id?: string) {
    return postgresStore().read().then(state => publicCredential(state, token, events, runtime.now(), id));
  }
  override rateLimit(key: string, limit: number, windowMs: number) {
    return postgresStore().rateLimit(key, limit, windowMs);
  }
  override verifyVolunteer(token: string, id?: string) {
    return postgresStore().read().then((state) =>
      publicVolunteerCredential(state, token, volunteerPrograms, runtime.now(), id)
    );
  }
  override countVolunteers(programId?: string) {
    return postgresStore().read().then((state) => domainVolunteerCount(state, programId));
  }
}
export function repository(): Repository {
  if (process.env.DATA_PROVIDER === "supabase") return new SupabaseRepository();
  if (process.env.DATA_PROVIDER === "apps-script")
    return new AppsScriptRepository();
  if (process.env.NODE_ENV === "production")
    throw new DomainError(
      "CONFIG",
      "Configure the Supabase datastore before opening operations.",
      503
    );
  return new LocalRepository();
}
