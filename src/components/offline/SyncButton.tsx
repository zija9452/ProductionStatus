"use client";

import { liveQuery } from "dexie";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { OutboxItem } from "@/lib/domain/outbox";
import { probe, useOffline } from "@/lib/offline/connectivity";
import { offlineDb } from "@/lib/offline/db";
import { useOutbox } from "@/lib/offline/hooks";
import { useBackgroundSync } from "@/lib/offline/activity";
import { syncNow } from "@/lib/offline/runner";
import { useOfflineSession } from "./OfflineSession";

/**
 * Spec 019 (FR-021a, FR-022/023): the AppSheet-style Sync button in the staff top bar. The badge counts actions
 * waiting (one per button press); the menu shows "Syncing…" / "Last sync: x ago", the actions grouped by order, and
 * the ones that need a person (Send again / Remove). Tapping Sync sends everything now and refreshes the data.
 */
const KIND: Record<OutboxItem["kind"], string> = { complete_stage: "Complete", complete_shortfall: "Shortfall sent on", report_shortfall: "Shortfall", staff_action: "Move" };

function ago(ms: number, now: number) {
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

const SyncIcon = ({ spin }: { spin: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={`size-5 phone:size-4 fill-none stroke-current stroke-2 ${spin ? "animate-spin" : ""}`}
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2" />
    <path d="M18.5 2.5v3.7h-3.7M5.5 21.5v-3.7h3.7" />
  </svg>
);

/** One order's actions, in the order they were done. */
function byOrder(items: OutboxItem[]) {
  const groups = new Map<string, OutboxItem[]>();
  for (const x of items) groups.set(x.group, [...(groups.get(x.group) ?? []), x]);
  return [...groups.values()];
}

export function SyncButton() {
  const session = useOfflineSession();
  const router = useRouter();
  const offline = useOffline();
  const saving = useBackgroundSync();
  const items = useOutbox(session?.userHash);
  const [open, setOpen] = useState(false);
  /** Where the menu sits on the screen (fixed), worked out when it opens so it is never cut off (owner 2026-12-02). */
  const [at, setAt] = useState<{ top: number; right: number; width: number } | null>(null);
  const place = () => {
    const b = box.current!.getBoundingClientRect();
    const vw = window.innerWidth;
    const width = Math.min(340, vw - 24);
    // Under the Sync button, its right edge with the button's; pulled in so 12 px stay free on both sides.
    const right = Math.min(Math.max(12, vw - b.right), vw - width - 12);
    setAt({ top: b.bottom + 6, right, width });
  };
  const [busy, setBusy] = useState(false);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sub = liveQuery(() => offlineDb.meta.get("owner")).subscribe({ next: (m) => setLastSync(m?.lastSyncAt ?? null), error: () => {} });
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => { sub.unsubscribe(); clearInterval(t); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => place();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    // A tablet turned, a window resized: the menu stays on the screen.
    window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open]);

  if (!session) return null;
  const waiting = items.filter((x) => x.state === "waiting" || x.state === "sending");
  const attention = items.filter((x) => x.state === "attention");
  // Also while this account's pages and orders are being saved for offline use (owner 2026-12-02).
  // Never while offline (owner 2026-12-02: "jb offline hi he, to sync q spin kr rha he"): nothing can sync then.
  const syncing = !offline && (busy || saving || items.some((x) => x.state === "sending"));

  async function sync() {
    // Only one tap at a time; a tap during background saving still sends and refreshes.
    if (busy) return;
    setBusy(true);
    try {
      await syncNow();
      // "Last sync" moves only when the server really answered (owner 2026-12-02: the time changed while offline).
      if (!offline && (await probe())) {
        // Fresh data for everything this account shows: this page now, every other page saved again (FR-023).
        router.refresh();
        session?.saveAllPages();
        await offlineDb.meta.update("owner", { lastSyncAt: Date.now() });
      }
    } finally {
      setBusy(false);
      setNow(Date.now());
    }
  }

  /** Send again (FR-021a): new ids, because the server keeps its answer to the old ones. */
  async function again(group: OutboxItem[]) {
    await offlineDb.outbox.bulkDelete(group.map((x) => x.id));
    await offlineDb.outbox.bulkAdd(group.map((x) => ({ ...x, id: crypto.randomUUID(), state: "waiting" as const, tries: 0, nextTryAt: Date.now(), message: undefined })));
    void syncNow();
  }
  /** Remove: it stays in the order's history on the server. */
  const remove = (group: OutboxItem[]) => offlineDb.outbox.bulkDelete(group.map((x) => x.id));

  const status = syncing ? "Syncing…" : offline ? `No internet${waiting.length ? ` · ${waiting.length} waiting, will send by itself` : ""}`
    : waiting.length ? `${waiting.length} waiting to send` : "All saved";

  // Like AppSheet (owner's screenshot 2026-12-02): "Syncing…" beside it, the sync icon (tap = sync now) and ▾ for the menu.
  // Offline: only the word beside it; how old the data is stays inside the menu (owner 2026-12-02: "andar ajaye ga,
  // kafi he"). FR-008 is met by the menu's "Last sync".
  const updated = lastSync ? new Date(lastSync).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : null;
  const side = syncing ? "Syncing…" : offline ? "Offline" : waiting.length ? `${waiting.length} waiting` : "";
  return (
    <div ref={box} className="keep-round relative flex items-center gap-2">
      {side && <span aria-hidden className={`text-[13px] text-muted ${offline ? "max-[520px]:text-[11px]" : "max-[520px]:hidden"}`}>{side}</span>}
      <div className={`relative flex h-10 items-stretch overflow-hidden rounded-md border bg-surface text-ink phone:h-8 ${open ? "border-brand" : "border-line"}`}>
        <button type="button" title="Sync now" onClick={() => void sync()} disabled={busy}
          aria-label={`Sync now${waiting.length ? `, ${waiting.length} waiting` : ""}${attention.length ? `, ${attention.length} need attention` : ""}`}
          className="grid w-10 cursor-pointer place-items-center transition-colors hover:bg-sunken disabled:cursor-default phone:w-8">
          <SyncIcon spin={syncing} />
        </button>
        <button type="button" title="Sync details" aria-label="Sync details" aria-expanded={open} aria-haspopup="dialog" onClick={() => { if (!open) place(); setOpen(!open); }}
          className={`grid w-7 cursor-pointer place-items-center border-l border-line transition-colors hover:bg-sunken ${open ? "bg-sunken" : ""}`}>
          <svg viewBox="0 0 10 6" aria-hidden className="size-2.5 fill-current"><path d="M0 0h10L5 6z" /></svg>
        </button>
      </div>
      {waiting.length > 0 && (
        <span className="pointer-events-none absolute -top-1.5 right-6 grid h-5 min-w-5 place-items-center rounded-full border-2 border-surface bg-brand px-1 font-mono text-[10px] font-bold leading-none text-brand-ink">
          {waiting.length > 99 ? "99+" : waiting.length}
        </span>
      )}
      {attention.length > 0 && <span aria-hidden className="pointer-events-none absolute -bottom-0.5 right-6 size-3 rounded-full border-2 border-surface bg-accent" />}

      {open && (
        <div role="dialog" aria-label="Sync" style={at ? { top: at.top, right: at.right, width: at.width } : undefined}
          className="fixed z-40 flex flex-col overflow-hidden rounded-md border border-line bg-surface shadow-[0_18px_48px_rgba(0,0,0,.18),0_2px_6px_rgba(0,0,0,.06)]">
          <div className={`flex flex-col gap-1 px-3.5 py-3 text-sm ${offline ? "bg-sunken" : "bg-accent-soft"}`}>
            <b role="status">{status}</b>
            <span className="text-[13px] text-muted">Last sync: {lastSync ? `${ago(lastSync, now)}${updated ? ` (${updated})` : ""}` : "not yet"}</span>
          </div>

          {(waiting.length > 0 || attention.length > 0) && (
            <ul className="m-0 max-h-[50dvh] list-none overflow-y-auto border-t border-line p-0">
              {byOrder([...attention, ...waiting]).map((g) => {
                const need = g.find((x) => x.state === "attention");
                return (
                  <li key={g[0].group} className={`flex flex-col gap-1.5 border-b border-line px-3.5 py-2.5 text-[13px] ${need ? "bg-accent-soft" : ""}`}>
                    <span className="flex items-baseline gap-2">
                      <span className="flex-none rounded bg-sunken px-1.5 py-px font-mono text-[11px] font-semibold">{g[0].orderCode ?? g[0].code}</span>
                      <span className="min-w-0 flex-1">{g.map((x) => KIND[x.kind]).join(", ")}</span>
                      <span className="flex-none text-[11px] text-muted">{need ? "needs attention" : g.some((x) => x.state === "sending") ? "sending…" : "waiting"}</span>
                    </span>
                    {need?.message && <span className="text-[12.5px] text-ink/80">{need.message}</span>}
                    {need && (
                      <span className="flex gap-2">
                        <button type="button" onClick={() => void again(g)} className="cursor-pointer rounded-md border border-line px-2 py-1 text-xs font-semibold hover:border-brand">Send again</button>
                        <button type="button" onClick={() => void remove(g)} className="cursor-pointer rounded-md border border-line px-2 py-1 text-xs font-semibold hover:border-bad hover:text-bad">Remove</button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <button type="button" onClick={() => void sync()} disabled={busy}
            className="flex cursor-pointer items-center gap-2.5 border-t border-line px-3.5 py-3 text-left text-[15px] font-semibold hover:bg-sunken disabled:cursor-default disabled:text-muted">
            <SyncIcon spin={syncing} /> Sync
          </button>
        </div>
      )}
    </div>
  );
}
