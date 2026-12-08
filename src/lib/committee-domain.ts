import { DomainError, audit, findEvent, type DomainState, type Runtime } from "./domain";
import type {
  FoundationEvent,
  PresidingOfficer,
  CommitteeSession,
  GslEntry,
  DelegateDocument,
  DocumentType,
  Evaluation,
  EvaluationScores,
  Reimbursement,
  ReimbursementItem,
  UploadMeta,
  UploadScope,
  Notification,
  NotificationAudience,
} from "./models";

export function presidingOfficers(state: DomainState) {
  return (state.presiding_officers ??= []);
}
export function committeeSessions(state: DomainState) {
  return (state.committee_sessions ??= []);
}
export function documents(state: DomainState) {
  return (state.documents ??= []);
}
export function evaluations(state: DomainState) {
  return (state.evaluations ??= []);
}
export function reimbursements(state: DomainState) {
  return (state.reimbursements ??= []);
}
export function uploads(state: DomainState) {
  return (state.uploads ??= []);
}
export function notifications(state: DomainState) {
  return (state.notifications ??= []);
}

function findCommittee(event: FoundationEvent, committeeId: string) {
  const committee = event.categories.find((c) => c.id === committeeId);
  if (!committee) throw new DomainError("NOT_FOUND", "Committee not found.", 404);
  return committee;
}

export function poByEmail(state: DomainState, email: string) {
  const normalized = email.trim().toLowerCase();
  return presidingOfficers(state).find((p) => p.email.toLowerCase() === normalized) ?? null;
}

export type PoCommandInput =
  | { action: "delete"; po_id: string }
  | {
      action: "create" | "update";
      po_id?: string;
      name: string;
      email: string;
      photo?: string;
      designation: string;
      event_id: string;
      committee_id: string;
      munsAttended: number;
      committeesChaired: string[];
      experience: string;
      awards: string[];
      expertise: string[];
      verified: boolean;
    };
export function poCommand(
  state: DomainState,
  command: PoCommandInput,
  events: FoundationEvent[],
  runtime: Runtime,
  actor: string
): PresidingOfficer {
  const records = presidingOfficers(state);
  if (command.action === "delete") {
    const index = records.findIndex((p) => p.po_id === command.po_id);
    if (index < 0) throw new DomainError("NOT_FOUND", "Presiding officer not found.", 404);
    const [removed] = records.splice(index, 1);
    audit(state, runtime, "po-deleted", removed.po_id, actor, removed.name);
    return removed;
  }
  const event = findEvent(events, command.event_id);
  findCommittee(event, command.committee_id);
  const email = command.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new DomainError("EMAIL", "Enter a valid email address.");
  if (records.some((p) => p.email.toLowerCase() === email && p.po_id !== command.po_id))
    throw new DomainError("DUPLICATE", "A presiding officer with this email already exists.", 409);
  const values = {
    name: command.name.trim(),
    email,
    photo: command.photo?.trim() || undefined,
    designation: command.designation.trim(),
    event_id: command.event_id,
    committee_id: command.committee_id,
    munsAttended: Math.max(0, Math.floor(command.munsAttended) || 0),
    committeesChaired: command.committeesChaired.filter(Boolean),
    experience: command.experience.trim(),
    awards: command.awards.filter(Boolean),
    expertise: command.expertise.filter(Boolean),
    verified: Boolean(command.verified),
  };
  if (command.action === "update") {
    const record = records.find((p) => p.po_id === command.po_id);
    if (!record) throw new DomainError("NOT_FOUND", "Presiding officer not found.", 404);
    Object.assign(record, values);
    audit(state, runtime, "po-updated", record.po_id, actor, record.name);
    return record;
  }
  const record: PresidingOfficer = {
    po_id: "PO-" + runtime.uuid(),
    ...values,
    created_at: runtime.now(),
  };
  records.push(record);
  audit(state, runtime, "po-created", record.po_id, actor, record.name);
  return record;
}

