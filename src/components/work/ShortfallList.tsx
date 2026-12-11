"use client";

import { F } from "@/components/ui/Detail";
import { ShareFiles } from "./ShareUpload";
import { ampm } from "@/lib/domain/time";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOfflineSession } from "@/components/offline/OfflineSession";
import { useOffline } from "@/lib/offline/connectivity";
import { loadDetail, sfKey, warmDetails } from "@/lib/offline/details";
import { sfVer } from "@/lib/offline/versions";
import { sentOnCodes, useOutbox } from "@/lib/offline/hooks";
import { moreShortfalls, shortfallDetail, type ShortfallDetail } from "@/app/(staff)/app/shortfall-actions";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { SfTop } from "./SfTop";
import { MockupPicture } from "./ApprovedMockup";
import { ShortfallCreate } from "./ShortfallCreate";
import { EmptyState } from "@/components/ui/Layout";
import { FilterChips, TopSearch, Toolbar } from "@/components/ui/ListControls";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { STAGE_NAME, type Stage } from "@/lib/domain/roles";
import { holderName, isCfEntry, splitPieceLabel } from "@/lib/domain/shortfall";
import type { SfPage, SfRow } from "@/lib/requests/shortfalls";
import { matchesSearch } from "@/lib/domain/search";

const when = (d: Date | string) => ampm(new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }));

const STATUS: Record<SfRow["status"], [string, PillTone]> = {
  open: ["Open", "bad"], merged: ["Merged", "ok"], cancelled: ["Cancelled", "prog"], moved: ["Moved", "prog"],
};

/** "Now at": the holder while open, else how it closed. */
const nowAt = (s: SfRow) => (s.status === "open" ? holderName(s.at, s.designer) : STATUS[s.status][0]);

/** "Moved to OR-1001-1-S2"; the code opens that shortfall when this list has it. */
function MovedTo({ s, onOpen }: { s: SfRow; onOpen?: (code: string) => void }) {
  if (!s.movedTo) return <>{nowAt(s)}</>;
  return <>Moved to {onOpen
    ? <button type="button" className="cursor-pointer font-mono font-semibold text-accent hover:underline"
        onClick={(e) => { e.stopPropagation(); onOpen(s.movedTo!); }}>{s.movedTo}</button>
    : <span className="font-mono font-semibold">{s.movedTo}</span>}</>;
}
const piecesText = (s: SfRow) => s.pieces.map((p) => p.label + (p.qty > 1 ? ` ×${p.qty}` : "")).join(", ");
// A confirmation entry (-C1, spec 016) has no mistake: it says so.
const mistakeBy = (s: SfRow) => (s.mistakeDept || "Confirmation (no mistake)") + (s.mistakeName ? ` · ${s.mistakeName}` : "");

// A confirmation entry is never called a shortfall (owner 2026-11-19); its code in amber, as its tag elsewhere.
const codeLabel = (code: string) => (isCfEntry(code) ? "Confirmation #" : "Shortfall #");
const codeTone = (code: string) => (isCfEntry(code) ? "text-warn" : "text-bad");

const columns = (open: (s: SfRow) => ((code: string) => void) | undefined, entries: boolean): Column<SfRow>[] => [
  { key: "code", header: entries ? "Confirmation #" : "Shortfall #", cell: (s) => <span className={codeTone(s.code)}>{s.code}</span>, code: true },
  { key: "order", header: "Order #", cell: (s) => <span className="font-mono">{s.orderCode}</span> },
  { key: "customer", header: "Customer", cell: (s) => s.customer },
  { key: "cat", header: "Category", cell: (s) => s.article },
  { key: "size", header: "Size", cell: (s) => s.size },
  { key: "part", header: "Part", cell: (s) => s.part },
  { key: "pieces", header: "Pieces", cell: piecesText, className: "max-w-[220px] truncate" },
  { key: "qty", header: "Qty", cell: (s) => s.qty, className: "tabular-nums" },
  { key: "found", header: "Found at", cell: (s) => STAGE_NAME[s.foundAt as Stage] ?? holderName(s.foundAt as Stage) },
  { key: "mistake", header: "Mistake by", cell: mistakeBy },
  { key: "reason", header: "Reason", cell: (s) => s.reason || s.note || "–", className: "max-w-[240px] truncate" },
  { key: "now", header: "Now at", cell: (s) => <MovedTo s={s} onOpen={open(s)} /> },
  { key: "status", header: "Status", cell: (s) => { const [l, t] = STATUS[s.status]; return <Pill tone={t}>{l}</Pill>; } },
];


