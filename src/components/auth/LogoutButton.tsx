"use client";

import { useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth/auth-client";
import { useOfflineSession } from "@/components/offline/OfflineSession";
import { confirmSignOut, confirmSignOutWithWaiting } from "@/components/ui/alerts";
import { forgetAccount, waitingCount } from "@/lib/offline/owner";

/** Signs out and goes to `to`; while it works the button is off and `busyLabel` shows (owner 2026-11-16). */
export function LogoutButton({ to, className, label = "Log out", busyLabel, title }: {
  to: string; className: string; label?: ReactNode; busyLabel?: ReactNode; title?: string;
}) {
  const [busy, setBusy] = useState(false);
  // Staff devices (spec 019): warn when actions are still waiting, then leave nothing of this account behind.
  const offline = useOfflineSession();
  const out = async () => {
    const hash = offline?.userHash;
    // Always asked first (owner 2026-12-02); with actions still waiting on this device, that warning instead.
    const n = hash ? await waitingCount(hash).catch(() => 0) : 0;
    if (!(n ? await confirmSignOutWithWaiting(n) : await confirmSignOut())) return;
    setBusy(true);
    try {
      await authClient.signOut();
      if (hash) await forgetAccount(hash).catch(() => undefined);
      // A full page load, not router.push (owner 2026-12-03): with cacheComponents Next.js keeps the left pages' state
      // (React Activity), so after the next sign-in the phone menu came back open with "Logging out…" spinning. A
      // fresh load also leaves nothing of this account in the browser's memory.
      window.location.replace(to);
    } catch { setBusy(false); }
  };
  return (
    <button type="button" className={className} disabled={busy} aria-busy={busy} title={title}
      onClick={out}>
      {busy && busyLabel ? busyLabel : label}
    </button>
  );
}
