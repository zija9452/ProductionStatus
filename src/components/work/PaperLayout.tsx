"use client";

import { useEffect, useState } from "react";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { loadPaperLayout } from "@/app/(staff)/app/fabric-use-actions";
import { friendlyError } from "@/lib/domain/errors";
import { PAPER_GAP_IN, type Layout } from "@/lib/domain/paper-layout";

/** A colour per panel kind, so fronts, backs and sleeves are told apart on the roll. */
const COLOUR: [RegExp, string][] = [
  [/front/i, "#f8c77a"], [/back/i, "#f39a0e"], [/sleeve/i, "#9cc3ec"], [/neck|collar/i, "#8fd3ae"], [/tape/i, "#cfcfcf"],
];
const colourOf = (label: string) => COLOUR.find(([re]) => re.test(label))?.[1] ?? "#e7dcc9";

/**
 * The paper roll of an order (or one shortfall) with every panel where it lies (owner 2026-11-25): a roll width to
 * choose, the metres, and the picture. Asked from the server only when shown.
 */
export function PaperLayout({ id, shortfall, widths, initial }: { id: string; shortfall: string | null; widths: number[]; initial: number }) {
  // Closed until asked for (owner 2026-11-25): a link opens the rolls and the picture; only then is it fetched.
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState(initial);
  const [got, setGot] = useState<{ key: string; layout: Layout | null; error: string } | null>(null);
  const key = `${id}|${shortfall ?? ""}|${width}`;
  useEffect(() => {
    if (!open) return;
    let live = true;
    loadPaperLayout({ id, shortfall, width })
      .then((r) => { if (live) setGot({ key, layout: r.ok ? r.data : null, error: r.ok ? "" : r.error }); })
      .catch((e: unknown) => { if (live) setGot({ key, layout: null, error: friendlyError(e) }); });
    return () => { live = false; };
  }, [open, id, shortfall, width, key]);
  const now = got?.key === key ? got : null;
  const l = now?.layout;

  const toggle = (
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
      className="inline-flex cursor-pointer items-center gap-1 self-start text-[13px] font-semibold text-accent">
      {open ? <FiChevronDown aria-hidden size={15} /> : <FiChevronRight aria-hidden size={15} />}
      {open ? "Hide the roll layout" : "Show the roll layout"}
    </button>
  );
  if (!open) return toggle;

  return (
    <div className="flex flex-col gap-3">
      {toggle}
      <div role="radiogroup" aria-label="Paper roll" className="flex flex-wrap items-center gap-2">
        {widths.map((w) => (
          <button key={w} type="button" role="radio" aria-checked={w === width} onClick={() => setWidth(w)}
            className={`cursor-pointer border px-3 py-1 text-[13px] font-semibold tabular-nums ${w === width ? "border-ink bg-ink text-surface" : "border-line text-muted hover:text-ink"}`}>
            {w}&quot; roll
          </button>
        ))}
        {l && <span className="text-[13px] text-muted tabular-nums">{l.placed.length} panels · <b className="text-ink">{l.m.toFixed(2)} m</b></span>}
      </div>
      {!now ? <p className="m-0 text-sm text-muted">Laying out the panels…</p>
        : now.error ? <p className="m-0 text-sm text-bad">{now.error}</p>
        : !l ? <p className="m-0 text-sm text-bad">A panel is wider than the {width}&quot; roll, even turned.</p>
        : !l.placed.length ? <p className="m-0 text-sm text-muted">No measured panels to lay out.</p>
        : (
          // The roll scaled to the panel's width; a long roll scrolls.
          <div className="max-h-[560px] overflow-y-auto border border-line bg-bg p-2">
            <svg viewBox={`0 0 ${l.width} ${l.lengthIn}`} className="block w-full" role="img"
              aria-label={`${l.placed.length} panels on a ${l.width} inch roll, ${l.m.toFixed(2)} metres`}>
              <rect width={l.width} height={l.lengthIn} fill="#fff" stroke="#231f20" strokeWidth={0.15} />
              {l.placed.map((p, i) => (
                <g key={i}>
                  <title>{`${p.label} · ${p.turned ? `${p.h} × ${p.w} in · turned` : `${p.w} × ${p.h} in`}`}</title>
                  <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={colourOf(p.label)} stroke="#231f20" strokeWidth={0.12} />
                  {/* A tall thin panel (a neck or tape turned) has its name along it; small names stay inside the panel. */}
                  {(() => {
                    const along = p.h > p.w * 1.5;
                    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
                    const label = p.label.replace(/ Sleeve$/, " Slv").replace(/ Twill Tape$/, " Tape");
                    const size = Math.max(0.5, Math.min(2.2, Math.min(p.w, p.h) * 0.45, ((along ? p.h : p.w) * 1.7) / label.length));
                    return (
                      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize={size} fill="#231f20"
                        transform={along ? `rotate(-90 ${cx} ${cy})` : undefined}>{label}</text>
                    );
                  })()}
                </g>
              ))}
            </svg>
          </div>
        )}
      <span className="text-xs text-muted">Each panel&apos;s width × height (no cutting margin), turned 90° when it fits better, {PAPER_GAP_IN}&quot; between panels and from every edge.</span>
    </div>
  );
}
