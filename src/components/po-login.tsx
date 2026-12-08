"use client";
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "./ui/button";
export function PoLogin() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/po/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fields.get("email") }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setSent(true);
    } catch (err) {
      setError((err as Error).message || "Could not send the sign-in link.");
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <div className="login-form">
        <span className="login-icon">
          <Mail size={22} />
        </span>
        <span className="micro-label">CHECK YOUR EMAIL</span>
        <h1>Almost there.</h1>
        <p>
          If that email is a registered presiding officer, a sign-in link is
          on its way. It expires in 15 minutes.
        </p>
      </div>
    );
  return (
    <form className="login-form" onSubmit={submit}>
      <span className="login-icon">
        <Mail size={22} />
      </span>
      <span className="micro-label">VALORA PRESIDING OFFICERS</span>
      <h1>
        Your committee,
        <br />
        ready to chair.
      </h1>
      <p>
        Enter the email the secretariat registered you with. We’ll send you a
        secure sign-in link.
      </p>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send sign-in link"}
        <ArrowRight size={17} />
      </Button>
      <small>Access is restricted to appointed presiding officers.</small>
    </form>
  );
}
