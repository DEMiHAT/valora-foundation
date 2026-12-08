"use client";
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "./ui/button";
export function DelegateLogin() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/delegate/login", {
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
          If that email is registered with Valora, a sign-in link is on its
          way. It expires in 15 minutes.
        </p>
      </div>
    );
  return (
    <form className="login-form" onSubmit={submit}>
      <span className="login-icon">
        <Mail size={22} />
      </span>
      <span className="micro-label">VALORA DELEGATE DASHBOARD</span>
      <h1>
        Your conferences,
        <br />
        in one place.
      </h1>
      <p>
        Enter the email you registered with. We’ll send you a secure sign-in
        link — no password needed.
      </p>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
        />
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
      <small>Used only for registered Valora delegates.</small>
    </form>
  );
}
