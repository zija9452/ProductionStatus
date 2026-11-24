"use client";

import { ampm } from "@/lib/domain/time";
import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from "react";
import type { Result } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { FilterChips, SearchChips, SearchRow, SearchToggle, Toolbar, TopSearch } from "@/components/ui/ListControls";
import { useToast } from "@/components/ui/Toast";
import { PanelSlot } from "@/components/ui/panel-slot";

/**
 * "S.No" column: the row's place in the list as shown, sorted by Order (owner 2026-10-27); after a search it counts the
 * results 1, 2, 3… (owner 2026-10-29, AdminList renumbers it).
 */
export const serialColumn = <R,>(rows: R[]): Column<R> => ({ key: "sno", header: "S.No", cell: (r) => rows.indexOf(r) + 1, className: "w-14" });

/** Inside an AdminList: tells it a save went through, so it shows a loader until the refreshed rows arrive. */
const ListCtx = createContext<{ rows: unknown[]; reloading: (before: unknown[]) => void } | null>(null);

/** For a save done outside `useRun` (the delete pop-up): call with the rows from before it, to show the list loader. */
export function useListReload() {
  const list = useContext(ListCtx);
  return { rows: list?.rows, reloading: (before?: unknown[]) => { if (before) list?.reloading(before); } };
}

/**
 * Runs a server action: shows its error, or a toast (the action itself refreshes the page data). The form is done as
 * soon as it saved; inside an AdminList the list then shows a loader until the new rows arrive (owner 2026-10-29).
 */
export function useRun() {
  const toast = useToast();
  const list = useContext(ListCtx);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function run<T>(fn: () => Promise<Result<T>>, okMessage?: string, after?: (data?: T) => void) {
    const before = list?.rows;
    start(async () => {
      setError("");
      // A failed call (server error, lost connection) shows as an error, never as nothing happening (owner 2026-10-29).
      const r = await fn().catch((e: unknown): Result<T> => ({ ok: false, error: e instanceof Error && e.message ? e.message : "Could not save. Check the internet and try again." }));
      if (!r.ok) return setError(r.error);
      if (okMessage) toast(okMessage);
      if (before) list?.reloading(before);
      after?.(r.data);
    });
  }
  return { run, error, pending, setError };
}

type Filter<R> = { key: string; label: string; test: (row: R) => boolean };

/**
 * Administration list in the staff style: filter chips + search + "New" button, table, and the right
 * detail panel with ‹ › ⤢ ✕. `panel(row)` renders the edit form; `panel(null)` the create form.
 */
