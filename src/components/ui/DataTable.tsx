"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { useOffline } from "@/lib/offline/connectivity";
import { MoreNote, useEndReached, useScrollMore } from "./ScrollMore";
import { PanelResizer } from "./PanelResizer";

export type Column<R> = {
  key: string; header: string; cell: (row: R) => ReactNode; className?: string; code?: boolean;
  /** Its text turns red on the rows `redRow` picks (owner 2026-11-16: Rush orders). */
  red?: boolean;
  /** Stays on the left while the table scrolls sideways (owner 2026-11-17: Shipment ID). */
  sticky?: boolean;
};

/**
 * Prototype `.split` + `table.grid` + `.dpanel`: AppSheet-style table (no images, green mono codes)
 * with the detail panel on the right of the selected row.
 */

export function DataTable<R>({
  rows, columns, rowKey, selected, onSelect, panel, minWidth = 1080, more, empty, large = false, fit = false, redRow, wide = false, even = false, groupOf, grid = false,
}: {
  /** Lines round every cell, like Excel (owner 2026-12-09: the Price list sheet). */
  grid?: boolean;
  /**
   * A heading row across the table where this changes from the row before (owner 2026-12-09: Price list "Single Piece" /
   * "Kit"); centred, white on mid grey under a light grey column header (owner 2026-12-09: grey; black was too dark), so it never looks like a hovered row, so it never looks like a hovered row (grey).
   */
  groupOf?: (row: R) => string;
  /**
   * Every row the same height: a one-line row's (owner 2026-11-21), with less padding so a two-line cell ("1 of 3",
   * a status and who) still fits; those cells use tight lines.
   */
  even?: boolean;
  /** Rows whose `red` columns show in red (Rush orders). */
  redRow?: (row: R) => boolean;
  /**
   * As tall as its rows, not down to the bottom of the screen (owner 2026-11-13: a stage's All tab, so its shortfalls
   * show right under the orders).
   */
  fit?: boolean;
  /** Bigger text and taller rows (owner 2026-11-12: the Shortfalls list). */
  large?: boolean;
  rows: R[];
  columns: Column<R>[];
  rowKey: (row: R) => string;
  selected: string | null;
  onSelect: (key: string | null) => void;
  panel?: ReactNode;
  /** With no rows: this message in the table, under its headings (owner 2026-10-29: headings stay). */
  empty?: ReactNode;
  /** Table scrolls sideways below this width (prototype work lists: 1080 px; short lists use less). */
  minWidth?: number;
  /**
   * Server paging: `rows` are the pages loaded so far out of `total`; `onEnd` loads the next one when the list is
   * scrolled to its end. Without it, every row is here and they are drawn 100 at a time.
   */
  more?: { total: number; onEnd: () => void };
  /** A wider side panel (owner 2026-11-17: the Shipment form). */
  wide?: boolean;
}) {
  const has = selected !== null && panel;
  const box = useRef<HTMLDivElement>(null);
  // The open row is always drawn (‹ › in the panel can step past the drawn rows).
  const at = selected === null ? -1 : rows.findIndex((r) => rowKey(r) === selected);
  // Fitted, the box does not scroll (the page or the stack around it does): the end is watched on the screen, else it
  // would always count as seen and every page would load at once (owner 2026-11-18).
  const root = fit ? undefined : box;
  const local = useScrollMore<HTMLDivElement>(more ? 0 : rows.length, { root, keep: more ? 0 : at + 1 });
  // Spec 019: with no internet nothing more can load, so it is not asked for (owner 2026-12-02: "loading 50-172" spun).
  const offline = useOffline();
  const server = useEndReached<HTMLDivElement>(more && rows.length < more.total && !offline ? more.onEnd : undefined, rows.length, root);
  const count = more ? rows.length : local.count;
  const total = more ? Math.max(more.total, rows.length) : rows.length;
  const endRef = more ? server.endRef : local.endRef;
  return (
    // With a row open on a wide screen, the box runs into the page's right padding so the panel reaches the screen edge.
    // The list fills the rest of the screen even when short or empty, and sits on the page itself: no box of its own
    // (owner 2026-10-29). Its height comes from CSS (globals.css `data-fill`, owner 2026-11-18), right from the first
    // paint: nothing is measured, so the side scroll bar sits at the bottom of the screen and never jumps.
    <div data-fill-grid={fit ? undefined : ""} className={`grid ${has
      ? `grid-cols-1 min-[1001px]:-mr-[var(--page-x)] ${wide ? "min-[1001px]:grid-cols-[minmax(0,1fr)_var(--panel-wide-w,max(560px,56vw))]" : "min-[1001px]:grid-cols-[minmax(0,1fr)_var(--panel-w,max(360px,40vw))]"}`
      : "grid-cols-1"}`}>
      {/* Fitted, it does not scroll on its own: the page around it has the one side scroll bar (owner 2026-11-13). */}
      <div ref={box} data-fill={fit ? undefined : ""} className={fit ? "" : "overflow-auto"}>
        <table className={`w-full border-collapse ${large ? "text-[15px]" : "text-[13px]"}`} style={{ minWidth }}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`sticky top-0 ${c.sticky ? "left-0 z-[2] shadow-[1px_0_0_var(--line)]" : "z-[1]"} ${grid ? "border !border-[#8a8f94] !bg-[#e8e8e8] !px-3 !text-[14px] !text-black phone:!px-1.5 phone:!py-2 phone:!text-[9.5px] phone:!tracking-[.02em]" : "border-b"} border-line bg-bg px-4 py-[11px] text-left text-xs font-bold whitespace-nowrap uppercase tracking-[.06em] text-ink`}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && empty && (
              <tr><td colSpan={columns.length} className={`${fit ? "h-[88px]" : "h-[max(300px,calc(100dvh-310px))]"} px-3 text-center align-middle text-sm text-muted`}>{empty}</td></tr>
            )}
            {rows.slice(0, count).map((r, i, shown) => {
              const k = rowKey(r);
              const on = k === selected;
              const g = groupOf?.(r);
              const heading = g !== undefined && (i === 0 || groupOf!(shown[i - 1]) !== g);
              return (
                <Fragment key={k}>
                {heading && (
                  <tr><td colSpan={columns.length} className={`${grid ? "border" : "border-b"} border-[#5f6368] bg-[#5f6368] text-center text-white px-4 py-2 font-display text-sm font-bold uppercase tracking-[.08em] phone:py-1.5 phone:text-[11.5px]`}>{g}</td></tr>
                )}
                <tr tabIndex={0} onClick={() => onSelect(k)} onKeyDown={(e) => e.key === "Enter" && onSelect(k)}
                  className={`group cursor-pointer ${on ? "[&>td]:bg-accent-soft" : "hover:[&>td]:bg-sunken"}`}>
                  {columns.map((c) => (
                    <td key={c.key} className={`${grid ? "border !border-[#8a8f94] !px-3 phone:!px-1.5" : "border-b"} border-line px-4 ${large ? "py-5" : even ? "h-[42px] py-1" : "py-2.5"} whitespace-nowrap align-middle ${c.code ? `font-mono ${large ? "text-[14.5px]" : "text-[13px]"} font-semibold text-ok` : ""} ${c.className ?? ""} ${c.red && redRow?.(r) ? "!text-bad" : ""} ${c.sticky ? "sticky left-0 z-[1] bg-bg shadow-[1px_0_0_var(--line)]" : ""}`}>
                      {c.cell(r)}
                    </td>
                  ))}
                </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {count < total && (
          <div ref={endRef} className="px-3 py-2.5 text-center text-xs text-muted">
            {more && offline
              ? <>No internet connection · {count} of {total} shown. The rest loads when the internet is back.</>
              : <MoreNote count={count} total={total} />}
          </div>
        )}
      </div>
      {has && panel}
    </div>
  );
}

const iconBtn = "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-lg text-muted hover:bg-sunken hover:text-ink disabled:cursor-default disabled:opacity-35";

/** Prototype `.dpanel`: header with ‹ › ⤢ ✕; Esc closes. */
export function DetailPanel({
  title, titleExtra, children, onPrev, onNext, onClose, full, onToggleFull, browse = true, wide = false, narrow = false,
}: {
  /** 340px, no resize, over the page (owner 2026-11-24: a filters panel; the list keeps its width). */
  narrow?: boolean;
  /** Wider (owner 2026-11-17: the Shipment form). */
  wide?: boolean;
  title: string;
  /** Next to the title (e.g. a one-click step), on the same line; a long title is cut with "…". */
  titleExtra?: ReactNode;
  children: ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
  full: boolean;
  /** Without it there is no Expand button (owner 2026-11-25: a filters panel has nothing to expand). */
  onToggleFull?: () => void;
  /** false: no ‹ › (owner 2026-11-25: a filters panel is not a row of the list). */
  browse?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  // Phones and tablets: the panel covers the screen, so the page under it does not scroll with it.
  useEffect(() => {
    if (full || !window.matchMedia("(max-width: 1000px)").matches) return;
    const html = document.documentElement, was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = was; };
  }, [full]);

  return (
    // Wide screens: the panel is a drawer on the right, 32% of the screen (at least 380px), from just under the top bar to
    // the bottom of the screen (the
    // list keeps that width free); its head stays put and only the inside scrolls (owner 2026-10-29).
    // Phones and tablets (up to 1000px): it opens over the whole screen from the top, not under the list where a long
    // list hid it (owner 2026-11-26, every list).
    <aside className={`flex min-w-0 flex-col bg-surface ${full ? "rounded-lg border border-line" : `panel-in fixed inset-0 z-[45]
      min-[1001px]:top-12 min-[1001px]:left-auto min-[1001px]:z-20 ${narrow ? "min-[1001px]:w-[340px]" : wide ? "min-[1001px]:w-[var(--panel-wide-w,max(560px,56vw))]" : "min-[1001px]:w-[var(--panel-w,max(360px,40vw))]"}
      min-[1001px]:border-l min-[1001px]:border-line min-[1001px]:shadow-[-4px_0_14px_rgba(0,0,0,0.06)]`}`}>
      {/* <||> on the left edge: drag to resize (owner 2026-11-17, whole app). */}
      {!full && !narrow && <PanelResizer cssVar={wide ? "--panel-wide-w" : "--panel-w"} />}
      <div className="flex shrink-0 items-center gap-0.5 border-b border-line py-3 pr-2.5 pl-4">
        {titleExtra ? (
          // One line (owner 2026-11-03): a long team name is cut with "…" (full name on hover). The button sits fixed on
          // the right, before ‹ ›, so it does not move with the name's length (owner 2026-11-19).
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <b className="min-w-0 flex-1 truncate text-[17px]" title={title}>{title}</b>
            <span className="mr-1.5 flex shrink-0 items-center gap-2">{titleExtra}</span>
          </div>
        ) : <b className="min-w-0 flex-1 truncate text-[17px]">{title}</b>}
        {browse && <>
          <button className={iconBtn} title="Previous" aria-label="Previous" disabled={!onPrev} onClick={onPrev}>‹</button>
          <button className={iconBtn} title="Next" aria-label="Next" disabled={!onNext} onClick={onNext}>›</button>
        </>}
        {onToggleFull && <button className={iconBtn} title={full ? "Collapse" : "Expand"} aria-label={full ? "Collapse" : "Expand"} onClick={onToggleFull}>{full ? "⤡" : "⤢"}</button>}
        <button className={iconBtn} title="Close" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      {/* Roomy inside (owner 2026-10-29): more space at the top and bottom and between the parts. */}
      {/* --sticky-top / --sticky-x: bars that stick inside (the article number bar) cover the top padding and the full width. */}
      <div className={`relative flex min-h-0 flex-1 flex-col gap-8 overflow-auto overscroll-contain text-[15px] ${full ? "px-8 py-8 [--sticky-top:-2rem] [--sticky-x:2rem]" : "px-7 pt-7 pb-10 [--sticky-top:-1.75rem] [--sticky-x:1.75rem]"}`}>{children}</div>
    </aside>
  );
}
