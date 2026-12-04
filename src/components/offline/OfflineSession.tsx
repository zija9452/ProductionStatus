"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { isOffline, onConnectivity, probe } from "@/lib/offline/connectivity";
import { offlineDb } from "@/lib/offline/db";
import { claimDevice } from "@/lib/offline/owner";
import { watchPictures } from "@/lib/offline/pictures";
import { offlinePages } from "@/lib/offline/pages";
import { asSyncing } from "@/lib/offline/activity";
import { warmAllLists } from "@/lib/offline/warm-lists";
import { readStamp } from "@/lib/offline/read";
import { isIdle } from "@/lib/idle";
import { listenSignal } from "@/lib/realtime/client";
import type { SignalId } from "@/lib/realtime/signal";
import { refreshOrderSummaries } from "@/lib/offline/orders";
import { onSynced, startRunner, syncNow } from "@/lib/offline/runner";

type OfflineCtx = { userId: string; userHash: string | null; othersWaiting: number; syncNow: () => Promise<void>;
  /** Saves every page of the account again now (the Sync tap: fresh data everywhere, FR-023). */
  saveAllPages: () => void };
const Ctx = createContext<OfflineCtx | null>(null);
/** The signed-in account's offline state (spec 019); null outside the staff app. */
export const useOfflineSession = () => useContext(Ctx);

/**
 * Spec 019: the device's pending list and sender for the signed-in staff account. Claims the device for this account
 * (wipes another account's copies, FR-010), asks the browser to keep the data (FR-011), starts the sender and refreshes
 * the page after actions reached the server.
 */
/** Even with no change seen, everything is checked once a day. */
const FULL_CHECK_MS = 24 * 60 * 60 * 1000;
/** A change signal waits this long, so entries made together are saved in one go. */
const SIGNAL_WAIT_MS = 10_000;
/** Saves started by change signals are at least this far apart (Vercel / Neon kam se kam). */
const SIGNAL_GAP_MS = 60_000;

/** Asks the service worker to save every menu page of the account (not when offline). */
function saveAllPages(pages: string) {
  if (isOffline() || !navigator.serviceWorker) return;
  const urls = offlinePages(pages.split("|"));
  // Counted as syncing until the service worker says it is done. No service worker running (the dev server, or not
  // installed yet): nothing to do. Never `serviceWorker.ready`: it waits for ever when there is none (owner saw
  // "Syncing…" for 6 minutes, 2026-12-02).
  void asSyncing(async () => {
    const r = await navigator.serviceWorker.getRegistration("/app/");
    const sw = r?.active;
    if (!sw) return;
    await new Promise<void>((done) => {
      const ch = new MessageChannel();
      // Done when the service worker answers, after 2 minutes at most, or as soon as the device goes offline.
      const finish = () => { clearTimeout(stop); off(); done(); };
      const stop = setTimeout(finish, 120_000);
      const off = onConnectivity(() => { if (isOffline()) finish(); });
      ch.port1.onmessage = finish;
      sw.postMessage({ type: "warm", urls }, [ch.port2]);
    });
  }).catch(() => undefined);
}

