"use client";

import { useEffect, useRef, useState } from "react";

const chipCls = (on: boolean) =>
  `cursor-pointer border px-3 py-1.5 text-xs font-semibold ${on ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`;

/**
 * The same parts on every ticked piece at once (owner 2026-11-21: "400 pieces, sb ki neck"). Kept out of the way: a
 * small link that opens the chips; each piece's own chips under it stay the normal way.
 */
export function PartsBar({ parts, chosen, onSet }: {
  parts: string[];
  /** The chosen parts of each ticked piece. */
  chosen: string[][];
  /** Applies a change to every ticked piece's parts. */
  onSet: (change: (cur: string[]) => string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  if (!parts.length || chosen.length < 2) return null;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="cursor-pointer self-start text-xs font-semibold text-accent hover:underline">
        Same parts on all {chosen.length} ticked ›
      </button>
    );
  }
  const every = (p: string) => chosen.every((c) => c.includes(p));
  const all = parts.every(every);
  const keep = (list: string[]) => parts.filter((p) => list.includes(p));
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Parts of every ticked piece">
      <span className="text-xs font-semibold text-muted">On all {chosen.length} ticked:</span>
      {parts.length > 1 && <button type="button" aria-pressed={all} onClick={() => onSet(() => (all ? [] : [...parts]))} className={chipCls(all)}>All</button>}
      {parts.map((p) => {
        const on = every(p);
        return (
          <button key={p} type="button" aria-pressed={on} className={chipCls(on)}
            onClick={() => onSet((cur) => keep(on ? cur.filter((x) => x !== p) : [...cur, p]))}>
            <span aria-hidden className={`mr-1 ${on ? "" : "invisible"}`}>✓</span>{p}
          </button>
        );
      })}
      <button type="button" onClick={() => setOpen(false)} className="cursor-pointer text-xs font-semibold text-muted hover:text-ink">Hide</button>
    </div>
  );
}

/**
 * What is ticked, before it is sent (owner 2026-11-21: "koi preview nahi aye ga?"): the ticked rows of the sheet and
 * what waits on each, as the picture that goes with a confirmation shows them.
 */
export function SelectedPreview({ headers, rows, picks, parts }: {
  headers: string[]; rows: Record<string, string>[];
  /** Ticked sheet rows (1-based) and their chosen parts. */
  picks: { rowNo: number; parts: string[] }[];
  /** The product's parts; every one chosen = the whole piece. */
  parts: string[];
}) {
  if (!picks.length) return null;
  const hold = (p: string[]) => (!parts.length || p.length === parts.length ? "Whole piece" : p.length ? p.join(", ") : "–");
  const th = "border-b border-line px-3 py-2 text-left text-[11px] font-bold whitespace-nowrap uppercase";
  return (
    <section className="flex flex-col gap-2" aria-label="Selected pieces">
      <b className="text-xs font-semibold text-muted">Selected <span className="font-normal">· {picks.length} piece{picks.length === 1 ? "" : "s"}</span></b>
      <div className="max-h-[30vh] overflow-auto border border-line">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-surface"><tr>
            <th className={`${th} px-2 text-muted`}>#</th>
            {headers.map((h) => <th key={h} className={th}>{h}</th>)}
            <th className={th}>On hold</th>
          </tr></thead>
          <tbody>{[...picks].sort((a, b) => a.rowNo - b.rowNo).map((x) => (
            <tr key={x.rowNo}>
              <td className="border-b border-line px-2 py-2 font-mono text-muted">{x.rowNo}</td>
              {headers.map((h) => { const v = rows[x.rowNo - 1]?.[h]; return <td key={h} className="border-b border-line px-3 py-2 whitespace-nowrap">{v && v !== "_" ? v : "–"}</td>; })}
              <td className="border-b border-line px-3 py-2 font-semibold whitespace-nowrap">{hold(x.parts)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}

/** The sheet's head checkbox: tick or untick every piece that can be ticked. */
export function TickAll({ all, some, disabled, onChange }: { all: boolean; some: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = some && !all; }, [some, all]);
  return <input ref={ref} type="checkbox" aria-label="Tick every piece" className="size-4 accent-[var(--brand)]" disabled={disabled} checked={all} onChange={() => onChange(!all)} />;
}
