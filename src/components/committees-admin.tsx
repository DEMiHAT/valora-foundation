"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Lock, Trash2 } from "lucide-react";
import type {
  PresidingOfficer,
  CommitteeSession,
  DelegateDocument,
  Evaluation,
  Reimbursement,
  Allocation,
  Registration,
  Notification,
} from "@/lib/models";

type EventSummary = { id: string; shortTitle: string; committees: { id: string; name: string }[] };

async function post(body: Record<string, unknown>) {
  const r = await fetch("/api/admin/committee", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error ?? "Action failed.");
  return data.result;
}

function PoForm({ events, editing, onDone }: { events: EventSummary[]; editing: PresidingOfficer | null; onDone: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [eventId, setEventId] = useState(editing?.event_id ?? events[0]?.id ?? "");
  const committees = events.find((e) => e.id === eventId)?.committees ?? [];
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await post({
        type: "po-save",
        action: editing ? "update" : "create",
        po_id: editing?.po_id,
        name: f.get("name"),
        email: f.get("email"),
        photo: f.get("photo") || undefined,
        designation: f.get("designation"),
        event_id: eventId,
        committee_id: f.get("committee_id"),
        munsAttended: Number(f.get("munsAttended") || 0),
        committeesChaired: String(f.get("committeesChaired") || "").split(",").map((s) => s.trim()).filter(Boolean),
        experience: f.get("experience") || "",
        awards: String(f.get("awards") || "").split(",").map((s) => s.trim()).filter(Boolean),
        expertise: String(f.get("expertise") || "").split(",").map((s) => s.trim()).filter(Boolean),
        verified: f.get("verified") === "on",
      });
      onDone();
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="po-admin-form" onSubmit={submit}>
      <label>Name<input name="name" defaultValue={editing?.name} required maxLength={200} /></label>
      <label>Email<input name="email" type="email" defaultValue={editing?.email} required /></label>
      <label>Designation<input name="designation" defaultValue={editing?.designation} required placeholder="e.g. Presiding Officer" /></label>
      <label>
        Event
        <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
          {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.shortTitle}</option>)}
        </select>
      </label>
      <label>
        Committee
        <select name="committee_id" defaultValue={editing?.committee_id}>
          {committees.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>Photo URL<input name="photo" defaultValue={editing?.photo} placeholder="/people/…" /></label>
      <label>MUNs attended<input name="munsAttended" type="number" min={0} defaultValue={editing?.munsAttended ?? 0} /></label>
      <label>Committees chaired (comma separated)<input name="committeesChaired" defaultValue={editing?.committeesChaired.join(", ")} /></label>
      <label>Experience<textarea name="experience" rows={2} defaultValue={editing?.experience} /></label>
      <label>Awards (comma separated)<input name="awards" defaultValue={editing?.awards.join(", ")} /></label>
      <label>Expertise (comma separated)<input name="expertise" defaultValue={editing?.expertise.join(", ")} /></label>
      <label className="po-admin-check"><input name="verified" type="checkbox" defaultChecked={editing?.verified} /> Verified PO badge</label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="po-admin-actions">
        <button type="button" className="button" onClick={onDone}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={busy}>{editing ? "Save changes" : "Add presiding officer"}</button>
      </div>
    </form>
  );
}

