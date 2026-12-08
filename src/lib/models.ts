export type Experience = "Beginner" | "Intermediate" | "Experienced";
export type PaymentStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_VERIFIED"
  | "PAYMENT_REJECTED";
export type RegistrationStatus =
  | "REGISTERED"
  | "AWAITING_ALLOCATION"
  | "ALLOCATED"
  | "MANUAL_ALLOCATION_REQUIRED";
export interface RegistrationField {
  key: string;
  label: string;
  required: boolean;
  type: "text" | "email" | "tel" | "select";
  options?: string[];
}
export interface EventCategory {
  id: string;
  name: string;
  description: string;
  capacity: number;
  portfolios: string[];
}
export interface FoundationEvent {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  type: string;
  date: string;
  validUntil: string;
  venue: string;
  description: string;
  tagline: string;
  overview: { title: string; lead: string; paragraphs: string[] };
  summaryIncludes: string[];
  trainingNote?: string;
  categoryLabel: string;
  fee: number;
  currency: "INR";
  preferenceCount: number;
  fields: RegistrationField[];
  categories: EventCategory[];
  allocationRule: "ordered-preferences";
  idPrefix: string;
  formEnvKey: string;
  matrixApprovalEnvKey: string;
  includes: { title: string; items: string[] }[];
  faqs: { question: string; answer: string }[];
}
export interface Participant {
  participant_id: string;
  name: string;
  institution: string;
  class: string;
  email: string;
  phone: string;
  experience: Experience;
  bio?: string;
  photo?: string;
}
export interface Registration {
  registration_id: string;
  event_id: string;
  participant_id: string;
  preferences: string[];
  payment_reference: string;
  payment_confirmation: boolean;
  payment_status: PaymentStatus;
  registration_status: RegistrationStatus;
  created_at: string;
  form_response_id: string;
  additional_fields: Record<string, string>;
}
export interface Allocation {
  registration_id: string;
  committee_id: string;
  committee: string;
  portfolio: string;
  allocated_at: string;
}
export interface Credential {
  credential_id: string;
  registration_id: string;
  participant_id: string;
  event_id: string;
  token: string;
  status: "ACTIVE" | "REVOKED";
  issued_at: string;
  version: number;
}
export interface Audit {
  id: string;
  action: string;
  registration_id: string;
  actor: string;
  at: string;
  detail: string;
}
export interface EmailMessage {
  id: string;
  to: string;
  subject: string;
  body: string;
  status: "PENDING" | "SENDING" | "SENT" | "FAILED" | "SKIPPED";
  created_at: string;
  sent_at?: string;
  registration_id?: string;
  volunteer_id?: string;
  credential_version?: number;
  attempts?: number;
  lease_token?: string;
  lease_until?: string;
  next_attempt_at?: string;
  last_error?: string;
  provider_message_id?: string;
}
export interface VolunteerProgram {
  id: string;
  slug: string;
  title: string;
  cardTitle: string;
  description: string;
  active: boolean;
  validUntil?: string;
}
export interface VolunteerRegistration {
  volunteer_id: string;
  program_id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  contributions: string[];
  token: string;
  status: "ACTIVE" | "REVOKED";
  shift?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
}
export interface VolunteerInput {
  program_id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  contributions: string[];
  consent: boolean;
}
export interface VolunteerCommand {
  action: "create" | "update" | "delete";
  volunteer_id?: string;
  program_id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  contributions: string[];
  shift?: string;
  notes?: string;
  status?: "ACTIVE" | "REVOKED";
}
export interface ManagedEvent {
  event_id: string;
  slug: string;
  title: string;
  type: string;
  date: string;
  venue: string;
  description: string;
  registration_url: string;
  status: "DRAFT" | "PUBLISHED";
  created_at: string;
  updated_at: string;
}
export interface ManagedEventCommand {
  action: "create" | "update" | "delete";
  event_id?: string;
  slug: string;
  title: string;
  type: string;
  date: string;
  venue: string;
  description: string;
  registration_url?: string;
  status?: "DRAFT" | "PUBLISHED";
}
export interface PublicVolunteerCredential {
  volunteer_id: string;
  program: string;
  cardTitle: string;
  name: string;
  city: string;
  contributions: string[];
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
  validUntil?: string;
}
export interface PresidingOfficer {
  po_id: string;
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
  created_at: string;
}
export type GslEntryStatus = "QUEUED" | "SPEAKING" | "DONE" | "SKIPPED";
export interface GslEntry {
  registration_id: string;
  name: string;
  status: GslEntryStatus;
}
export interface SpeakingTimer {
  durationMs: number;
  startedAt?: string;
  running: boolean;
  remainingMs: number;
}
export interface CommitteeSession {
  event_id: string;
  committee_id: string;
  gsl: GslEntry[];
  timer: SpeakingTimer;
  attendance: Record<string, "PRESENT" | "ABSENT">;
  announcements: { id: string; body: string; at: string }[];
}
export type DocumentType =
  | "POSITION_PAPER"
  | "WORKING_PAPER"
  | "DRAFT_RESOLUTION"
  | "AMENDMENT"
  | "FINAL_RESOLUTION";
