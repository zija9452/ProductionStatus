"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { buttonClass } from "./Button";

/**
 * The page's search up in the top bar's centre (owner 2026-11-19); the placeholder names what it searches.
 * On a phone (or with no top bar) it stays where the page put it.
 */
export function TopSearch(props: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  // One search per top bar: the first list on the page takes it, any other keeps its search in place.
  useEffect(() => {
    const el = document.getElementById("topbar-center");
    if (!el || el.dataset.taken) return;
    el.dataset.taken = "1";
    // The portal's place exists only after mount (it is in the top bar, outside this component): set once, on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSlot(el);
    return () => { delete el.dataset.taken; setSlot(null); };
  }, []);
  return (
    <>
      {slot && createPortal(<SearchBox {...props} />, slot)}
      {/* data-moved: the search is up in the top bar on wide screens, so a row holding only it can hide (AdminList). */}
      <div data-moved={slot ? "" : undefined} className={slot ? "hidden w-full phone:block" : "w-full max-w-[420px]"}><SearchBox {...props} /></div>
    </>
  );
}

/** Prototype `.fbar`: pill chips with mono counts, the active chip is dark. */
export function FilterChips<T extends string>({
  options, value, onChange,
}: {
  /** `alert`: a count above 0 shows red (owner 2026-11-18: Shortfall), so it is seen at a glance. */
  /** `icon`: before the label, in the text colour (owner 2026-11-20: Confirmations' icon black, not a red emoji). */
  options: { key: T; label: string; count?: number; alert?: boolean; icon?: React.ReactNode }[]; value: T; onChange: (key: T) => void;
}) {
  return (
    // Tabs and chips keep their rounding (owner 2026-11-06); the rest of the app is square.
    // Room above and between the chips for the badges that stick out of their top-right corner.
    <div className="keep-round flex flex-wrap gap-x-3.5 gap-y-3 pt-2.5 pr-2.5">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            aria-label={o.count ? `${o.label} (${o.count})` : undefined}
            onClick={() => onChange(o.key)}
            className={`relative inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-[13px] font-medium ${
              // The selected chip in the brand orange (owner 2026-11-18).
              on ? "border-brand bg-brand font-semibold text-brand-ink" : "border-line bg-surface text-ink hover:border-muted"
            }`}
          >
            {o.icon && <span aria-hidden className="mr-1.5 inline-flex">{o.icon}</span>}
            {o.label}
            {/* The count (owner 2026-11-18): none at 0; otherwise a round badge on the top-right corner, half out of
                the chip, dark (red for an alert such as Shortfall). */}
            {!!o.count && (
              <span aria-hidden className={`absolute top-0 right-0 inline-flex h-5 min-w-5 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-bold tabular-nums ring-2 ring-bg ${
                o.alert ? "bg-bad text-white" : "bg-ink text-bg"}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Prototype `.search`: rounded search input with a magnifier icon. */
export function SearchBox({ value, onChange, placeholder = "Search order #, customer, designer" }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <label className="relative block w-full min-w-[160px] text-muted">
      <svg className="absolute top-1/2 left-[11px] -translate-y-1/2" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
      </svg>
      <input
        type="search"
        aria-label="Search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[2px] border border-line bg-surface py-2 pr-2.5 pl-[34px] text-sm text-ink"
      />
    </label>
  );
}

/** Prototype `.toolbar`. */
export const Toolbar = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex flex-wrap items-center justify-between gap-2.5 ${className}`}>{children}</div>
);

/**
 * "Search" button (owner 2026-10-29): opens the search row under the toolbar; while open it reads "Cancel" (closes the
 * row and clears the search). Dark border while filtering.
 */
export function SearchToggle({ open, applied, onToggle }: { open: boolean; applied: number; onToggle: () => void }) {
  return (
    <button type="button" aria-expanded={open} onClick={onToggle}
      // Same shape as "+ Article" (owner 2026-10-29); outlined dark while open or filtering.
      className={buttonClass("default", false, `shrink-0 whitespace-nowrap gap-2 ${open || applied ? "!border-ink" : ""}`)}>
      {open
        ? <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        : <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>}
      {open ? "Cancel" : "Search"}
    </button>
  );
}

/**
 * The search row under the toolbar: a dropdown (category, article…) and a name field side by side; the list filters as
 * you choose and type (owner 2026-10-29).
 */
export function SearchRow({ pickLabel, nameLabel, options, pick, name, onPick, onName }: {
  pickLabel: string; nameLabel: string; options: { key: string; label: string }[];
  pick: string; name: string; onPick: (key: string) => void; onName: (v: string) => void;
}) {
  return (
    // Just the two fields, no box around them (owner 2026-10-29).
    <div className="grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
      <label className="flex min-w-0 flex-col gap-1.5">
        <span className="text-xs font-bold uppercase tracking-[.06em] text-muted">{pickLabel}</span>
        <select value={pick} onChange={(e) => onPick(e.target.value)}
          className="w-full rounded-[2px] border border-line bg-surface px-2.5 py-2 text-sm text-ink">
          {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1.5">
        <span className="text-xs font-bold uppercase tracking-[.06em] text-muted">{nameLabel}</span>
        <input autoFocus type="search" value={name} onChange={(e) => onName(e.target.value)} placeholder={`Type ${nameLabel.toLowerCase()}…`}
          className="w-full rounded-[2px] border border-line bg-surface px-2.5 py-2 text-sm text-ink" />
      </label>
    </div>
  );
}

/** The applied search criteria as chips under the toolbar, each with ✕ to remove it. */
export function SearchChips({ items }: { items: { label: string; onClear: () => void }[] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {items.map((c) => (
        <span key={c.label} className="inline-flex items-center gap-1 rounded-full border border-line bg-accent-soft py-1 pr-1 pl-3 text-[13px] font-medium text-ink">
          {c.label}
          <button type="button" aria-label={`Remove ${c.label}`} onClick={c.onClear}
            className="grid size-5 cursor-pointer place-items-center rounded-full text-xs text-muted hover:bg-sunken hover:text-ink">✕</button>
        </span>
      ))}
      {items.length > 1 && (
        <button type="button" onClick={() => items.forEach((c) => c.onClear())} className="cursor-pointer px-1.5 text-[13px] font-semibold text-accent">Clear all</button>
      )}
    </div>
  );
}