export function CommitteesAdmin({
  events,
  presidingOfficers,
  committeeSessions,
  documents,
  evaluations,
  reimbursements,
  allocations,
  registrations,
  notifications,
}: {
  events: EventSummary[];
  presidingOfficers: PresidingOfficer[];
  committeeSessions: CommitteeSession[];
  documents: DelegateDocument[];
  evaluations: Evaluation[];
  reimbursements: Reimbursement[];
  allocations: Allocation[];
  registrations: Registration[];
  notifications: Notification[];
}) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PresidingOfficer | null>(null);
  const [busyId, setBusyId] = useState("");
  const [notifyError, setNotifyError] = useState("");
  const [notifyBusy, setNotifyBusy] = useState(false);

  async function act(body: Record<string, unknown>, id: string) {
    setBusyId(id);
    try {
      await post(body);
      router.refresh();
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="admin-page committees-admin">
      <div className="admin-page-head">
        <div><strong>Committees & Presiding Officers</strong><span className="toolbar-note">Live conference control room, PO roster, evaluations and reimbursements.</span></div>
        <button className="button button-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>Add presiding officer</button>
      </div>

      {formOpen && (
        <div className="po-admin-form-wrap">
          <PoForm events={events} editing={editing} onDone={() => setFormOpen(false)} />
        </div>
      )}

      <section className="admin-section">
        <h2>Live control room</h2>
        <div className="control-room-grid">
          {events.flatMap((ev) =>
            ev.committees.map((c) => {
              const session = committeeSessions.find((s) => s.event_id === ev.id && s.committee_id === c.id);
              const po = presidingOfficers.find((p) => p.event_id === ev.id && p.committee_id === c.id);
              const committeeAllocations = allocations.filter((a) => a.committee_id === c.id && registrations.find((r) => r.registration_id === a.registration_id)?.event_id === ev.id);
              const present = session ? Object.values(session.attendance).filter((v) => v === "PRESENT").length : 0;
              const speaking = session?.gsl.find((g) => g.status === "SPEAKING");
              const queued = session?.gsl.filter((g) => g.status === "QUEUED").length ?? 0;
              const pendingDocs = documents.filter((d) => d.event_id === ev.id && d.committee_id === c.id && d.status === "SUBMITTED").length;
              return (
                <div className="control-room-card" key={ev.id + c.id}>
                  <span className="micro-label">{ev.shortTitle}</span>
                  <strong>{c.name}</strong>
                  <p>{po ? `PO: ${po.name}${po.verified ? " ✓" : ""}` : "No PO assigned"}</p>
                  <div className="control-room-stats">
                    <span>{speaking ? `Speaking: ${speaking.name}` : "No one speaking"}</span>
                    <span>{queued} queued</span>
                    <span>{present}/{committeeAllocations.length} present</span>
                    <span>{pendingDocs} docs pending</span>
                  </div>
                  <a className="text-link control-room-export" href={`/api/admin/attendance-export?event_id=${ev.id}&committee_id=${c.id}`}>
                    Export attendance CSV
                  </a>
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="admin-section">
        <h2>Presiding officers</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Committee</th><th>Email</th><th>Verified</th><th></th></tr></thead>
            <tbody>
              {presidingOfficers.map((po) => {
                const ev = events.find((e) => e.id === po.event_id);
                const committee = ev?.committees.find((c) => c.id === po.committee_id);
                return (
                  <tr key={po.po_id}>
                    <td><strong>{po.name}</strong> <a className="text-link" href={`/po-profiles/${po.po_id}`} target="_blank" rel="noreferrer">profile</a></td>
                    <td>{committee?.name ?? po.committee_id} · {ev?.shortTitle}</td>
                    <td>{po.email}</td>
                    <td>{po.verified ? <Check size={15} /> : <X size={15} />}</td>
                    <td>
                      <button className="table-detail" onClick={() => { setEditing(po); setFormOpen(true); }}>Edit</button>
                      <button className="table-detail" disabled={busyId === po.po_id} onClick={() => act({ type: "po-delete", po_id: po.po_id }, po.po_id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                );
              })}
              {presidingOfficers.length === 0 && <tr><td colSpan={5}>No presiding officers added yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>Evaluations</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Delegate</th><th>Committee</th><th>Total</th><th>Award nomination</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {evaluations.map((ev) => {
                const event = events.find((e) => e.id === ev.event_id);
                const committee = event?.committees.find((c) => c.id === ev.committee_id);
                return (
                  <tr key={ev.evaluation_id}>
                    <td>{ev.participant_name}</td>
                    <td>{committee?.name ?? ev.committee_id}</td>
                    <td>{ev.total}/100</td>
                    <td>{ev.awardNomination ?? "—"}</td>
                    <td><span className="status-badge">{ev.status}</span>{ev.awarded && <span className="status-badge po-awarded">AWARDED</span>}</td>
                    <td>
                      {ev.status === "SUBMITTED" && (
                        <button className="table-detail" disabled={busyId === ev.evaluation_id} onClick={() => act({ type: "evaluation-lock", evaluation_id: ev.evaluation_id }, ev.evaluation_id)}>
                          <Lock size={14} /> Lock
                        </button>
                      )}
                      {ev.awardNomination && (
                        <button className="table-detail" disabled={busyId === ev.evaluation_id} onClick={() => act({ type: "evaluation-award-toggle", evaluation_id: ev.evaluation_id }, ev.evaluation_id)}>
                          {ev.awarded ? "Unmark award" : "Mark awarded"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {evaluations.length === 0 && <tr><td colSpan={5}>No evaluations submitted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>Document submissions</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Title</th><th>Delegate</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.document_id}>
                  <td>{d.title}</td>
                  <td>{d.participant_name}</td>
                  <td>{d.type.replace(/_/g, " ")}</td>
                  <td><span className="status-badge">{d.status}</span></td>
                </tr>
              ))}
              {documents.length === 0 && <tr><td colSpan={4}>No documents submitted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>PO reimbursements</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>PO</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {reimbursements.map((r) => {
                const po = presidingOfficers.find((p) => p.po_id === r.po_id);
                return (
                  <tr key={r.reimbursement_id}>
                    <td>
                      {po?.name ?? r.po_id}
                      <div className="reimbursement-items">
                        {r.items.map((item, i) => (
                          <span key={i}>
                            {item.description} (₹{item.amount})
                            {item.receiptFileId && <a href={`/api/files/${item.receiptFileId}`}> receipt</a>}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>₹{r.total}</td>
                    <td><span className="status-badge">{r.status}</span></td>
                    <td>
                      {r.status === "SUBMITTED" && (
                        <>
                          <button className="table-detail" disabled={busyId === r.reimbursement_id} onClick={() => act({ type: "reimbursement-decide", reimbursement_id: r.reimbursement_id, action: "approve" }, r.reimbursement_id)}>Approve</button>
                          <button className="table-detail" disabled={busyId === r.reimbursement_id} onClick={() => act({ type: "reimbursement-decide", reimbursement_id: r.reimbursement_id, action: "reject" }, r.reimbursement_id)}>Reject</button>
                        </>
                      )}
                      {r.status === "APPROVED" && (
                        <button className="table-detail" disabled={busyId === r.reimbursement_id} onClick={() => act({ type: "reimbursement-decide", reimbursement_id: r.reimbursement_id, action: "paid" }, r.reimbursement_id)}>Mark paid</button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {reimbursements.length === 0 && <tr><td colSpan={4}>No reimbursements submitted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>Notifications</h2>
        <form
          className="notify-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setNotifyBusy(true);
            setNotifyError("");
            const f = new FormData(e.currentTarget);
            try {
              await post({ type: "notification-post", audience: f.get("audience"), title: f.get("title"), body: f.get("body") });
              (e.target as HTMLFormElement).reset();
              router.refresh();
            } catch (err) {
              setNotifyError((err as Error).message);
            } finally {
              setNotifyBusy(false);
            }
          }}
        >
          <select name="audience" defaultValue="EVERYONE">
            <option value="EVERYONE">Everyone</option>
            <option value="ALL_DELEGATES">All delegates</option>
            <option value="ALL_POS">All presiding officers</option>
          </select>
          <input name="title" placeholder="Title" required maxLength={200} />
          <input name="body" placeholder="Message" required maxLength={2000} />
          <button type="submit" className="button button-primary" disabled={notifyBusy}>Post</button>
        </form>
        {notifyError && <div className="form-error" role="alert">{notifyError}</div>}
        <ul className="notify-list">
          {notifications.map((n) => (
            <li key={n.id}>
              <span className="status-badge">{n.audience.replace(/_/g, " ")}</span>
              <strong>{n.title}</strong> {n.body}
              <button
                type="button"
                disabled={busyId === n.id}
                onClick={() => act({ type: "notification-delete", notification_id: n.id }, n.id)}
              >
                <Trash2 size={13} />
              </button>
            </li>
          ))}
          {notifications.length === 0 && <li>No notifications posted yet.</li>}
        </ul>
      </section>
    </div>
  );
}
