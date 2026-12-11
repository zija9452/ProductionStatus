"use client";

import { ampm } from "@/lib/domain/time";
import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from "react";
import type { Result } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { FilterChips, SearchChips, SearchRow, SearchToggle, Toolbar, TopSearch } from "@/components/ui/ListControls";
import { useToast } from "@/components/ui/Toast";
import { PanelSlot } from "@/components/ui/panel-slot";
import { friendlyError } from "@/lib/domain/errors";
import { matchesWords } from "@/lib/domain/search";
import { SelectOrCreate } from "./CatalogForms";

/**
 * "S.No" column: the row's place in the list as shown, sorted by Order (owner 2026-10-27); after a search it counts the
 * results 1, 2, 3… (owner 2026-10-29, AdminList renumbers it).
 */
export const serialColumn = <R,>(rows: R[]): Column<R> => ({ key: "sno", header: "S.No", cell: (r) => rows.indexOf(r) + 1, className: "w-14" });

/** Inside an AdminList: tells it a save went through, so it shows a loader until the refreshed rows arrive. */
const ListCtx = createContext<{ rows: unknown[]; reloading: (before: unknown[]) => void; close: () => void } | null>(null);

/** For a save done outside `useRun` (the delete pop-up): call with the rows from before it, to show the list loader. */
export function useListReload() {
  const list = useContext(ListCtx);
  return { rows: list?.rows, reloading: (before?: unknown[]) => { if (before) list?.reloading(before); }, close: list?.close };
}

/**
 * Runs a server action: shows its error, or a toast (the action itself refreshes the page data). The form is done as
 * soon as it saved; inside an AdminList the list then shows a loader until the new rows arrive (owner 2026-10-29).
 */
/**
 * A document (owner 2026-12-09, Price list): full width, its title over the table, no border round the whole list (owner 2026-12-09: removed again, the title bar has its own)
 * (owner: border back, same padding as before, dark grey like the table).
 */
