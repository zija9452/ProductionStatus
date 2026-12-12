"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { kitOptions, kitState, pairKit, unpairKit, type KitState } from "@/app/(staff)/app/kit-actions";
import type { KitOption } from "@/lib/requests/kit";
import { SearchBox } from "@/components/ui/ListControls";
import { MoreNote, useEndReached } from "@/components/ui/ScrollMore";
import { Button } from "@/components/ui/Button";
import { ErrorBox } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";

/** A row's kit state as the list has it (Admin only): null when the article can't be a kit. Not paired = single. */
export type RowKit = { pairedWith: string | null } | null;

/** The All Orders / Inbox "Kit" column (owner 2026-12-09): just what it is, no button: "Single" or "KIT · OR-…". */
export function KitCell({ kit }: { kit: RowKit }) {
  if (!kit) return <span className="text-muted">–</span>;
  return kit.pairedWith
    ? <span className="keep-round rounded-full border border-brand bg-[#fff1cc] px-2.5 py-0.5 text-[11.5px] font-bold whitespace-nowrap text-[#8a5a00]">KIT · {kit.pairedWith}</span>
    : <span className="text-muted">Single</span>;
}

/**
 * The top of the order's side panel (owner 2026-12-09, like real apps): what it is (Single, or Kit with OR-…) and a link
 * that opens a second side panel to pair it or unpair it. Only for Basketball / American Football / Soccer articles.
 */
export function KitBar({ code, initial }: { code: string; initial: KitState }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(initial);
  // Comes with the order's details (no wait); read again only after a change here.
  const reload = () => kitState(code).then((s) => { if (s) setState(s); }, () => {});
  const kit: RowKit = { pairedWith: state.pairedWith?.code ?? null };
  if (state.locked && !kit.pairedWith) return null; // A single piece already dispatched or invoiced: nothing to pair.
  return (
    // Owner 2026-12-09: no "Kit" / "Single" text, no grey box: the link alone (and the KIT chip once paired); half the
    // panel's space above (28px) and below (32px).
    <div className="-mt-3.5 -mb-4 flex items-center justify-end gap-3 text-sm">
      {kit.pairedWith && <KitCell kit={kit} />}
      {/* Locked after dispatch or invoice (owner 2026-12-09): no Change / Pair, only a small lock. */}
      {state.locked
        ? <span className="text-xs whitespace-nowrap text-muted" title="Dispatched or invoiced: the kit can't be changed.">🔒 Locked</span>
        : <button type="button" onClick={() => setOpen(true)} className="cursor-pointer bg-transparent p-0 text-sm font-semibold whitespace-nowrap text-accent hover:underline">
          {kit.pairedWith ? "Change ›" : "Pair as kit ›"}
        </button>}
      {open && !state.locked && <KitDrawer code={code} initial={state} onClose={() => setOpen(false)} onDone={reload} />}
    </div>
  );
}

/** One article, the same everywhere in Kit pairing (owner 2026-12-09): name · style and fabric · pieces on the left, order no. on the right. */
function ArticleCard({ o, className, label, children }: { o: KitOption; className: string; label?: boolean; children?: React.ReactNode }) {
  const Tag = label ? "label" : "div";
  return (
    <Tag className={`flex items-center gap-3 rounded-md border px-3 py-2.5 text-sm ${className}`}>
      {children}
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="truncate">{o.label}</b>
        <span className="text-xs text-muted">{o.fabric} · {o.pieces} pcs</span>
      </span>
      <span className="font-mono text-xs text-muted">{o.code}</span>
    </Tag>
  );
}

