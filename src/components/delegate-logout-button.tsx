"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
export function DelegateLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/delegate/logout", { method: "POST" });
      router.replace("/delegate/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" className="delegate-logout" onClick={logout} disabled={busy}>
      <LogOut size={16} /> Sign out
    </button>
  );
}