/** Prototype `sfws` side panel: fields, pieces to redo, the action box and the history. */
function Detail({ d, onOpen }: { d: ShortfallDetail; onOpen?: (code: string) => void }) {
  const { sf } = d;
  // The article's mockup (owner 2026-12-05: as on the order): production on top, the filing team under the details.
  const mockup = d.mockup && <MockupPicture pic={d.mockup} />;
  return (
    <>
      {d.mockupTop && mockup}
      {/* The designer's fixed files on the office server (owner 2026-11-18): first, as an order's print files are
          (owner 2026-11-18); Printing downloads them to redo, others see where they are. */}
      {d.fixFiles.length > 0 && (
        <section className="flex min-w-0 flex-col gap-2">
          <h4 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-muted">Fixed files</h4>
          <ShareFiles files={d.fixFiles} download={d.canDownload ? `${sf.code} - ${sf.customer}` : undefined} />
        </section>
      )}
      <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-6 text-[15px]">
        <F k={codeLabel(sf.code)}><span className={`font-mono font-semibold ${codeTone(sf.code)}`}>{sf.code}</span></F>
        <F k="Order"><span className="font-mono">{sf.orderCode}</span> · {sf.customer}</F>
        <F k="Category">{sf.article}</F>
        <F k="Size">{sf.size}</F>
        <F k="Part">{sf.part}</F>
        <F k="Quantity"><b>{sf.qty} pcs</b></F>
        <F k="Found at">{STAGE_NAME[sf.foundAt as Stage] ?? sf.foundAt}</F>
        <F k="Mistake by"><span className={`font-semibold ${sf.mistakeDept ? "text-bad" : "text-muted"}`}>{sf.mistakeDept || "Confirmation (no mistake)"}</span>{sf.mistakeName && ` · ${sf.mistakeName}`}</F>
        <F k="Now at">{sf.status === "merged" ? `Merged into ${sf.orderCode}` : <MovedTo s={sf} onOpen={onOpen} />}</F>
        {/* The order's print machine (the designer sets it with the fixed files). */}
        {sf.machine && <F k="Machine">{sf.machine}</F>}
        {sf.reason && <F k="Reason"><span className="whitespace-pre-wrap">{sf.reason}</span></F>}
        {/* Shortfalls from before reasons (owner 2026-11-18) kept a free note. */}
        {sf.note && <F k="Note"><span className="whitespace-pre-wrap">{sf.note}</span></F>}
      </dl>
      <section className="flex min-w-0 flex-col gap-2">
        {/* A confirmation entry's pieces were held for the answer, not made wrong (owner 2026-11-21): not "redo". */}
        <h4 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-muted">{isCfEntry(sf.code) ? "Pieces held for confirmation" : "Pieces to redo"}</h4>
        {/* A table like the order's sheet preview (owner 2026-11-13: one look), from each piece's label
            "#3 · M · RAZA · 23 · Front": the sheet's row, size, the piece, its parts. */}
        {sf.pieces.length ? (
          <div className="overflow-x-auto pb-2">
            <table className="w-full border-collapse text-xs">
              <thead><tr>
                {["#", "Size", "Piece", "Parts", "Qty"].map((h) => <th key={h} className="border-b border-line px-4 py-2 text-left font-bold whitespace-nowrap uppercase first:px-3 first:text-muted">{h}</th>)}
              </tr></thead>
              <tbody>{sf.pieces.map((p) => {
                const { row, size, piece, parts } = splitPieceLabel(p.label);
                return (
                  <tr key={p.label}>
                    <td className="border-b border-line px-3 py-2 text-muted tabular-nums">{row}</td>
                    <td className="border-b border-line px-4 py-2">{size}</td>
                    <td className="border-b border-line px-4 py-2 whitespace-pre">{piece}</td>
                    <td className="border-b border-line px-4 py-2">{parts}</td>
                    <td className="border-b border-line px-4 py-2 tabular-nums">{p.qty}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        ) : <span className="text-xs text-muted">None left</span>}
      </section>
      {!d.mockupTop && mockup}
      {/* Nothing for production (owner 2026-11-13): the server sends them no history. */}
      {/* Admin only, closed at first (owner 2026-11-17). */}
      {d.history.length > 0 && <details>
        <summary className="cursor-pointer text-[13px] font-semibold text-accent">History · {d.history.length} steps</summary>
        <table className="mt-2.5 w-full border-collapse text-sm">
          <thead><tr>{["When", "From → To", "Action", "Note"].map((h) => <th key={h} className="border-b border-line px-2 py-2.5 text-left text-xs font-bold uppercase">{h}</th>)}</tr></thead>
          <tbody>{d.history.map((h) => (
            <tr key={h.id}>
              <td className="border-b border-line px-2 py-2.5 font-mono">{when(h.at)}</td>
              <td className="border-b border-line px-2 py-2.5">{h.fromLabel} → {h.toLabel}</td>
              <td className="border-b border-line px-2 py-2.5">{h.action}</td>
              <td className="border-b border-line px-2 py-2.5 whitespace-pre-wrap">{h.note || <span className="text-muted">–</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </details>}
    </>
  );
}

/**
 * Prototype `sfws`: shortfall table with the side panel. Admin (`filters`) gets Open / Merged / All; the other lists
 * show only the open shortfalls where they are now. With `paging` the server sends 50 at a time (owner 2026-11-18,
 * like the orders): scrolling to the end loads the next 50, and search and the chips ask the server.
 */
export function ShortfallList({ rows, paging, page, empty, filters, fit = false, create = false }: { rows: SfRow[]; page: string; empty: string; filters?: boolean; fit?: boolean;
  /** The first page's totals: how many the list has (`total`) and how many are open (Admin's Open chip). */
  paging?: { total: number; open: number };
  /** Admin's "+ Create shortfall" (owner 2026-11-18). */
  create?: boolean }) {
  const [flt, setFlt] = useState<Flt>("open");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  /** undefined while loading; null when the shortfall is no longer in this list. */
  const [detail, setDetail] = useState<ShortfallDetail | null | undefined>(undefined);
  const [version, setVersion] = useState(0);

  // Spec 019: from the server (saved on this device too), or the saved copy with no internet.
  useEffect(() => {
    if (!sel) return;
    let live = true;
    loadDetail(sfKey(page, sel), () => shortfallDetail(page, sel)).then(({ data }) => live && setDetail(data)).catch(() => live && setDetail(null));
    return () => { live = false; };
  }, [page, sel, version]);
  const offline = useOffline();
  const session = useOfflineSession();
  const outbox = useOutbox(session?.userHash);
  // A card this device sent on leaves the list at once (as online); new shortfalls wait for their code.
  const sentOn = useMemo(() => sentOnCodes(outbox), [outbox]);
  const newOnes = outbox.filter((x) => x.kind === "report_shortfall" && x.state !== "done");
  // The stage's own shortfall cards are saved in the background, so they open with no internet.
  const cardCodes = page === "shortfalls" ? JSON.stringify(rows.map((x) => ({ code: x.code, ver: sfVer(x) }))) : "";
  useEffect(() => {
    if (!cardCodes || offline) return;
    let live = true;
    const list = (JSON.parse(cardCodes) as { code: string; ver: string }[]).map(({ code: c, ver }) => ({ key: sfKey(page, c), ver, what: "sf-detail" as const, code: c, page }));
    const t = setTimeout(() => void warmDetails(list, () => live), 2000);
    return () => { live = false; clearTimeout(t); };
  }, [cardCodes, offline, page]);

  // ---- Server paging: `data` is the list for the current search / chip (null = the first page the page sent).
  const [data, setData] = useState<SfPage | null>(null);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first: SfPage = { rows, total: paging?.total ?? rows.length, open: paging?.open ?? rows.filter((s) => s.status === "open").length };
  const view = data ?? first;
  const isFirst = (nq: string, nflt: Flt) => isFirstOf(nq, nflt, !!filters);
  async function fetchPage(nq: string, nflt: Flt, offset = 0) {
    if (!paging) return;
    const id = ++seq.current;
    if (!offset && isFirst(nq, nflt)) { setData(null); setLoading(false); return; }
    setLoading(true);
    const r = await moreShortfalls(page, { q: nq.trim() || undefined, status: filters ? nflt : undefined, offset }).catch(() => null);
    if (id !== seq.current) return; // a newer search or chip won
    setLoading(false);
    if (!r) return;
    setData((old) => {
      if (!offset) return r;
      const have = (old ?? first).rows;
      const seen = new Set(have.map((x) => x.code));
      return { ...r, rows: [...have, ...r.rows.filter((x) => !seen.has(x.code))] };
    });
  }
  const pickFlt = (k: Flt) => { setFlt(k); void fetchPage(q, k); };
  const search = (v: string) => {
    setQ(v);
    if (!paging) return;
    if (typing.current) clearTimeout(typing.current);
    typing.current = setTimeout(() => void fetchPage(v, flt), 300);
  };
  const loadMore = () => { if (!loading && view.rows.length < view.total) void fetchPage(q, flt, view.rows.length); };
  // Fresh page data (after a move) reloads the search / chip being shown, from its start; only when the rows changed.
  const latest = useRef({ q, flt });
  useEffect(() => { latest.current = { q, flt }; });
  const rowsKey = rows.map((s) => `${s.code}:${s.at}:${s.status}:${s.qty}:${s.fixed}`).join("|");
  useEffect(() => {
    if (!paging) return;
    let live = true;
    const { q: nq, flt: nflt } = latest.current;
    if (isFirstOf(nq, nflt, !!filters)) return;
    moreShortfalls(page, { q: nq.trim() || undefined, status: filters ? nflt : undefined })
      .then((r) => { if (live && r) setData(r); }).catch(() => {});
    return () => { live = false; };
  }, [rowsKey, paging, page, filters]);

  // A count only on Open (owner 2026-11-18): what still needs work.
  const chips = filters && <FilterChips value={flt} onChange={pickFlt} options={[
    { key: "open", label: "Open", count: view.open, alert: true },
    { key: "merged", label: "Merged" },
    { key: "all", label: "All" },
  ]} />;
  // The search sits up in the top bar's centre (owner 2026-11-19); on a phone it stays here.
  const searchBox = filters && <TopSearch value={q} onChange={search} placeholder="Search shortfall" />;
  // Admin: the chips on the left, "+ Create shortfall" on the right of the same row (owner 2026-11-21).
  const bar = create ? (
    <Toolbar>{chips || <span />}<span className="flex items-center gap-2.5">{searchBox}<ShortfallCreate /></span></Toolbar>
  ) : filters && <Toolbar>{chips}{searchBox}</Toolbar>;
  // Nothing at all (not a search or chip with no match): the list's own message.
  if (first.total === 0 && rows.length === 0 && isFirst(q, flt) && !data) return <>{bar}<EmptyState>{empty}</EmptyState></>;
  // Without server paging (a list given whole), search and the chip work here.
  // Spec 019: a card this device sent on is left out (as online).
  const shown = paging ? view.rows.filter((s) => !sentOn.has(s.code)) : rows.filter((s) => !sentOn.has(s.code) && (!filters || flt === "all" || s.status === flt)
    && matchesSearch(q, [s.code, s.orderCode], [s.customer, s.article], ["SF", "OR"]));
  const i = shown.findIndex((s) => s.code === sel);
  const go = (n: number) => (shown[n] ? () => { setDetail(undefined); setSel(shown[n].code); } : undefined);
  const close = () => { setSel(null); setFull(false); setDetail(undefined); };
  const current = shown[i];
  // Opens the child a moved shortfall went to (Admin's All shows both): not loaded yet, it is searched for first.
  const openCode = (code: string) => {
    if (!shown.some((s) => s.code === code)) {
      if (!filters) return;
      setFlt("all"); setQ(code);
      void fetchPage(code, "all");
    }
    setDetail(undefined); setSel(code);
  };
  // `openCode` reads its refs only when a row's link is clicked, never while rendering (the lint can't tell).
  // eslint-disable-next-line react-hooks/refs
  const canOpen = (s: SfRow | undefined) => (s?.movedTo && (filters || shown.some((x) => x.code === s.movedTo)) ? openCode : undefined);
  const panel = current ? (
    <DetailPanel title={`${current.code} · ${current.article} ${current.size} ${current.part}`} full={full} onToggleFull={() => setFull(!full)}
      titleExtra={detail?.sf.code === current.code ? <SfTop d={detail} onDone={() => setVersion((v) => v + 1)} /> : null}
      onClose={close} onPrev={go(i - 1)} onNext={go(i + 1)}>
      {detail?.sf.code === current.code
        ? <Detail d={detail} onOpen={canOpen(detail.sf)} />
        : <p className="m-0 text-xs text-muted">{detail === undefined ? "Loading…" : offline ? "No internet connection. This shortfall is not saved on this device yet." : "This shortfall has moved on. Refresh the list."}</p>}
    </DetailPanel>
  ) : null;

  // Spec 019 (FR-002a): shortfalls reported with no internet, until the server gives them their code.
  const pcs = (input: unknown) => {
    const x = (input ?? {}) as { rows?: unknown[]; plainQty?: number; pieces?: Record<string, number> };
    return x.rows?.length || x.plainQty || Object.values(x.pieces ?? {}).reduce((a, b) => a + b, 0);
  };
  const waitingNew = page === "shortfalls" && newOnes.length > 0 ? (
    <ul className="m-0 mb-2 flex list-none flex-col gap-1 p-0">
      {newOnes.map((x) => (
        <li key={x.id} className={`rounded-md border px-3 py-2 text-[13px] ${x.state === "attention" ? "border-accent bg-accent-soft" : "border-line bg-sunken"}`}>
          <b>New shortfall</b> · <span className="font-mono">{x.code}</span> · {pcs(x.input)} pcs · {x.state === "attention" ? x.message : "code after sync"}
        </li>
      ))}
    </ul>
  ) : null;

  return (
    <>
      {bar}
      {waitingNew}
      {full && panel ? panel : shown.length === 0
        ? <EmptyState>{loading ? "Loading…" : "Nothing here."}</EmptyState>
        // Same row height as the other work lists (owner 2026-11-21), no longer the big rows.
        : <DataTable even fit={fit} rows={shown} columns={columns(canOpen, rows.length > 0 && rows.every((s) => isCfEntry(s.code)))} rowKey={(s) => s.code} selected={sel} onSelect={(k) => { setDetail(undefined); setSel(k); }} panel={panel}
            more={paging ? { total: view.total, onEnd: loadMore } : undefined} />}
    </>
  );
}

type Flt = "open" | "merged" | "all";
/** The page the server sent: Admin's Open (or the whole list elsewhere) without a search. */
const isFirstOf = (q: string, flt: Flt, filters: boolean) => !q.trim() && (!filters || flt === "open");
