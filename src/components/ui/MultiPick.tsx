"use client";

import { useEffect, useId, useRef, useState } from "react";
import { matchesWords } from "@/lib/domain/search";

/**
 * A search list with a tick on each row (owner 2026-12-10: tick orders inside the search). It stays open while ticking
 * several; "N ticked · Done" stays on top of the list however long it is. Same look as the app's search lists.
 * Server search (1000+ rows): pass `query` + `onQuery` (the parent searches), `total`, `loading` and `onEnd` (the next
 * page when the list is scrolled to its end); without them it filters `options` itself.
 */
export function MultiPick({ options, value, onChange, placeholder, disabled, inputClassName = "", label, query, onQuery, total, loading, onEnd }: {
  options: { id: string; name: string; note?: string }[]; value: string[]; onChange: (ids: string[]) => void;
  placeholder: string; disabled?: boolean; inputClassName?: string; label: string;
  query?: string; onQuery?: (q: string) => void; total?: number; loading?: boolean; onEnd?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState("");
  const q = onQuery ? query ?? "" : own;
  const setQ = (v: string) => (onQuery ? onQuery(v) : setOwn(v));
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  });
  const term = q.trim().toLowerCase();
  const shown = onQuery ? options : options.filter((o) => matchesWords(term, o.name, o.note));
  // Closing keeps a server search as typed (the list stays as it was); a local one is cleared.
  function close() { setOpen(false); if (!onQuery) setOwn(""); setAt(-1); }
  const flip = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const summary = value.length ? `${value.length} ticked` : "";

  return (
    <div ref={box} className="relative">
      <input
        role="combobox" aria-label={label} aria-expanded={open} aria-controls={listId} aria-autocomplete="list" disabled={disabled}
        value={open ? q : summary} placeholder={open && summary ? summary : placeholder}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(-1); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.preventDefault(); close(); }
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt(Math.min(at + 1, shown.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setAt(Math.max(at - 1, -1)); }
          if ((e.key === "Enter" || e.key === " ") && open && at >= 0 && shown[at]) { e.preventDefault(); flip(shown[at].id); }
        }}
        className={`w-full rounded-[2px] border bg-surface py-2 pr-8 pl-3 text-sm font-normal text-ink placeholder:text-muted/60 disabled:cursor-not-allowed disabled:opacity-50 ${
          open ? "border-brand" : "border-line"} outline-none focus-visible:outline-none ${inputClassName}`} />
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-muted">▼</span>
      {open && (
        <div id={listId} role="listbox" aria-multiselectable aria-label={label}
          onScroll={(e) => { const el = e.currentTarget; if (onEnd && el.scrollTop + el.clientHeight >= el.scrollHeight - 40) onEnd(); }}
          className="absolute top-[calc(100%+2px)] right-0 left-0 z-40 flex max-h-80 flex-col overflow-auto bg-surface pb-1 shadow-[0_5px_5px_-3px_rgba(0,0,0,0.2),0_8px_10px_1px_rgba(0,0,0,0.14),0_3px_14px_2px_rgba(0,0,0,0.12)]">
          {/* On top, always in sight (owner 2026-12-10: with 1000+ rows Done must not be at the end). */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-line bg-surface px-4 py-1.5 text-xs text-muted">
            <span>{value.length ? <b className="text-ink">{value.length} ticked</b> : "Tick the ones to add"}{total != null && ` · ${total} ${term ? "found" : "in all"}`}</span>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={close} className="cursor-pointer rounded-md px-3 py-1 text-sm font-semibold text-accent hover:bg-sunken">Done</button>
          </div>
          {shown.map((o, i) => {
            const on = value.includes(o.id);
            return (
              <button key={o.id} type="button" role="option" aria-selected={on}
                onMouseDown={(e) => e.preventDefault()} onClick={() => flip(o.id)} onMouseEnter={() => setAt(i)}
                className={`flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm font-normal ${i === at ? "bg-sunken" : ""}`}>
                <span aria-hidden className={`grid size-[18px] shrink-0 place-items-center rounded-[3px] border-2 text-[12px] leading-none font-bold ${
                  on ? "border-brand bg-brand text-brand-ink" : "border-muted/60"}`}>{on ? "✓" : ""}</span>
                <span className="min-w-0 flex-1 truncate">{o.name}</span>
                {o.note && <span className="shrink-0 tabular-nums text-muted">{o.note}</span>}
              </button>
            );
          })}
          {!shown.length && <span className="px-4 py-2 text-sm text-muted">{loading ? "Searching…" : term ? "No match." : "Nothing to choose."}</span>}
          {shown.length > 0 && total != null && shown.length < total && (
            <span className="px-4 py-2 text-center text-xs text-muted">{loading ? "Loading more…" : `Showing ${shown.length} of ${total} · scroll for more`}</span>
          )}
        </div>
      )}
    </div>
  );
}
