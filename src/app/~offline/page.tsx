import type { Metadata } from "next";
import { OfflineActions } from "./OfflineActions";

export const metadata: Metadata = { title: "Offline · J&S" };

/**
 * Shown by the service worker (spec 019) when a staff page was never saved on this device and there is no internet.
 * Calm words, no error (owner 2026-12-02: workers must not panic).
 */
export default function OfflineFallback() {
  return (
    <main className="grid min-h-screen place-items-center bg-bg p-6 text-center">
      <div className="max-w-sm">
        <h1 className="m-0 font-display text-2xl uppercase tracking-wide">No internet connection</h1>
        <p className="mt-3 text-sm text-muted">
          This page is not saved on this device yet. Connect once to download your work; it will then open without
          internet too.
        </p>
        <OfflineActions />
      </div>
    </main>
  );
}