const PAPER = "flex flex-col";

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
      const r = await fn().catch((e: unknown): Result<T> => ({ ok: false, error: friendlyError(e) }));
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
  rows, columns, rowKey, title, searchText, filters: filtersOf, outerFilter, filterLabel, nameLabel = "Name", newLabel, searchLabel, chipsAbove = true, panel, empty, onOpen, wide = false, headSlot = false, endActions, groupOf, sheet = false, sheetHead, sheetFoot,
}: {
  /** With `sheet`: the paper's own heading (title, customer, date) above the table. */
  sheetHead?: ReactNode;
  /** Under the table in a sheet (the Price list's rush charge). */
  sheetFoot?: ReactNode;
  /**
   * A document (owner 2026-12-09, Price list): `sheetHead` over the table, Excel-style lines, no side scroll. A plain
   * list while a row is open, so the side panel fits.
   */
  sheet?: boolean;
  /** Heading rows in the table where this changes (DataTable `groupOf`). */
  groupOf?: (r: R) => string;
  /** At the right end of the button row, over the list's top right (owner 2026-12-09: Price list "View PDF"). */
  endActions?: ReactNode;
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
  /** A function of the `outerFilter` chosen when its options depend on it (a category's products). */
  filters?: Filter<R>[] | ((outer: string) => Filter<R>[]);
  /**
   * With `filterLabel`: a second picker before it (owner 2026-12-11: the Catalog's Category, then Product). Its first
   * entry is "all".
   */
  outerFilter?: { label: string; filters: Filter<R>[] };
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
  const [outer, setOuter] = useState(outerFilter?.filters[0]?.key ?? "all");
  const filters = typeof filtersOf === "function" ? filtersOf(outer) : filtersOf;
  const of = outerFilter?.filters.find((x) => x.key === outer);
  const outerOn = !!outerFilter && outer !== outerFilter.filters[0].key;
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
  const pickOuter = (k: string) => {
    setOuter(k);
    const next = typeof filtersOf === "function" ? filtersOf(k) : filtersOf;
    if (!next?.some((x) => x.key === flt)) setFlt(next?.[0]?.key ?? "all");
  };
  const shown = rows.filter((r) => (!of || of.test(r)) && (!f || f.test(r)) && matchesWords(q, searchText(r)));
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
    <ListCtx.Provider value={{ rows: rows as unknown[], reloading: setWaitFrom, close }}>
      {/* Owner 2026-12-09: less space above and below the chips (~10px each side; the page puts 16px between blocks). */}
      {chipsAbove && chips && <div className="-my-1.5">{chips}</div>}
      {/* Only the search in this row, and on wide screens it is up in the top bar: the empty row is hidden, so the
          table sits right under the chips (owner 2026-12-09: customer Fabrics had a big gap). Phones keep it. */}
      <Toolbar className={!newText && !endActions && !(filters && filterLabel) && (chipsAbove || !chips) ? "min-[821px]:has-[[data-moved]]:hidden" : ""}>
        {/* Under the chips (owner 2026-11-17); without chips on top, before them (the old layout). */}
        {newText && <Button variant="primary" className="shrink-0 whitespace-nowrap" onClick={() => setSel("new")}>+ {newText}</Button>}
        {/* Lists that grow (articles, styles): a Search button on the left opening a row below (owner 2026-10-29). */}
        {filters && filterLabel && (
          <SearchToggle open={searching}
            onToggle={() => { if (searching) { pickOuter(outerFilter?.filters[0]?.key ?? "all"); setFlt(filters[0].key); setQ(""); } setSearching(!searching); }}
            applied={(outerOn ? 1 : 0) + (flt !== filters[0].key ? 1 : 0) + (q.trim() ? 1 : 0)} />
        )}
        {filters && filterLabel && <span aria-hidden className="flex-1" />}
        {!chipsAbove && chips}
        {/* Chips on the button row (Price list): on phones the search takes its own line, else it is cut off (2026-12-09). */}
        {!(filters && filterLabel) && (
          <div className={`flex min-w-0 flex-1 items-center gap-2.5 ${chipsAbove ? "" : "phone:order-last phone:basis-full"}`}>
            {/* Up in the top bar's centre (owner 2026-11-19); "Search courier", "Search style" … from the add button. */}
            <div className="ml-auto flex min-w-0 flex-[0_1_340px] justify-end">
              <TopSearch value={q} onChange={setQ} placeholder={searchLabel ?? (newText ? `Search ${newText.toLowerCase().replace(/^new /, "")}` : "Search")} />
            </div>
          </div>
        )}
        {endActions && <div className="ml-auto shrink-0">{endActions}</div>}
      </Toolbar>
      {filters && filterLabel && searching && (
        <SearchRow count={outerFilter ? 2 : 1} nameLabel={nameLabel} name={q} onName={setQ} picks={<>
          {outerFilter && <SelectOrCreate label={outerFilter.label} value={outer} onChange={pickOuter} placeholder={outerFilter.filters[0].label}
            options={outerFilter.filters.map((x) => ({ id: x.key, name: x.label }))} />}
          <SelectOrCreate label={filterLabel} value={flt} onChange={setFlt} placeholder={filters[0].label}
            options={filters.map((x) => ({ id: x.key, name: x.label }))} />
        </>} />
      )}
      {filters && filterLabel && !searching && (
        <SearchChips items={[
          ...(outerFilter && outerOn ? [{ label: `${outerFilter.label}: ${of?.label ?? ""}`, onClear: () => pickOuter(outerFilter.filters[0].key) }] : []),
          ...(flt !== filters[0].key ? [{ label: `${filterLabel}: ${f?.label ?? ""}`, onClear: () => setFlt(filters[0].key) }] : []),
          ...(q.trim() ? [{ label: `${nameLabel}: "${q.trim()}"`, onClear: () => setQ("") }] : []),
        ]} />
      )}
      {/* A save shows only on its button; the list updates in place when the refreshed rows arrive (owner 2026-11-13). */}
      {/* A sheet: the table on a white A4-like page (owner 2026-12-09) on a computer; it fits, no side scrolling. */}
      <div className={sheet && sel === null ? PAPER : ""}>
      {sheet && sheetHead}
      {/* A sheet on a phone: if still wider than the screen, it scrolls in its own box, not the page. */}
      <div className={`relative ${sheet ? "overflow-x-auto" : ""}`} aria-busy={loading}>
        {full && detail ? detail : (
          <DataTable rows={shown} columns={cols.map((c) => (c.key === "sno" ? { ...c, cell: (r: R) => shown.indexOf(r) + 1 } : c))} rowKey={rowKey} groupOf={groupOf} selected={sel} onSelect={select} panel={detail} wide={isWide} minWidth={sheet ? 0 : Math.max(480, cols.length * 130)} fit={sheet} grid={sheet}
            empty={rows.length && (q.trim() || outerOn || (f && f.key !== filters?.[0]?.key)) ? "No match. Change the search." : empty} />
        )}
      </div>
      {sheet && sel === null && sheetFoot}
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
          <span className="font-mono text-muted">{ampm(new Date(h.at).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }))}</span>
        </li>
      ))}
    </ul>
  );
}
