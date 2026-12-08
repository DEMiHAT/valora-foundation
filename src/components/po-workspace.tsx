"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Play, Pause, RotateCcw, ArrowRight, Check, X, FileText } from "lucide-react";
import type { CommitteeSession, DelegateDocument, Evaluation, EvaluationScores, ReimbursementItem } from "@/lib/models";

type Delegate = { registration_id: string; name: string; portfolio: string };

async function postAction(body: Record<string, unknown>) {
  const r = await fetch("/api/po/action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error ?? "Action failed.");
  return data.result;
}

function useRemaining(session: CommitteeSession) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!session.timer.running) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [session.timer.running]);
  const t = session.timer;
  if (!t.running || !t.startedAt) return t.remainingMs;
  const elapsed = now - new Date(t.startedAt).getTime();
  return Math.max(0, t.remainingMs - elapsed);
}

function formatMs(ms: number) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60),
    s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PoWorkspace({
  eventId,
  committeeId,
  committeeDescription,
  delegates,
  session,
  documents,
  evaluations,
}: {
  eventId: string;
  committeeId: string;
  committeeDescription: string;
  delegates: Delegate[];
  session: CommitteeSession;
  documents: DelegateDocument[];
  evaluations: Evaluation[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [addId, setAddId] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [durationInput, setDurationInput] = useState(String(session.timer.durationMs / 1000));
  const [evalDelegate, setEvalDelegate] = useState(delegates[0]?.registration_id ?? "");
  const [items, setItems] = useState<ReimbursementItem[]>([
    { category: "TRAVEL", description: "", amount: 0 },
  ]);
  const [receiptFiles, setReceiptFiles] = useState<(File | null)[]>([null]);
  const [reimbursed, setReimbursed] = useState(false);
  const [reimburseBusy, setReimburseBusy] = useState(false);
  const remaining = useRemaining(session);

  const base = { event_id: eventId, committee_id: committeeId };
  async function act(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      await postAction({ ...base, ...body });
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const available = delegates.filter((d) => !session.gsl.some((g) => g.registration_id === d.registration_id));
  const evalRecord = evaluations.find((e) => e.registration_id === evalDelegate);
  const [scores, setScores] = useState<EvaluationScores>(
    evalRecord?.scores ?? { research: 0, diplomacy: 0, speaking: 0, negotiation: 0, resolution: 0 }
  );
  useEffect(() => {
    const r = evaluations.find((e) => e.registration_id === evalDelegate);
    setScores(r?.scores ?? { research: 0, diplomacy: 0, speaking: 0, negotiation: 0, resolution: 0 });
  }, [evalDelegate, evaluations]);
  const total = useMemo(
    () => scores.research + scores.diplomacy + scores.speaking + scores.negotiation + scores.resolution,
    [scores]
  );

  return (
    <div className="container delegate-body po-workspace">
      <p className="po-committee-desc">{committeeDescription}</p>
      {error && <div className="form-error" role="alert">{error}</div>}

      <section className="delegate-section po-panel">
        <h2>Live GSL & speaking timer</h2>
        <div className="po-timer">
          <strong>{formatMs(remaining)}</strong>
          <div className="po-timer-controls">
            <button type="button" disabled={busy} onClick={() => act({ type: "timer-start" })}><Play size={16} /> Start</button>
            <button type="button" disabled={busy} onClick={() => act({ type: "timer-pause" })}><Pause size={16} /> Pause</button>
            <button type="button" disabled={busy} onClick={() => act({ type: "timer-reset" })}><RotateCcw size={16} /> Reset</button>
          </div>
          <form
            className="po-timer-set"
            onSubmit={(e) => { e.preventDefault(); act({ type: "timer-set", durationMs: Number(durationInput) * 1000 }); }}
          >
            <input type="number" min={10} max={900} value={durationInput} onChange={(e) => setDurationInput(e.target.value)} />
            <span>seconds</span>
            <button type="submit" disabled={busy}>Set</button>
          </form>
        </div>
        <div className="po-gsl-row">
          <select value={addId} onChange={(e) => setAddId(e.target.value)}>
            <option value="">Add delegate to speakers list…</option>
            {available.map((d) => (
              <option key={d.registration_id} value={d.registration_id}>{d.name} ({d.portfolio})</option>
            ))}
          </select>
          <button
            type="button"
            className="button button-primary"
            disabled={busy || !addId}
            onClick={() => {
              const d = delegates.find((x) => x.registration_id === addId);
              if (d) act({ type: "gsl-add", registration_id: d.registration_id, name: d.name });
              setAddId("");
            }}
          >
            Add
          </button>
          <button type="button" className="button" disabled={busy || !session.gsl.some((g) => g.status === "QUEUED")} onClick={() => act({ type: "gsl-next" })}>
            Next speaker <ArrowRight size={16} />
          </button>
        </div>
        <ol className="po-gsl-list">
          {session.gsl.map((g, i) => (
            <li key={g.registration_id} className={`po-gsl-entry po-gsl-${g.status.toLowerCase()}`}>
              {g.status === "QUEUED" && (
                <span className="po-gsl-reorder">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={busy || i === 0}
                    onClick={() => {
                      const order = session.gsl.map((x) => x.registration_id);
                      [order[i - 1], order[i]] = [order[i], order[i - 1]];
                      act({ type: "gsl-reorder", order });
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={busy || i === session.gsl.length - 1}
                    onClick={() => {
                      const order = session.gsl.map((x) => x.registration_id);
                      [order[i + 1], order[i]] = [order[i], order[i + 1]];
                      act({ type: "gsl-reorder", order });
                    }}
                  >
                    ↓
                  </button>
                </span>
              )}
              <span>{g.name}</span>
              <span className="status-badge">{g.status}</span>
              {g.status === "QUEUED" && (
                <button type="button" disabled={busy} onClick={() => act({ type: "gsl-skip", registration_id: g.registration_id })}>Skip</button>
              )}
              <button type="button" disabled={busy} onClick={() => act({ type: "gsl-remove", registration_id: g.registration_id })}><X size={14} /></button>
            </li>
          ))}
          {session.gsl.length === 0 && <li className="po-empty">No one on the speakers list yet.</li>}
        </ol>
      </section>

      <section className="delegate-section po-panel">
        <h2>Attendance</h2>
        <div className="po-attendance-grid">
          {delegates.map((d) => {
            const status = session.attendance[d.registration_id];
            return (
              <div className="po-attendance-row" key={d.registration_id}>
                <span>{d.name}<small>{d.portfolio}</small></span>
                <div>
                  <button type="button" className={status === "PRESENT" ? "active" : ""} disabled={busy} onClick={() => act({ type: "attendance", registration_id: d.registration_id, status: "PRESENT" })}>Present</button>
                  <button type="button" className={status === "ABSENT" ? "active" : ""} disabled={busy} onClick={() => act({ type: "attendance", registration_id: d.registration_id, status: "ABSENT" })}>Absent</button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="delegate-section po-panel">
        <h2>Committee announcements</h2>
        <form
          className="po-announce-form"
          onSubmit={(e) => { e.preventDefault(); if (announcement.trim()) { act({ type: "announcement", body: announcement }); setAnnouncement(""); } }}
        >
          <input value={announcement} onChange={(e) => setAnnouncement(e.target.value)} placeholder="Post an update to your committee…" maxLength={2000} />
          <button type="submit" className="button button-primary" disabled={busy || !announcement.trim()}>Post</button>
        </form>
        <ul className="po-announce-list">
          {session.announcements.map((a) => (
            <li key={a.id}><span>{new Date(a.at).toLocaleString()}</span>{a.body}</li>
          ))}
        </ul>
      </section>

      <section className="delegate-section po-panel">
        <h2>Document centre</h2>
        {documents.length === 0 && <p className="po-empty">No documents submitted yet.</p>}
        <div className="po-doc-list">
          {documents.map((d) => (
            <div className="po-doc-card" key={d.document_id}>
              <div>
                <span className="micro-label">{d.type.replace(/_/g, " ")} · v{d.version}</span>
                <strong><FileText size={15} /> {d.title}</strong>
                <span className="po-doc-author">{d.participant_name}</span>
                {d.content && <p>{d.content}</p>}
                {d.link && <a href={d.link} target="_blank" rel="noreferrer">{d.link}</a>}
                {d.fileId && <a href={`/api/files/${d.fileId}`}>{d.fileName ?? "Download file"}</a>}
                <span className="status-badge">{d.status}</span>
              </div>
              {d.status === "SUBMITTED" && (
                <div className="po-doc-actions">
                  <button type="button" disabled={busy} onClick={() => act({ type: "document-review", document_id: d.document_id, action: "approve" })}><Check size={15} /> Approve</button>
                  <button type="button" disabled={busy} onClick={() => act({ type: "document-review", document_id: d.document_id, action: "revise", feedback: "Please revise and resubmit." })}>Request revision</button>
                  <button type="button" disabled={busy} onClick={() => act({ type: "document-review", document_id: d.document_id, action: "reject" })}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="delegate-section po-panel">
        <h2>Delegate evaluation (100 pts)</h2>
        <div className="po-eval-form">
          <select value={evalDelegate} onChange={(e) => setEvalDelegate(e.target.value)}>
            {delegates.map((d) => <option key={d.registration_id} value={d.registration_id}>{d.name}</option>)}
          </select>
          {(["research", "diplomacy", "speaking", "negotiation", "resolution"] as const).map((key) => (
            <label className="po-score-field" key={key}>
              {key[0].toUpperCase() + key.slice(1)} <span>{scores[key]}/20</span>
              <input
                type="range"
                min={0}
                max={20}
                value={scores[key]}
                onChange={(e) => setScores((s) => ({ ...s, [key]: Number(e.target.value) }))}
              />
            </label>
          ))}
          <p className="po-eval-total">Total: {total}/100</p>
          {evalRecord?.status === "LOCKED" ? (
            <p className="status-badge">LOCKED by secretariat</p>
          ) : (
            <div className="po-eval-actions">
              <button
                type="button"
                className="button"
                disabled={busy}
                onClick={() => act({ type: "evaluation-save", registration_id: evalDelegate, scores, submit: false })}
              >
                Save draft
              </button>
              <button
                type="button"
                className="button button-primary"
                disabled={busy}
                onClick={() => act({ type: "evaluation-save", registration_id: evalDelegate, scores, submit: true })}
              >
                Submit to secretariat
              </button>
            </div>
          )}
          {evalRecord && <span className="status-badge">{evalRecord.status}</span>}
        </div>
      </section>

      <section className="delegate-section po-panel">
        <h2>Travel & expense reimbursement</h2>
        {reimbursed ? (
          <p className="po-empty">Reimbursement request submitted. The secretariat will review it.</p>
        ) : (
          <div className="po-reimburse-form">
            {items.map((item, i) => (
              <div className="po-reimburse-row" key={i}>
                <select
                  value={item.category}
                  onChange={(e) => setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, category: e.target.value as ReimbursementItem["category"] } : it)))}
                >
                  <option value="TRAVEL">Travel</option>
                  <option value="ACCOMMODATION">Accommodation</option>
                  <option value="LOCAL_TRANSPORT">Local transport</option>
                  <option value="OTHER">Other</option>
                </select>
                <input
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, description: e.target.value } : it)))}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Amount (₹)"
                  value={item.amount || ""}
                  onChange={(e) => setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, amount: Number(e.target.value) } : it)))}
                />
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt"
                  onChange={(e) => setReceiptFiles((prev) => prev.map((f, idx) => (idx === i ? e.target.files?.[0] ?? null : f)))}
                />
                <button
                  type="button"
                  onClick={() => {
                    setItems((prev) => prev.filter((_, idx) => idx !== i));
                    setReceiptFiles((prev) => prev.filter((_, idx) => idx !== i));
                  }}
                  disabled={items.length <= 1}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="button"
              onClick={() => {
                setItems((prev) => [...prev, { category: "OTHER", description: "", amount: 0 }]);
                setReceiptFiles((prev) => [...prev, null]);
              }}
            >
              Add another expense
            </button>
            <p className="po-eval-total">Total: ₹{items.reduce((s, i) => s + (i.amount || 0), 0)}</p>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button
              type="button"
              className="button button-primary"
              disabled={reimburseBusy}
              onClick={async () => {
                setReimburseBusy(true);
                setError("");
                try {
                  const uploaded = await Promise.all(
                    items.map(async (item, i) => {
                      const f = receiptFiles[i];
                      if (!f) return item;
                      const fd = new FormData();
                      fd.set("file", f);
                      const r = await fetch("/api/po/upload-receipt", { method: "POST", body: fd });
                      const data = await r.json();
                      if (!r.ok) throw Error(data.error ?? "Could not upload receipt.");
                      return { ...item, receiptFileId: data.fileId as string };
                    })
                  );
                  await postAction({
                    ...base,
                    type: "reimbursement-submit",
                    items: uploaded.filter((i) => i.description && i.amount > 0),
                  });
                  setReimbursed(true);
                  router.refresh();
                } catch (err) {
                  setError((err as Error).message);
                } finally {
                  setReimburseBusy(false);
                }
              }}
            >
              {reimburseBusy ? "Submitting…" : "Submit for reimbursement"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
