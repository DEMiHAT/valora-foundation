"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud } from "lucide-react";
const TYPES: { value: string; label: string }[] = [
  { value: "POSITION_PAPER", label: "Position paper" },
  { value: "WORKING_PAPER", label: "Working paper" },
  { value: "DRAFT_RESOLUTION", label: "Draft resolution" },
  { value: "AMENDMENT", label: "Amendment" },
  { value: "FINAL_RESOLUTION", label: "Final resolution" },
];
export function DelegateDocumentForm({
  eventId,
  committeeId,
  registrationId,
}: {
  eventId: string;
  committeeId: string;
  registrationId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/delegate/document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: eventId,
          committee_id: committeeId,
          registration_id: registrationId,
          type: fields.get("type"),
          title: fields.get("title"),
          content: fields.get("content") || "",
          link: fields.get("link") || undefined,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      (e.target as HTMLFormElement).reset();
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError((err as Error).message || "Could not submit the document.");
    } finally {
      setBusy(false);
    }
  }
  if (!open)
    return (
      <button type="button" className="button" onClick={() => setOpen(true)}>
        <UploadCloud size={16} /> Submit a document
      </button>
    );
  return (
    <form className="delegate-doc-form" onSubmit={submit}>
      <label>
        Document type
        <select name="type" required>
          {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </label>
      <label>
        Title
        <input name="title" required maxLength={200} />
      </label>
      <label>
        Text (optional if you add a link)
        <textarea name="content" rows={4} maxLength={20000} />
      </label>
      <label>
        Link (Google Doc, Drive, etc. — optional)
        <input name="link" type="url" placeholder="https://" />
      </label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="delegate-doc-actions">
        <button type="button" className="button" onClick={() => setOpen(false)}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? "Submitting…" : "Submit"}
        </button>
      </div>
    </form>
  );
}