export function committeeDelegates(state: DomainState, eventId: string, committeeId: string) {
  return state.allocations
    .filter((a) => a.committee_id === committeeId)
    .map((a) => {
      const registration = state.registrations.find((r) => r.registration_id === a.registration_id);
      if (!registration || registration.event_id !== eventId) return null;
      const participant = state.participants.find((p) => p.participant_id === registration.participant_id);
      return { registration_id: a.registration_id, name: participant?.name ?? "Delegate", portfolio: a.portfolio };
    })
    .filter((x): x is { registration_id: string; name: string; portfolio: string } => x !== null);
}

export function getOrCreateSession(
  state: DomainState,
  event: FoundationEvent,
  committeeId: string,
  runtime: Runtime
): CommitteeSession {
  findCommittee(event, committeeId);
  const sessions = committeeSessions(state);
  let session = sessions.find((s) => s.event_id === event.id && s.committee_id === committeeId);
  if (!session) {
    session = {
      event_id: event.id,
      committee_id: committeeId,
      gsl: [],
      timer: { durationMs: 90000, running: false, remainingMs: 90000 },
      attendance: {},
      announcements: [],
    };
    sessions.push(session);
  }
  return session;
}

function requireSession(state: DomainState, eventId: string, committeeId: string) {
  const session = committeeSessions(state).find(
    (s) => s.event_id === eventId && s.committee_id === committeeId
  );
  if (!session) throw new DomainError("NOT_FOUND", "Committee session not found.", 404);
  return session;
}

export type GslAction =
  | { type: "add"; registration_id: string; name: string }
  | { type: "remove"; registration_id: string }
  | { type: "reorder"; order: string[] }
  | { type: "next" }
  | { type: "skip"; registration_id: string };

export function gslAction(
  state: DomainState,
  event: FoundationEvent,
  committeeId: string,
  action: GslAction,
  runtime: Runtime,
  actor: string
): CommitteeSession {
  const session = getOrCreateSession(state, event, committeeId, runtime);
  if (action.type === "add") {
    if (!session.gsl.some((g) => g.registration_id === action.registration_id))
      session.gsl.push({ registration_id: action.registration_id, name: action.name, status: "QUEUED" });
  } else if (action.type === "remove") {
    session.gsl = session.gsl.filter((g) => g.registration_id !== action.registration_id);
  } else if (action.type === "reorder") {
    const byId = new Map(session.gsl.map((g) => [g.registration_id, g] as const));
    session.gsl = action.order.map((id) => byId.get(id)).filter((g): g is GslEntry => Boolean(g));
  } else if (action.type === "next") {
    const speaking = session.gsl.find((g) => g.status === "SPEAKING");
    if (speaking) speaking.status = "DONE";
    const nextUp = session.gsl.find((g) => g.status === "QUEUED");
    if (nextUp) {
      nextUp.status = "SPEAKING";
      session.timer = { ...session.timer, running: true, startedAt: runtime.now(), remainingMs: session.timer.durationMs };
    }
  } else if (action.type === "skip") {
    const entry = session.gsl.find((g) => g.registration_id === action.registration_id);
    if (entry) entry.status = "SKIPPED";
  }
  audit(state, runtime, "gsl-" + action.type, committeeId, actor, event.id);
  return session;
}

export type TimerAction =
  | { type: "start" }
  | { type: "pause" }
  | { type: "reset" }
  | { type: "set"; durationMs: number };

export function timerAction(
  state: DomainState,
  event: FoundationEvent,
  committeeId: string,
  action: TimerAction,
  runtime: Runtime
): CommitteeSession {
  const session = getOrCreateSession(state, event, committeeId, runtime);
  const t = session.timer;
  const now = Date.now();
  if (action.type === "start" && !t.running) {
    t.running = true;
    t.startedAt = runtime.now();
  } else if (action.type === "pause" && t.running) {
    const elapsed = t.startedAt ? now - new Date(t.startedAt).getTime() : 0;
    t.remainingMs = Math.max(0, t.remainingMs - elapsed);
    t.running = false;
    t.startedAt = undefined;
  } else if (action.type === "reset") {
    t.remainingMs = t.durationMs;
    t.running = false;
    t.startedAt = undefined;
  } else if (action.type === "set") {
    const ms = Math.max(0, Math.floor(action.durationMs));
    t.durationMs = ms;
    t.remainingMs = ms;
    t.running = false;
    t.startedAt = undefined;
  }
  return session;
}

