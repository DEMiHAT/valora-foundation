"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
const KEY = "valora-mun-2027-announcement-dismissed";
export function MunAnnouncementBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);
  if (!visible) return null;
  function dismiss() {
    setVisible(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
  }
  return (
    <div className="announcement-bar">
      <Link href="/mun">
        Global Youth Governance Summit — Model United Nations 2027 · 8–10 Jan, Chennai
        <ArrowUpRight size={13} />
      </Link>
      <button type="button" aria-label="Dismiss announcement" onClick={dismiss}>
        <X size={14} />
      </button>
    </div>
  );
}