export type DocumentStatus = "SUBMITTED" | "APPROVED" | "REVISE" | "REJECTED";
export interface DelegateDocument {
  document_id: string;
  event_id: string;
  committee_id: string;
  registration_id: string;
  participant_name: string;
  type: DocumentType;
  title: string;
  content: string;
  link?: string;
  fileId?: string;
  fileName?: string;
  status: DocumentStatus;
  feedback?: string;
  version: number;
  submitted_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
}
export type EvaluationStatus = "DRAFT" | "SUBMITTED" | "LOCKED";
export interface EvaluationScores {
  research: number;
  diplomacy: number;
  speaking: number;
  negotiation: number;
  resolution: number;
}
export interface Evaluation {
  evaluation_id: string;
  event_id: string;
  committee_id: string;
  registration_id: string;
  participant_name: string;
  po_id: string;
  scores: EvaluationScores;
  total: number;
  awardNomination?: string;
  awarded: boolean;
  status: EvaluationStatus;
  updated_at: string;
}
export type ReimbursementStatus = "SUBMITTED" | "APPROVED" | "REJECTED" | "PAID";
export interface ReimbursementItem {
  category: "TRAVEL" | "ACCOMMODATION" | "LOCAL_TRANSPORT" | "OTHER";
  description: string;
  amount: number;
  receiptLink?: string;
  receiptFileId?: string;
  receiptFileName?: string;
}
export interface Reimbursement {
  reimbursement_id: string;
  po_id: string;
  event_id: string;
  items: ReimbursementItem[];
  total: number;
  status: ReimbursementStatus;
  note?: string;
  submitted_at: string;
  decided_at?: string;
}
export type UploadScope = "document" | "receipt";
export interface UploadMeta {
  id: string;
  filename: string;
  mimetype: string;
  size: number;
  scope: UploadScope;
  event_id: string;
  committee_id: string;
  owner_registration_id?: string;
  owner_po_id?: string;
  created_at: string;
}
export type NotificationAudience = "ALL_DELEGATES" | "ALL_POS" | "EVERYONE";
export interface Notification {
  id: string;
  audience: NotificationAudience;
  title: string;
  body: string;
  created_at: string;
}
export interface StoreState {
  participants: Participant[];
  registrations: Registration[];
  allocations: Allocation[];
  uploads: UploadMeta[];
  notifications: Notification[];
  credentials: Credential[];
  audit: Audit[];
  outbox: EmailMessage[];
  volunteers: VolunteerRegistration[];
  managed_events: ManagedEvent[];
  presiding_officers: PresidingOfficer[];
  committee_sessions: CommitteeSession[];
  documents: DelegateDocument[];
  evaluations: Evaluation[];
  reimbursements: Reimbursement[];
  counters: Record<string, number>;
  rateLimits: Record<string, { count: number; reset: number }>;
}
export interface RegistrationInput {
  event_id: string;
  name: string;
  institution: string;
  class: string;
  email: string;
  phone: string;
  experience: Experience;
  preferences: string[];
  payment_reference: string;
  payment_confirmation: boolean;
  form_response_id: string;
  additional_fields?: Record<string, string>;
}
export interface PublicCredential {
  credential_id: string;
  participant: string;
  event: string;
  event_id: string;
  committee: string;
  portfolio: string;
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
  validUntil: string;
}
export interface RegistrationView {
  registration: Registration;
  participant: Participant;
  allocation?: Allocation;
  credential?: Credential;
}
export interface AdminCommand {
  action:
    | "verify-payment"
    | "reject-payment"
    | "allocate"
    | "manual-allocate"
    | "regenerate-id"
    | "revoke-id"
    | "retry-email"
    | "update-payment";
  registration_id: string;
  committee_id?: string;
  portfolio?: string;
  reason?: string;
  payment_reference?: string;
  payment_confirmation?: boolean;
}

export interface DeliveryEnvelope {
  message: EmailMessage;
  credential?: PublicCredential;
  volunteerCredential?: PublicVolunteerCredential;
  token?: string;
}