/** The second side panel: the article, then its pair (Unpair) or the "Pair with" list (same customer, category, not dispatched, another product). */
function KitDrawer({ code, initial, onClose, onDone }: { code: string; initial: KitState; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const state = initial;
  const [pick, setPick] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const [list, setList] = useState(initial.options);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ask = useRef(0);
  /** A new search: the first 50 again (the newest request wins). */
  const search = (v: string) => {
    setQ(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const id = ++ask.current;
      setLoading(true);
      const r = await kitOptions({ code, q: v.trim() || undefined, offset: 0 }).catch(() => null);
      if (id !== ask.current) return;
      setLoading(false);
      if (r) setList(r);
    }, 300);
  };
  const next = async () => {
    if (loading) return;
    const id = ask.current;
    setLoading(true);
    const r = await kitOptions({ code, q: q.trim() || undefined, offset: list.rows.length }).catch(() => null);
    setLoading(false);
    if (r && id === ask.current) setList((l) => ({ rows: [...l.rows, ...r.rows.filter((x) => !l.rows.some((y) => y.code === x.code))], total: r.total }));
  };
  const { endRef } = useEndReached<HTMLDivElement>(list.rows.length < list.total ? next : undefined, list.rows.length, scroller);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>, done: string) => start(async () => {
    setError("");
    const r = await fn().catch(() => ({ ok: false as const, error: "Couldn't save. Try again." }));
    if (!r.ok) return setError(r.error);
    toast(done);
    onDone();
    onClose();
  });

  return createPortal(
    <div className="fixed inset-0 z-[95] flex justify-end bg-black/25" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside role="dialog" aria-modal="true" aria-label="Kit pairing" className="flex h-full w-[min(440px,100%)] flex-col bg-surface shadow-[-8px_0_28px_rgba(0,0,0,.18)]">
        <div className="flex h-12 flex-none items-center justify-between gap-2 border-b border-line px-4">
          <h2 className="m-0 truncate text-base font-bold">Kit pairing · {state.group}</h2>
          <button type="button" aria-label="Close" onClick={onClose}
            className="keep-round grid size-8 flex-none cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>
        </div>
        <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <span className="-mb-1.5 text-sm font-semibold">This article</span>
          <ArticleCard o={state.me} className="border-brand bg-accent-soft" />
          {error && <ErrorBox>{error}</ErrorBox>}
          {state.pairedWith ? (
            <>
              <span className="-mb-1.5 text-sm font-semibold">Kit with</span>
              <ArticleCard o={state.pairedWith} className="border-brand bg-accent-soft" />
            </>
          ) : (
            <>
              <span className="-mb-1.5 text-sm font-semibold">Pair with</span>
              {/* Owner 2026-12-09: search always shown; 50 at a time, the next 50 load on scroll. */}
              <SearchBox value={q} onChange={search} placeholder="Search order no. or product..." />
              {list.rows.length ? (
                <div role="radiogroup" aria-label="Pair with" className="flex flex-col gap-2">
                  {list.rows.map((o) => (
                    <ArticleCard key={o.code} o={o} label className={`cursor-pointer ${pick === o.code ? "border-brand bg-accent-soft" : "border-line hover:border-muted"}`}>
                      <input type="radio" name="kit-with" checked={pick === o.code} onChange={() => setPick(o.code)} className="accent-[var(--brand)]" />
                    </ArticleCard>
                  ))}
                  {list.rows.length < list.total && <div ref={endRef} className="py-2 text-center text-xs text-muted"><MoreNote count={list.rows.length} total={list.total} /></div>}
                </div>
              ) : (
                <p className="m-0 rounded-md border border-dashed border-line px-3 py-4 text-center text-sm text-muted">
                  {q.trim() ? "No article matches." : `No other ${state.group} article of this customer to pair with yet.`}
                </p>
              )}
            </>
          )}
        </div>
        <div className="flex flex-none justify-end gap-2 border-t border-line px-4 py-3">
          <Button onClick={onClose}>Cancel</Button>
          {state.pairedWith
            ? <Button busy={busy} onClick={() => run(() => unpairKit(code), "Kit unpaired")}>Unpair</Button>
            : <Button variant="primary" busy={busy} disabled={!pick} onClick={() => pick && run(() => pairKit({ code, withCode: pick }), "Paired as a kit")}>Pair as kit</Button>}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
