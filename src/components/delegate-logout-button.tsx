"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
export function DelegateLogoutButton({
  logoutUrl = "/api/delegate/logout",
  redirectUrl = "/delegate/login",
}: {
  logoutUrl?: string;
  redirectUrl?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    try {
      await fetch(logoutUrl, { method: "POST" });
      router.replace(redirectUrl);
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
