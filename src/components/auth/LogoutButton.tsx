"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth/auth-client";

/** Signs out and goes to `to`; while it works the button is off and `busyLabel` shows (owner 2026-11-16). */
export function LogoutButton({ to, className, label = "Log out", busyLabel, title }: {
  to: string; className: string; label?: ReactNode; busyLabel?: ReactNode; title?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className={className} disabled={busy} aria-busy={busy} title={title}
      onClick={async () => { setBusy(true); try { await authClient.signOut(); router.push(to); } catch { setBusy(false); } }}>
      {busy && busyLabel ? busyLabel : label}
    </button>
  );
}