export function setAttendance(
  state: DomainState,
  event: FoundationEvent,
  committeeId: string,
  registrationId: string,
  status: "PRESENT" | "ABSENT",
  runtime: Runtime,
  actor: string
): CommitteeSession {
  const session = getOrCreateSession(state, event, committeeId, runtime);
  session.attendance[registrationId] = status;
  audit(state, runtime, "attendance-set", registrationId, actor, status);
  return session;
}

export function postAnnouncement(
  state: DomainState,
  event: FoundationEvent,
  committeeId: string,
  body: string,
  runtime: Runtime,
  actor: string
): CommitteeSession {
  const session = getOrCreateSession(state, event, committeeId, runtime);
  const text = body.trim();
  if (!text) throw new DomainError("EMPTY", "Enter an announcement.");
  session.announcements.unshift({ id: runtime.uuid(), body: text, at: runtime.now() });
  audit(state, runtime, "announcement-posted", committeeId, actor, text.slice(0, 80));
  return session;
}

export interface DocumentSubmitInput {
  event_id: string;
  committee_id: string;
  registration_id: string;
  type: DocumentType;
  title: string;
  content: string;
  link?: string;
  fileId?: string;
}
export function submitDocument(
  state: DomainState,
  input: DocumentSubmitInput,
  events: FoundationEvent[],
  runtime: Runtime
): DelegateDocument {
  const event = findEvent(events, input.event_id);
  findCommittee(event, input.committee_id);
  const registration = state.registrations.find((r) => r.registration_id === input.registration_id);
  if (!registration || registration.event_id !== event.id)
    throw new DomainError("NOT_FOUND", "Registration not found.", 404);
  const allocation = state.allocations.find((a) => a.registration_id === input.registration_id);
  if (!allocation || allocation.committee_id !== input.committee_id)
    throw new DomainError("FORBIDDEN", "You can only submit documents for your allocated committee.", 403);
  const participant = state.participants.find((p) => p.participant_id === registration.participant_id);
  if (!input.title.trim()) throw new DomainError("TITLE", "Enter a document title.");
  let file: UploadMeta | undefined;
  if (input.fileId) {
    file = uploads(state).find((u) => u.id === input.fileId);
    if (!file || file.scope !== "document" || file.owner_registration_id !== input.registration_id)
      throw new DomainError("FORBIDDEN", "That file was not uploaded for this submission.", 403);
  }
  if (!input.content.trim() && !input.link?.trim() && !file)
    throw new DomainError("CONTENT", "Add document text, a link, or a file.");
  const docs = documents(state);
  const version =
    docs.filter((d) => d.registration_id === input.registration_id && d.type === input.type).length + 1;
  const record: DelegateDocument = {
    document_id: "DOC-" + runtime.uuid(),
    event_id: event.id,
    committee_id: input.committee_id,
    registration_id: input.registration_id,
    participant_name: participant?.name ?? "Delegate",
    type: input.type,
    title: input.title.trim(),
    content: input.content.trim(),
    link: input.link?.trim() || undefined,
    fileId: file?.id,
    fileName: file?.filename,
    status: "SUBMITTED",
    version,
    submitted_at: runtime.now(),
  };
  docs.push(record);
  audit(state, runtime, "document-submitted", record.document_id, participant?.name ?? "delegate", record.title);
  return record;
}

export function reviewDocument(
  state: DomainState,
  documentId: string,
  action: "approve" | "revise" | "reject",
  feedback: string | undefined,
  runtime: Runtime,
  actor: string
): DelegateDocument {
  const record = documents(state).find((d) => d.document_id === documentId);
  if (!record) throw new DomainError("NOT_FOUND", "Document not found.", 404);
  record.status = action === "approve" ? "APPROVED" : action === "revise" ? "REVISE" : "REJECTED";
  record.feedback = feedback?.trim() || undefined;
  record.reviewed_at = runtime.now();
  record.reviewed_by = actor;
  audit(state, runtime, "document-reviewed", record.document_id, actor, record.status);
  return record;
}

