"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
export function DelegateProfileForm({ bio, photo }: { bio?: string; photo?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/delegate/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio: fields.get("bio"), photo: fields.get("photo") || undefined }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError((err as Error).message || "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }
  if (!open)
    return (
      <div className="delegate-profile-summary">
        {photo && <img src={photo} alt="" className="delegate-profile-photo" />}
        {bio && <p>{bio}</p>}
        <button type="button" className="text-link" onClick={() => setOpen(true)}>
          <Pencil size={14} /> {bio || photo ? "Edit profile" : "Add a bio & photo"}
        </button>
      </div>
    );
  return (
    <form className="delegate-profile-form" onSubmit={submit}>
      <label>
        Photo URL
        <input name="photo" type="url" defaultValue={photo} placeholder="https://" />
      </label>
      <label>
        Short bio
        <textarea name="bio" rows={3} maxLength={1000} defaultValue={bio} placeholder="A sentence or two about yourself…" />
      </label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="delegate-doc-actions">
        <button type="button" className="button" onClick={() => setOpen(false)}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}
