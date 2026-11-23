"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button } from "./Button";

/**
 * Friendly page shown when a page cannot load (owner 2026-11-03): usually the internet or the database connection
 * dropped for a moment. No technical text; "Try again" reloads the page's data. When the browser is offline it says so
 * and tries again by itself once the connection is back.
 */
export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine);
  const retry = () => start(() => { router.refresh(); reset(); });

  useEffect(() => {
    console.error(error);
    const off = () => setOffline(true);
    const on = () => { setOffline(false); retry(); };
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => { window.removeEventListener("offline", off); window.removeEventListener("online", on); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once per error
  }, [error]);

  return (
    <div role="alert" className="grid min-h-[60vh] place-items-center p-4">
      <div className="flex w-[min(420px,100%)] flex-col items-center gap-3 rounded-lg border border-line bg-surface p-6 text-center shadow-sm">
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-accent-soft text-2xl">{offline ? "📡" : "⚠️"}</span>
        <h1 className="m-0 font-display text-xl font-bold uppercase tracking-[.02em]">
          {offline ? "You are offline" : "Could not load this page"}
        </h1>
        <p className="m-0 text-sm text-muted">
          {offline
            ? "Check your internet connection. The page will load again by itself when you are back online."
            : "The connection dropped for a moment. Check your internet and try again."}
        </p>
        <Button variant="primary" busy={pending} onClick={retry}>{pending ? "Trying…" : "Try again"}</Button>
        {error.digest && <span className="font-mono text-[10.5px] text-muted/70">Ref: {error.digest}</span>}
      </div>
    </div>
  );
}