function scoreTotal(scores: EvaluationScores) {
  return scores.research + scores.diplomacy + scores.speaking + scores.negotiation + scores.resolution;
}
function clampScore(n: number) {
  return Math.max(0, Math.min(20, Math.round(n)));
}
export interface EvaluationSaveInput {
  event_id: string;
  committee_id: string;
  registration_id: string;
  po_id: string;
  scores: EvaluationScores;
  awardNomination?: string;
  submit: boolean;
}
export function saveEvaluation(
  state: DomainState,
  input: EvaluationSaveInput,
  events: FoundationEvent[],
  runtime: Runtime
): Evaluation {
  const event = findEvent(events, input.event_id);
  findCommittee(event, input.committee_id);
  const registration = state.registrations.find((r) => r.registration_id === input.registration_id);
  if (!registration) throw new DomainError("NOT_FOUND", "Registration not found.", 404);
  const participant = state.participants.find((p) => p.participant_id === registration.participant_id);
  const records = evaluations(state);
  const scores: EvaluationScores = {
    research: clampScore(input.scores.research),
    diplomacy: clampScore(input.scores.diplomacy),
    speaking: clampScore(input.scores.speaking),
    negotiation: clampScore(input.scores.negotiation),
    resolution: clampScore(input.scores.resolution),
  };
  let record = records.find(
    (e) => e.registration_id === input.registration_id && e.committee_id === input.committee_id
  );
  if (record?.status === "LOCKED")
    throw new DomainError("LOCKED", "This evaluation is locked and cannot be edited.", 409);
  if (record) {
    record.scores = scores;
    record.total = scoreTotal(scores);
    record.awardNomination = input.awardNomination?.trim() || undefined;
    record.status = input.submit ? "SUBMITTED" : "DRAFT";
    record.updated_at = runtime.now();
  } else {
    record = {
      evaluation_id: "EV-" + runtime.uuid(),
      event_id: event.id,
      committee_id: input.committee_id,
      registration_id: input.registration_id,
      participant_name: participant?.name ?? "Delegate",
      po_id: input.po_id,
      scores,
      total: scoreTotal(scores),
      awardNomination: input.awardNomination?.trim() || undefined,
      awarded: false,
      status: input.submit ? "SUBMITTED" : "DRAFT",
      updated_at: runtime.now(),
    };
    records.push(record);
  }
  audit(state, runtime, "evaluation-saved", record.evaluation_id, input.po_id, record.status);
  return record;
}

export function lockEvaluation(
  state: DomainState,
  evaluationId: string,
  runtime: Runtime,
  actor: string
): Evaluation {
  const record = evaluations(state).find((e) => e.evaluation_id === evaluationId);
  if (!record) throw new DomainError("NOT_FOUND", "Evaluation not found.", 404);
  if (record.status !== "SUBMITTED")
    throw new DomainError("NOT_SUBMITTED", "Only submitted evaluations can be locked.", 409);
  record.status = "LOCKED";
  record.updated_at = runtime.now();
  audit(state, runtime, "evaluation-locked", record.evaluation_id, actor, record.participant_name);
  return record;
}

export function toggleAward(
  state: DomainState,
  evaluationId: string,
  runtime: Runtime,
  actor: string
): Evaluation {
  const record = evaluations(state).find((e) => e.evaluation_id === evaluationId);
  if (!record) throw new DomainError("NOT_FOUND", "Evaluation not found.", 404);
  record.awarded = !record.awarded;
  record.updated_at = runtime.now();
  audit(state, runtime, "evaluation-award-toggled", record.evaluation_id, actor, String(record.awarded));
  return record;
}