export function OfflineSession({ userId, pages, admin = false, signals = "", children }: { userId: string;
  /** Change signals to listen on, joined by ",": this account's own (`u_…`, rung only for changes it shows). */
  signals?: string;
  /** Admin: every order's summary is kept for offline search (FR-004a). */
  admin?: boolean;
  /** The account's menu pages joined by "|": kept on this device (all but Administration / Reports). */
  pages: string; children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<{ userHash: string | null; othersWaiting: number }>({ userHash: null, othersWaiting: 0 });

  useEffect(() => {
    let stop: (() => void) | null = null;
    let alive = true;
    void (async () => {
      const c = await claimDevice(userId);
      if (!alive) return;
      setState(c);
      // A page that came from the server is fresh data: that counts as a sync ("Last sync: just now"). Only when the
      // server really answers: a page opened from the saved copy must not move the time (owner 2026-12-02).
      if (!isOffline() && (await probe())) await offlineDb.meta.update("owner", { lastSyncAt: Date.now() });
      stop = startRunner({ userId, userHash: c.userHash });
      // Android may clear site data under storage pressure; ask once to keep it (no prompt in Chrome).
      void navigator.storage?.persist?.().catch(() => false);
    })();
    // Every menu page of the account is saved in the background: on open, after a sync, and when a change signal comes
    // (owner 2026-12-04: the 15-minute timer was removed, the signals made it unnecessary).
    // Neon free plan counts the hours the database is awake (owner 2026-12-02): a device nobody touched for 15 minutes
    // (a kiosk tablet at night) sends nothing in the background, so the database can sleep.
    // One save at a time; a change that came during one runs another right after it.
    let busy = false;
    let again = false;
    // `force` (a change signal): the database is awake anyway (someone just saved), so an idle kiosk saves too.
    const warm = (force = false) => {
      if (document.visibilityState !== "visible" || (!force && isIdle())) return;
      if (busy) { again = true; return; }
      busy = true;
      void (async () => {
        // T066 (owner 2026-12-03, "Vercel / Neon kam se kam"): one small call first. Nothing changed since the last
        // full save (and that was within a day): nothing else is asked. A day at most, in case a change was missed.
        const stamp = await readStamp();
        const meta = await offlineDb.meta.get("owner");
        if (!alive) return;
        // This account's own signal (`force`) means something it shows changed: saved even if the count looks the same.
        if (!force && stamp && meta?.lastStamp === stamp && Date.now() - (meta.lastFullAt ?? 0) < FULL_CHECK_MS) return;
        saveAllPages(pages);
        if (admin) void asSyncing(refreshOrderSummaries).catch(() => undefined);
        // Every page's first 50 rows (the work page all), confirmations and shortfalls: full details, new / changed
        // only. The whole job counts as syncing, listing the pages too (not only the downloads). Up to 10 minutes.
        const ok = await asSyncing(() => warmAllLists(offlinePages(pages.split("|")), () => alive), 10 * 60 * 1000).catch(() => false);
        // Only a save that went through to the end counts; one cut short (offline, closed) runs again next time.
        if (ok && stamp) await offlineDb.meta.update("owner", { lastStamp: stamp, lastFullAt: Date.now() });
      })().finally(() => {
        busy = false;
        if (again && alive) { again = false; warm(true); }
      });
    };
    // Owner 2026-12-04: entries made after the last save were missing offline when the internet went. Now a change
    // signal (an order moved, a new entry) saves them within ~10 s, not up to 15 minutes later.
    let lastSignalSave = 0;
    let pending: ReturnType<typeof setTimeout> | null = null;
    const onChange = () => {
      if (pending) return;
      const wait = Math.max(SIGNAL_WAIT_MS, SIGNAL_GAP_MS - (Date.now() - lastSignalSave));
      pending = setTimeout(() => { pending = null; lastSignalSave = Date.now(); warm(true); }, wait);
    };
    const listening = signals.split(",").filter(Boolean).map((id) => listenSignal(id as SignalId, onChange));
    const first = setTimeout(() => warm(), 5000);
    // A new app version took over: its pages are saved again straight away (T051).
    const updated = () => saveAllPages(pages);
    navigator.serviceWorker?.addEventListener("controllerchange", updated);
    const off = onSynced(() => { router.refresh(); warm(); });
    // Internet back: fresh data for the page shown, in place. Not a page reload: what is typed in a form stays.
    const back = onConnectivity(() => { if (!isOffline()) router.refresh(); });
    const pictures = watchPictures();
    return () => { alive = false; stop?.(); off(); back(); pictures(); clearTimeout(first);
      if (pending) clearTimeout(pending); listening.forEach((l) => l()); navigator.serviceWorker?.removeEventListener("controllerchange", updated); };
  }, [userId, router, pages, admin, signals]);

  return <Ctx.Provider value={{ userId, ...state, syncNow, saveAllPages: () => saveAllPages(pages) }}>{children}</Ctx.Provider>;
}