export function AdminList<R>({
  rows, columns, rowKey, title, searchText, filters, filterLabel, nameLabel = "Name", newLabel, searchLabel, chipsAbove = true, panel, empty, onOpen, wide = false, headSlot = false,
}: {
  /** A place in the panel's head bar (before ‹ ›) the form fills with its Cancel / Save (PanelSlot), owner 2026-11-24. */
  headSlot?: boolean;
  /** A wider side panel; a function of the open row (null = new) when only some are (owner 2026-11-17: the Shipment form). */
  wide?: boolean | ((r: R | null) => boolean);
  /**
   * The filter chips on their own line on top, the "+ New" button and the search under them (owner 2026-11-17: every
   * list; it was "+ New" first, before the chips, since 2026-10-27). false keeps that old one-line layout.
   */
  chipsAbove?: boolean;
  rows: R[];
  /** The table's columns; a function when a filter chip has its own (owner 2026-11-17: Printing's "Sizes & GSM"). */
  columns: Column<R>[] | ((filter: string) => Column<R>[]);
  rowKey: (r: R) => string;
  /** The panel's title; `filter` is the chip open (a new row's title can name its list). */
  title: (r: R | null, filter: string) => string;
  searchText: (r: R) => string;
  filters?: Filter<R>[];
  /**
   * For a list that grows (articles, styles): instead of chips and the search box, a "Search" button whose form has
   * this filter as a dropdown and a `nameLabel` field (owner 2026-10-29).
   */
  filterLabel?: string;
  nameLabel?: string;
  /** The "+ New" button's words; a function of the chip open when it differs per chip. */
  newLabel?: string | ((filter: string) => string);
  /** The search box words (owner 2026-11-19); else "Search <what the add button adds>". */
  searchLabel?: string;
  /** `filter`: the filter chosen now (e.g. a new article starts in the category being viewed). */
  panel?: (r: R | null, close: () => void, filter: string) => ReactNode;
  empty: string;
  /** Open a row on its own page instead of the side panel. */
  onOpen?: (r: R) => void;
}) {
  // After a save: the rows it was made on; the loader shows while they are still the ones shown (at most 10 s).
  const [waitFrom, setWaitFrom] = useState<unknown[] | null>(null);
  const loading = !!waitFrom && waitFrom === (rows as unknown[]);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setWaitFrom(null), 10000);
    return () => clearTimeout(t);
  }, [loading]);
  const [flt, setFlt] = useState(filters?.[0]?.key ?? "all");
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);

  const f = filters?.find((x) => x.key === flt);
  const cols = typeof columns === "function" ? columns(flt) : columns;
  const newText = typeof newLabel === "function" ? newLabel(flt) : newLabel;
  const chips = filters && !filterLabel && (
    <FilterChips value={flt} onChange={setFlt}
      options={filters.map((x) => ({ key: x.key, label: x.label }))} />
  );
  const shown = rows.filter((r) => (!f || f.test(r)) && searchText(r).toLowerCase().includes(q.trim().toLowerCase()));
  const i = shown.findIndex((r) => rowKey(r) === sel);
  const current = sel === "new" ? null : shown[i] ?? null;
  const close = () => { setSel(null); setFull(false); };
  const go = (n: number) => (shown[n] ? () => setSel(rowKey(shown[n])) : undefined);

  const select = (k: string | null) => {
    const r = onOpen && k ? shown.find((x) => rowKey(x) === k) : undefined;
    if (r && onOpen) return onOpen(r);
    setSel(k);
  };

  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const isWide = typeof wide === "function" ? wide(current) : wide;
  const detail = panel && sel !== null && (sel === "new" || current) ? (
    <DetailPanel wide={isWide} title={title(current, flt)} titleExtra={headSlot ? <span ref={setSlot} className="flex items-center gap-2" /> : undefined} full={full} onToggleFull={() => setFull(!full)} onClose={close}
      onPrev={sel === "new" ? undefined : go(i - 1)} onNext={sel === "new" ? undefined : go(i + 1)}>
      <div key={sel} className="flex flex-col gap-4"><PanelSlot.Provider value={slot}>{panel(current, close, flt)}</PanelSlot.Provider></div>
    </DetailPanel>
  ) : null;

  return (
    <ListCtx.Provider value={{ rows: rows as unknown[], reloading: setWaitFrom }}>
      {chipsAbove && chips && <div className="mb-3">{chips}</div>}
      <Toolbar>
        {/* Under the chips (owner 2026-11-17); without chips on top, before them (the old layout). */}
        {newText && <Button variant="primary" className="shrink-0 whitespace-nowrap" onClick={() => setSel("new")}>+ {newText}</Button>}
        {/* Lists that grow (articles, styles): a Search button on the left opening a row below (owner 2026-10-29). */}
        {filters && filterLabel && (
          <SearchToggle open={searching}
            onToggle={() => { if (searching) { setFlt(filters[0].key); setQ(""); } setSearching(!searching); }}
            applied={(flt !== filters[0].key ? 1 : 0) + (q.trim() ? 1 : 0)} />
        )}
        {filters && filterLabel && <span aria-hidden className="flex-1" />}
        {!chipsAbove && chips}
        {!(filters && filterLabel) && (
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {/* Up in the top bar's centre (owner 2026-11-19); "Search courier", "Search style" … from the add button. */}
            <div className="ml-auto flex min-w-0 flex-[0_1_340px] justify-end">
              <TopSearch value={q} onChange={setQ} placeholder={searchLabel ?? (newText ? `Search ${newText.toLowerCase().replace(/^new /, "")}` : "Search")} />
            </div>
          </div>
        )}
      </Toolbar>
      {filters && filterLabel && searching && (
        <SearchRow pickLabel={filterLabel} nameLabel={nameLabel} pick={flt} name={q} onPick={setFlt} onName={setQ}
          options={filters.map((x) => ({ key: x.key, label: x.label }))} />
      )}
      {filters && filterLabel && !searching && (
        <SearchChips items={[
          ...(flt !== filters[0].key ? [{ label: `${filterLabel}: ${f?.label ?? ""}`, onClear: () => setFlt(filters[0].key) }] : []),
          ...(q.trim() ? [{ label: `${nameLabel}: "${q.trim()}"`, onClear: () => setQ("") }] : []),
        ]} />
      )}
      {/* A save shows only on its button; the list updates in place when the refreshed rows arrive (owner 2026-11-13). */}
      <div className="relative" aria-busy={loading}>
        {full && detail ? detail : (
          <DataTable rows={shown} columns={cols.map((c) => (c.key === "sno" ? { ...c, cell: (r: R) => shown.indexOf(r) + 1 } : c))} rowKey={rowKey} selected={sel} onSelect={select} panel={detail} wide={isWide} minWidth={Math.max(480, cols.length * 130)}
            empty={rows.length && (q.trim() || (f && f.key !== filters?.[0]?.key)) ? "No match. Change the search." : empty} />
        )}
      </div>
    </ListCtx.Provider>
  );
}

/** Prototype `.sec` block inside the detail panel. */
export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <h4 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-muted">{title}</h4>
    {children}
  </div>
);

/** Small history list (admin log) shown at the bottom of a detail panel. */
export function History({ items }: { items: { id: string; action: string; at: Date | string; actor: string | null }[] }) {
  if (items.length === 0) return <p className="m-0 text-xs text-muted">No changes yet.</p>;
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-xs">
      {items.map((h) => (
        <li key={h.id} className="flex justify-between gap-2 border-b border-line py-1">
          <span>{h.action}{h.actor ? ` · ${h.actor}` : ""}</span>
          <span className="font-mono text-muted">{ampm(new Date(h.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }))}</span>
        </li>
      ))}
    </ul>
  );
}