export interface ReimbursementSubmitInput {
  po_id: string;
  event_id: string;
  items: ReimbursementItem[];
  note?: string;
}
export function submitReimbursement(
  state: DomainState,
  input: ReimbursementSubmitInput,
  events: FoundationEvent[],
  runtime: Runtime
): Reimbursement {
  findEvent(events, input.event_id);
  if (!presidingOfficers(state).some((p) => p.po_id === input.po_id))
    throw new DomainError("NOT_FOUND", "Presiding officer not found.", 404);
  if (input.items.length === 0) throw new DomainError("EMPTY", "Add at least one expense item.");
  for (const item of input.items) {
    if (!item.receiptFileId) continue;
    const file = uploads(state).find((u) => u.id === item.receiptFileId);
    if (!file || file.scope !== "receipt" || file.owner_po_id !== input.po_id)
      throw new DomainError("FORBIDDEN", "A receipt file does not belong to this submission.", 403);
    item.receiptFileName = file.filename;
  }
  const total = input.items.reduce((sum, item) => sum + Math.max(0, item.amount), 0);
  const record: Reimbursement = {
    reimbursement_id: "RB-" + runtime.uuid(),
    po_id: input.po_id,
    event_id: input.event_id,
    items: input.items,
    total,
    status: "SUBMITTED",
    note: input.note?.trim() || undefined,
    submitted_at: runtime.now(),
  };
  reimbursements(state).push(record);
  audit(state, runtime, "reimbursement-submitted", record.reimbursement_id, input.po_id, String(total));
  return record;
}

export function decideReimbursement(
  state: DomainState,
  reimbursementId: string,
  action: "approve" | "reject" | "paid",
  runtime: Runtime,
  actor: string
): Reimbursement {
  const record = reimbursements(state).find((r) => r.reimbursement_id === reimbursementId);
  if (!record) throw new DomainError("NOT_FOUND", "Reimbursement not found.", 404);
  record.status = action === "approve" ? "APPROVED" : action === "reject" ? "REJECTED" : "PAID";
  record.decided_at = runtime.now();
  audit(state, runtime, "reimbursement-" + action, record.reimbursement_id, actor, String(record.total));
  return record;
}

export interface UploadInput {
  filename: string;
  mimetype: string;
  size: number;
  scope: UploadScope;
  event_id: string;
  committee_id: string;
  owner_registration_id?: string;
  owner_po_id?: string;
}
export function recordUpload(state: DomainState, input: UploadInput, runtime: Runtime): UploadMeta {
  const meta: UploadMeta = { id: "UP-" + runtime.uuid(), created_at: runtime.now(), ...input };
  uploads(state).push(meta);
  return meta;
}
export function getUpload(state: DomainState, id: string): UploadMeta | null {
  return uploads(state).find((u) => u.id === id) ?? null;
}

export function postNotification(
  state: DomainState,
  audience: NotificationAudience,
  title: string,
  body: string,
  runtime: Runtime,
  actor: string
): Notification {
  if (!title.trim() || !body.trim()) throw new DomainError("EMPTY", "Enter a title and message.");
  const record: Notification = {
    id: "NT-" + runtime.uuid(),
    audience,
    title: title.trim(),
    body: body.trim(),
    created_at: runtime.now(),
  };
  notifications(state).unshift(record);
  audit(state, runtime, "notification-posted", record.id, actor, title);
  return record;
}
export function deleteNotification(state: DomainState, id: string, runtime: Runtime, actor: string) {
  const list = notifications(state);
  const index = list.findIndex((n) => n.id === id);
  if (index < 0) throw new DomainError("NOT_FOUND", "Notification not found.", 404);
  const [removed] = list.splice(index, 1);
  audit(state, runtime, "notification-deleted", id, actor, removed.title);
  return removed;
}

export function updateParticipantProfile(
  state: DomainState,
  email: string,
  bio: string,
  photo: string | undefined,
  runtime: Runtime
) {
  const normalized = email.trim().toLowerCase();
  const participant = state.participants.find((p) => p.email.toLowerCase() === normalized);
  if (!participant) throw new DomainError("NOT_FOUND", "Delegate profile not found.", 404);
  participant.bio = bio.trim().slice(0, 1000) || undefined;
  participant.photo = photo?.trim() || undefined;
  audit(state, runtime, "profile-updated", participant.participant_id, normalized, "");
  return participant;
}
