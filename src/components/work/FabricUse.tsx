"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiFilter, FiPlus, FiX } from "react-icons/fi";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { DetailList, F, Sec, TD, TH } from "@/components/ui/Detail";
import { Button } from "@/components/ui/Button";
import { confirmAction, doneAlert } from "@/components/ui/alerts";
import { buttonClass } from "@/components/ui/button-class";
import { Field, Input, Select } from "@/components/ui/Field";
import { SearchChips } from "@/components/ui/ListControls";
import { fetchSizes, loadConsumed } from "@/app/(staff)/app/fabric-use-actions";
import { codeMatches, codeTokens, FABRIC_MARGIN, fabricRows, fabricTiles, last30Days, type FabricRow, type FabricTile } from "@/lib/domain/fabric-use";
import { friendlyError } from "@/lib/domain/errors";
import { PAPER_GAP_IN, paperRow, paperTotal, type PaperTotal } from "@/lib/domain/paper-layout";
import { todayPk } from "@/lib/domain/report-range";
import { isStage, STAGE_NAME } from "@/lib/domain/roles";
import type { ConsumedPage, FabricUseOrder } from "@/lib/requests/fabric-use";

type View = "estimate" | "consumed";
/** An order, or (Estimate) a shortfall waiting to go through Transfer again (`sf`), with what the view counts of it. */
type Row = FabricRow<FabricUseOrder>;
type Filters = { fabric: string; customerId: string; from: string; to: string; code: string };
const NONE: Filters = { fabric: "", customerId: "", from: "", to: "", code: "" };
/** The side panel shows the filters (owner 2026-11-24: like AppSheet's filter panel) instead of an order. */
const FILTERS = "__filters";
type Step = "fabric" | "customer" | "code" | "date";

const round2 = (n: number) => Math.round(n * 100) / 100;
const kg = (n: number) => `${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`;
const day = (iso: string) => iso.slice(0, 10);
/** Paper metres, "–" when there is no figure. */
const metres = (n: number | null | undefined) => (n === null || n === undefined ? "–" : `${n.toFixed(2)} m`);
/** Used − estimate: more paper than the estimate in red, less in green (owner 2026-11-25: the difference as it is). */
const Diff = ({ n }: { n: number | null }) => (n === null ? <span className="text-muted">–</span>
  : <span className={n > 0 ? "text-bad" : n < 0 ? "text-ok" : ""}>{n > 0 ? "+" : ""}{n.toFixed(2)} m</span>);
const dmy = (iso: string) => day(iso).split("-").reverse().join("/");
const AT: Record<string, string> = { admin: "Admin", incharge: "Filing Incharge", designer: "Filing Designer", checker: "Checker", camera: "Camera", done: "Dispatched" };
const atName = (at: string) => AT[at] ?? (isStage(at) ? STAGE_NAME[at] : at);
/** "Sizes L, M · Neck · S" from the calculator's list. */
const missingText = (missing: string[]) => {
  const sizes = missing.flatMap((x) => /^size (.+): no width/.exec(x)?.[1] ?? []);
  return [sizes.length ? `Sizes ${sizes.join(", ")}` : "", ...missing.filter((x) => !x.startsWith("size "))].filter(Boolean).join(" · ");
};


/**
 * Order numbers, one box each (owner 2026-11-25): "+ Add order #" (or Enter) adds a box, ✕ takes one out. The search
 * gets them as "1691, 1700".
 */
function CodeBoxes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [boxes, setBoxes] = useState<string[]>(() => { const v = value.split(/[\s,;]+/).filter(Boolean); return v.length ? v : [""]; });
  // Cleared from outside (Clear / the chip's ✕): back to one empty box.
  if (!value && boxes.some((x) => x.trim())) setBoxes([""]);
  const put = (next: string[]) => { setBoxes(next); onChange(next.map((x) => x.trim()).filter(Boolean).join(", ")); };
  return (
    <div className="flex flex-col gap-2">
      {boxes.map((b, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input aria-label={`Order # ${i + 1}`} autoFocus={i === boxes.length - 1} value={b} placeholder="e.g. 1691"
            onChange={(e) => put(boxes.map((x, j) => (j === i ? e.target.value.replace(/[\s,;]/g, "") : x)))}
            onKeyDown={(e) => { if (e.key === "Enter" && b.trim()) { e.preventDefault(); setBoxes([...boxes, ""]); } }} />
          {boxes.length > 1 && (
            <button type="button" aria-label={`Remove order # ${i + 1}`} onClick={() => put(boxes.filter((_, j) => j !== i))}
              className="grid size-9 flex-none cursor-pointer place-items-center text-muted hover:text-bad"><FiX aria-hidden size={16} /></button>
          )}
        </div>
      ))}
      <button type="button" onClick={() => setBoxes([...boxes, ""])}
        className="inline-flex cursor-pointer items-center gap-1 self-start text-[13px] font-semibold text-accent"><FiPlus aria-hidden size={15} />Add order #</button>
    </div>
  );
}

/**
 * Tiles on one line; ‹ › when they do not all fit (owner 2026-11-24: many fabrics). The arrows sit on the heading's line,
 * on the right, not over the cards (owner 2026-11-26: on a phone they hid the figures).
 */
function TileStrip({ children, count, label }: { children: ReactNode; count: number; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => setEdge({ left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", check); ro.disconnect(); };
  }, [count]);
  // One card a click (owner 2026-11-25): its width and the gap between cards.
  const go = (d: number) => {
    const el = box.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    el.scrollBy({ left: d * (card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0")), behavior: "smooth" });
  };
  // Small ‹ › on the sides, each in its own gutter beside the cards, so they never cover a card (owner 2026-11-26).
  const arrow = "keep-round absolute top-1/2 z-[1] grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink shadow-[0_1px_4px_rgba(0,0,0,.12)] hover:border-ink sm:size-7 disabled:cursor-default disabled:opacity-30 disabled:shadow-none disabled:hover:border-line";
  const arrows = edge.left || edge.right;
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-semibold tracking-[.06em] text-muted uppercase">{label}</span>
      {/* The gutters are there only while the cards do not all fit. */}
      {/* Half the arrow's width (owner 2026-11-26): each arrow sits half outside, half on the card's own padding (14px
          phone, 20px wider), so it never reaches the text. */}
      <div className={`relative ${arrows ? "px-3 sm:px-3.5" : ""}`}>
        {arrows && <button type="button" aria-label="Previous fabrics" disabled={!edge.left} onClick={() => go(-1)} className={`${arrow} left-0`}><FiChevronLeft aria-hidden size={15} /></button>}
        <div ref={box} className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</div>
        {arrows && <button type="button" aria-label="More fabrics" disabled={!edge.right} onClick={() => go(1)} className={`${arrow} right-0`}><FiChevronRight aria-hidden size={15} /></button>}
      </div>
    </div>
  );
}

/**
 * Overview → Fabric use (spec 017, owner 2026-11-24), in the app's list style: Estimate (orders not through Transfer
 * yet, and shortfalls waiting to go through it again, owner 2026-11-25) / Consumed (through Transfer, with shortfalls
 * redone after it) chips, a Search button that opens the filters
 * (fabric, customer, dates, order), the filters in use as chips, the orders' table, and an
 * order's size-by-size working in the side panel. Totals are per fabric (each has its own GSM).
 */
export function FabricUse({ orders }: { orders: FabricUseOrder[] }) {
  // `orders`: Estimate, always all of it (owner 2026-11-25). Consumed comes from the server, 50 rows at a time.
  const [view, setView] = useState<View>("estimate");
  const [f, setF] = useState<Filters>(NONE);
  const [sel, setSel] = useState<string | null>(null);
  const router = useRouter();
  const [full, setFull] = useState(false);
  /** The filter open inside the Filters panel (AppSheet: a field's own list), or null for the list of filters. */
  const [step, setStep] = useState<Step | null>(null);

  // The cutting margin is fixed in the code (owner 2026-11-28), the same for Estimate and Consumed.
  const m = FABRIC_MARGIN;

  const tokens = codeTokens(f.code);
  // Estimate (in the page): every filter on the order date; a shortfall row is found by its own code too (OR-1-1-S1).
  const estAll = fabricRows(orders, m, "estimate");
  const estOf = (withCustomer: boolean) => estAll.filter(({ o, sf }) => (!withCustomer || !f.customerId || o.customerId === f.customerId)
    && (!f.from || day(o.date) >= f.from) && (!f.to || day(o.date) <= f.to) && (!tokens.length || codeMatches(tokens, [o.code, ...(sf ? [sf.code] : [])], o.title)));
  const estBase = estOf(true);

  // Consumed (owner 2026-11-25): the last 30 days by the day the fabric was used, unless dates are chosen; order
  // numbers search every date. The server works out the whole range and sends 50 rows at a time.
  const today = todayPk();
  const range = f.from || f.to ? { from: f.from, to: f.to } : tokens.length ? { from: "", to: "" } : last30Days(today);
  const consKey = JSON.stringify({ ...range, codes: f.code.trim(), customerId: f.customerId, fabric: f.fabric });
  const [cons, setCons] = useState<ConsumedPage & { key: string } | null>(null);
  const [consError, setConsError] = useState("");
  const ask = useRef(0);
  const fetchConsumed = (key: string, offset: number) => {
    const n = ++ask.current;
    return loadConsumed({ ...JSON.parse(key), offset })
      .then((r) => {
        if (n !== ask.current) return;
        if (!r.ok) return setConsError(r.error);
        setConsError("");
        setCons((c) => ({ ...r.data, key, rows: offset && c?.key === key ? [...c.rows, ...r.data.rows] : r.data.rows }));
      })
      .catch((e: unknown) => { if (n === ask.current) setConsError(friendlyError(e)); });
  };
  // A new search after a short pause (typing an order number), from the first row.
  useEffect(() => {
    const t = setTimeout(() => { void fetchConsumed(consKey, 0); }, 300);
    return () => clearTimeout(t);
  }, [consKey]);
  const consNow = cons?.key === consKey ? cons : null;
  const more = useRef(false);
  const loadMore = () => {
    if (!consNow || more.current || consNow.rows.length >= consNow.total) return;
    more.current = true;
    void fetchConsumed(consKey, consNow.rows.length).finally(() => { more.current = false; });
  };

  // The paper rolls (owner 2026-11-25): the widths of Administration → Printing's paper sizes (60", 64").
  const widths = useMemo(() => [...new Set(orders.flatMap((o) => Object.keys(o.paper.est).map(Number)))].sort((a, b) => a - b), [orders]);
  const paperOf = (x: Row) => paperRow(x.o.paper, x.sf?.code, view);

  const rows: Row[] = view === "estimate" ? (f.fabric ? estBase.filter((x) => x.o.fabric === f.fabric) : estBase) : consNow?.rows ?? [];
  // By fabric (owner 2026-11-24, as in garment ERPs): each fabric's own total, never added across GSMs; a click shows
  // only its orders. Consumed: of the whole range, not only the rows loaded.
  const tiles: FabricTile[] = view === "estimate" ? fabricTiles(estBase) : consNow?.tiles ?? [];
  // One printing paper total for every fabric shown (owner 2026-11-25: the paper is one, not per fabric). Consumed:
  // the whole range, from the server.
  const paperSum: PaperTotal | null = view === "estimate" ? paperTotal(rows.map(paperOf)) : consNow?.paper ?? null;
  // Customers for the filter (every filter but the customer), with their order count.
  const byCustomer = view === "estimate"
    ? [...estOf(false).filter((x) => !f.fabric || x.o.fabric === f.fabric).reduce((acc, x) =>
      acc.set(x.o.customerId, { id: x.o.customerId, name: x.o.customer, n: (acc.get(x.o.customerId)?.n ?? 0) + 1 }), new Map<string, { id: string; name: string; n: number }>()).values()]
      .sort((a, b) => a.name.localeCompare(b.name))
    : consNow?.customers ?? [];
  const customers = useMemo(() => new Map([...orders.map((o) => [o.customerId, o.customer] as const), ...(cons?.customers ?? []).map((c) => [c.id, c.name] as const)]), [orders, cons]);
  /** What the Consumed list covers, said above it (owner 2026-11-25). */
  const rangeText = f.from || f.to ? `Used on ${f.from ? dmy(f.from) : "the start"} – ${f.to ? dmy(f.to) : "today"}`
    : tokens.length ? "Order # search · all dates" : `Used on ${dmy(range.from)} – ${dmy(range.to)} · last 30 days`;
  /** The customer's Width & Height tab, where the missing sizes are filled in. */
  const fixHref = (o: FabricUseOrder) => `/app/administration/customers/${o.customerId}/width-height`;

  const set = (k: keyof Filters, v: string) => setF({ ...f, [k]: v });
  const applied = (Object.keys(NONE) as (keyof Filters)[]).filter((k) => f[k]).length;
  const customerName = customers.get(f.customerId) ?? "";

  const columns: Column<Row>[] = [
    // A waiting shortfall shows its own code and where it is (owner 2026-11-25).
    { key: "code", header: view === "estimate" ? "Order / Shortfall" : "Order", code: true, cell: ({ o, sf }) => sf?.code ?? o.code },
    // Estimate: the order date; Consumed: the day it went through Transfer, or Printing if not yet (owner 2026-11-25).
    { key: "date", header: view === "estimate" ? "Order date" : "Used on", className: "tabular-nums whitespace-nowrap",
      cell: ({ o }) => dmy(view === "consumed" ? o.usedAt ?? o.printedAt ?? o.date : o.date) },
    { key: "customer", header: "Customer", cell: ({ o }) => o.customer },
    { key: "style", header: "Style", cell: ({ o }) => o.style || <span className="text-muted">–</span> },
    { key: "fabric", header: "Fabric", cell: ({ o }) => o.fabric || <span className="text-muted">–</span> },
    { key: "pcs", header: "Pcs", className: "tabular-nums text-right whitespace-nowrap", cell: ({ pcs, sf }) => (sf ? `${pcs} · ${sf.size} · ${sf.part}` : pcs) },
    { key: "kg", header: view === "estimate" ? "Fabric needed" : "Fabric used", className: "tabular-nums text-right whitespace-nowrap",
      // Through Printing only (owner 2026-11-25): its paper is used, its fabric is counted at Transfer.
      cell: (x) => (view === "consumed" && !x.o.consumed ? <span className="text-muted">At Transfer</span> : <b>{kg(x.kg)}</b>) },
    // No "Of it shortfalls" column (owner 2026-11-28): the shortfalls show one by one in the order's panel.
    // Printing paper (owner 2026-11-25). Estimate: on each roll. Consumed: the estimate on the roll Printing used, what it
    // wrote it used (shortfalls printed again added, test prints left out), and the difference.
    ...(view === "estimate"
      ? widths.map((w): Column<Row> => ({ key: `paper${w}`, header: `Paper ${w}"`, className: "tabular-nums text-right whitespace-nowrap",
        cell: (x) => { const p = paperOf(x); return p.printed ? <span className="text-muted">Printed</span> : metres(p.byWidth[w]); } }))
      : [
        { key: "paperEst", header: "Paper estimate", className: "tabular-nums text-right whitespace-nowrap",
          cell: (x: Row) => { const p = paperOf(x); return p.est === null ? <span className="text-muted">–</span> : <>{metres(p.est)} <span className="text-muted">· {p.width}&quot;</span></>; } },
        { key: "paperUsed", header: "Paper used", className: "tabular-nums text-right whitespace-nowrap", cell: (x: Row) => <b>{metres(paperOf(x).used)}</b> },
        { key: "paperDiff", header: "Difference", className: "tabular-nums text-right whitespace-nowrap", cell: (x: Row) => <Diff n={paperOf(x).diff} /> },
      ]),
    { key: "at", header: "Now at", className: "whitespace-nowrap", cell: ({ o, sf }) => atName(sf?.at ?? o.at) },
    // A click goes to the customer's Width & Height tab to fill them in (owner 2026-11-24).
    { key: "check", header: "Not measured", cell: ({ o, r, sf }) => (sf ? (sf.kg ? <span className="text-ok">All measured</span> : (
      <Link href={fixHref(o)} onClick={(e) => e.stopPropagation()} className="text-bad underline decoration-dotted underline-offset-2 hover:decoration-solid">
        {sf.part} · {sf.size} <FiArrowRight aria-hidden className="inline" size={12} />
      </Link>)) : r.missing.length
      ? <Link href={fixHref(o)} onClick={(e) => e.stopPropagation()} title={`${r.missing.join("\n")}\n\nOpen ${o.customer}'s Width & Height`}
          className="text-bad underline decoration-dotted underline-offset-2 hover:decoration-solid">
          {r.pieces - r.measured ? `${r.pieces - r.measured} pcs · ` : ""}{missingText(r.missing)} <FiArrowRight aria-hidden className="inline" size={12} />
        </Link>
      : <span className="text-ok">All measured</span>) },
  ];

  const filtering = sel === FILTERS;
  const i = sel === null || filtering ? -1 : rows.findIndex((x) => x.key === sel);
  const cur = i >= 0 ? rows[i] : null;
  const close = () => { setSel(null); setFull(false); };

  /** Each filter's line in the list: its name and, under it, what is set (AppSheet's filter panel, owner 2026-11-24). */
  const STEPS: { key: Step; label: string; value: string }[] = [
    { key: "fabric", label: "Fabric", value: f.fabric },
    { key: "customer", label: "Customer", value: customerName },
    { key: "code", label: "Order #", value: tokens.map((t) => t.code).join(", ") },
    { key: "date", label: view === "estimate" ? "Order date" : "Used on", value: f.from || f.to ? `${f.from ? dmy(f.from) : "…"} – ${f.to ? dmy(f.to) : "…"}` : view === "consumed" ? "Last 30 days" : "" },
  ];
  /** One choice in a filter's list: a round radio, the name, a line under it and a figure on the right. */
  const choice = (key: string, on: boolean, name: string, onPick: () => void, sub?: React.ReactNode, right?: React.ReactNode) => (
    <button key={key} type="button" role="radio" aria-checked={on} onClick={onPick}
      className={`flex w-full cursor-pointer items-center gap-3 border-b border-line px-1 py-3 text-left ${on ? "bg-accent-soft" : "hover:bg-bg"}`}>
      <span aria-hidden className={`grid size-[18px] flex-none place-items-center rounded-full border-2 ${on ? "border-brand" : "border-line"}`}>
        {on && <span className="size-2 rounded-full bg-brand" />}
      </span>
      <span className="min-w-0 flex-1"><span className="block text-[15px]">{name}</span>{sub && <span className="block text-xs text-muted">{sub}</span>}</span>
      {right && <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{right}</span>}
    </button>
  );
  const stepBody = (k: Step) => {
    switch (k) {
      case "fabric": return (
        <div role="radiogroup" aria-label="Fabric" className="keep-round flex flex-col">
          {choice("all", !f.fabric, "All fabrics", () => set("fabric", ""))}
          {tiles.map((t) => choice(t.name, f.fabric === t.name, t.name || "No fabric", () => set("fabric", t.name),
            <>{t.orders} order{t.orders === 1 ? "" : "s"} · {t.pcs} pcs{t.unmeasured ? <span className="text-bad"> · {t.unmeasured} not measured</span> : null}</>, kg(t.kg)))}
        </div>
      );
      case "customer": return (
        <div role="radiogroup" aria-label="Customer" className="keep-round flex flex-col">
          {choice("all", !f.customerId, "All customers", () => set("customerId", ""))}
          {byCustomer.map((c) => choice(c.id, f.customerId === c.id, c.name, () => set("customerId", c.id), `${c.n} order${c.n === 1 ? "" : "s"}`))}
        </div>
      );
      // Several at once (owner 2026-11-25), any date: "1691, 1700" or "OR-1691 OR-1700".
      case "code": return <CodeBoxes value={f.code} onChange={(v) => set("code", v)} />;
      case "date": return (
        <div className="flex flex-col gap-3">
        <span className="text-xs text-muted">{view === "estimate" ? "The day the order was placed." : "When it went through Transfer (Cutting for one cut straight from fabric); one only through Printing so far, when it was printed. Empty: the last 30 days."}</span>
        <div className="grid grid-cols-2 gap-3">
          <Field label="From"><Input type="date" value={f.from} onChange={(e) => set("from", e.target.value)} /></Field>
          <Field label="To"><Input type="date" value={f.to} onChange={(e) => set("to", e.target.value)} /></Field>
        </div>
        </div>
      );
    }
  };
  /** Clear (owner 2026-11-24): inside a filter only that filter; on the list, all of them. */
  const clearStep = (k: Step) => {
    if (k === "fabric") set("fabric", "");
    else if (k === "customer") set("customerId", "");
    else if (k === "code") set("code", "");
    else setF({ ...f, from: "", to: "" });
  };
  const stepSet = (k: Step) => (k === "fabric" ? !!f.fabric : k === "customer" ? !!f.customerId : k === "code" ? !!f.code : !!(f.from || f.to));
  const clear = () => (step ? clearStep(step) : setF(NONE));
  const filterPanel = (
    <DetailPanel narrow title={step ? STEPS.find((x) => x.key === step)!.label : "Filters"} full={false} browse={false} onClose={close}
      titleExtra={step ? <button type="button" onClick={() => setStep(null)} className="inline-flex cursor-pointer items-center gap-0.5 text-[13px] font-semibold text-accent"><FiChevronLeft aria-hidden size={15} />All filters</button> : undefined}>
      <div className="flex min-h-full flex-col">
        {step ? stepBody(step) : (
          <nav aria-label="Filters" className="flex flex-col">
            {STEPS.map((x) => (
              <button key={x.key} type="button" onClick={() => setStep(x.key)}
                className="flex w-full cursor-pointer items-center gap-3 border-b border-line py-3.5 text-left hover:bg-bg">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px]">{x.label}</span>
                  {x.value && <span className="block truncate text-[13px] text-muted">{x.value}</span>}
                </span>
                <FiChevronRight aria-hidden size={18} className="flex-none text-muted" />
              </button>
            ))}
          </nav>
        )}
        {/* Clear / Done fixed at the bottom of the panel (owner 2026-11-25): in the filter list and inside each filter
            (Fabric, Customer, Order #…), they stay in sight while a long list scrolls under them. */}
        <div className="sticky -bottom-10 z-[1] -mx-7 mt-auto -mb-10 grid grid-cols-2 gap-2 border-t border-line bg-surface px-7 py-4 shadow-[0_-4px_8px_rgba(35,31,32,.06)]">
          <Button className="justify-center" disabled={step ? !stepSet(step) : !applied} onClick={clear}>{step ? "Clear" : "Clear all"}</Button>
          <Button className="justify-center" variant="primary" onClick={() => (step ? setStep(null) : close())}>Done</Button>
        </div>
      </div>
    </DetailPanel>
  );
  // An order's working sits beside the table; the Filters panel lies over it (owner 2026-11-24: the columns must not move).
  const panel = cur ? (
    <DetailPanel title={`${cur.sf?.code ?? cur.o.code} · ${cur.o.customer}`} full={full} onToggleFull={() => setFull(!full)} onClose={close}
      onPrev={i > 0 ? () => setSel(rows[i - 1].key) : undefined} onNext={i < rows.length - 1 ? () => setSel(rows[i + 1].key) : undefined}>
      {/* The side panels' shared look (components/ui/Detail, owner 2026-11-17): label → value, sections, tables. */}
      <div className="flex flex-col gap-6">
        {/* A waiting shortfall (owner 2026-11-25): its own details first, then its order's. */}
        {cur.sf && (
          <DetailList>
            <F k="Shortfall #"><span className="font-mono font-semibold text-warn">{cur.sf.code}</span></F>
            <F k="Pieces">{cur.sf.qty} pcs · {cur.sf.size} · {cur.sf.part}</F>
            <F k="Found at">{cur.sf.foundAt ? atName(cur.sf.foundAt) : "–"}</F>
            <F k="Mistake">{cur.sf.dept || "–"}</F>
            <F k="Now at">{cur.sf.at ? atName(cur.sf.at) : "–"}</F>
            <F k="Fabric needed"><b>{kg(cur.sf.kg)}</b>{!cur.sf.kg && <span className="text-bad"> · {cur.sf.part} · {cur.sf.size} not measured</span>}</F>
          </DetailList>
        )}
        <DetailList>
          <F k="Order #"><span className="font-mono font-semibold text-ok">{cur.o.code}</span></F>
          <F k="Order name">{cur.o.title}</F>
          <F k="Customer">{cur.o.customer}</F>
          <F k="Style & Cut">{cur.o.style || "–"}</F>
          <F k="Fabric">{cur.o.fabric || "–"}{cur.o.gsm === null && <span className="text-bad"> · no GSM</span>}</F>
          <F k={cur.sf ? "Order now at" : "Status"}>{atName(cur.o.at)}</F>
          <F k="Cutting margin">+{m.w} in width · +{m.h} in height, per panel</F>
          <F k="Sizes">{cur.o.lockedAt ? <>Locked {dmy(day(cur.o.lockedAt))}{cur.o.gaps && <span className="text-warn"> · some not measured</span>}</> : "From the style (locked at Printing)"}</F>
        </DetailList>
        {/* Only in Consumed (owner 2026-11-28): Estimate follows the style by itself. */}
        {view === "consumed" && cur.o.lockedAt && <SizesFetch key={cur.o.id} id={cur.o.id} gaps={cur.o.gaps} onDone={() => { router.refresh(); void fetchConsumed(consKey, 0); }} />}
        {/* The order's fabric so far (owner 2026-11-25): its own, each shortfall, used so far, and still needed. */}
        <Sec title="Fabric">
          <DetailList>
            <F k={cur.o.consumed ? "Order (used)" : "Order (needed)"}>{kg(cur.r.orderKg)} · {cur.r.pieces} pcs</F>
            {cur.r.redoKg > 0 && <F k="Shortfalls redone">{kg(cur.r.redoKg)}</F>}
            {cur.o.consumed && <F k="Used so far"><b>{kg(cur.r.kg)}</b></F>}
            {cur.r.pendingKg > 0 && <F k="Shortfalls waiting"><span className="text-warn">{kg(cur.r.pendingKg)} · {cur.r.pendingPcs} pcs</span></F>}
            {(!cur.o.consumed || cur.r.pendingKg > 0) && <F k={cur.o.consumed ? "Total with waiting" : "Fabric needed"}><b>{kg(round2(cur.r.kg + cur.r.pendingKg))}</b></F>}
          </DetailList>
        </Sec>
        {/* Printing paper (owner 2026-11-28): the figures, worked out from the panels' area like the fabric. */}
        {(() => {
          const p = paperOf(cur);
          const usedRuns = Object.entries(cur.o.paper.redoUsed);
          return (
            <Sec title="Printing paper">
              <DetailList>
                {view === "estimate" ? (p.printed ? <F k="Paper">Printed · its paper is in Consumed</F>
                  : widths.map((w) => <F key={w} k={`${w}" roll`}><b>{metres(p.byWidth[w])}</b></F>)) : <>
                  <F k="Estimate">{p.est === null ? "–" : <>{metres(p.est)} · {p.width}&quot; roll</>}</F>
                  {cur.o.paper.used && <F k="Order (Printing)">{metres(cur.o.paper.used.m)}{cur.o.paper.used.width ? ` · ${cur.o.paper.used.width}" roll` : ""}</F>}
                  {usedRuns.map(([code, u]) => <F key={code} k={code}>{metres(u.m)}{u.width ? ` · ${u.width}" roll` : ""}</F>)}
                  <F k="Used"><b>{metres(p.used)}</b></F>
                  <F k="Difference"><Diff n={p.diff} /></F>
                </>}
              </DetailList>
              <span className="text-xs text-muted">Each panel&apos;s width × height (no cutting margin) with {PAPER_GAP_IN}&quot; between panels, added up, over the roll&apos;s width. No wastage added.</span>
            </Sec>
          );
        })()}
        {!cur.sf && <Sec title={`By size · ${cur.r.bySize.length}`}>
          <div className="overflow-x-auto pb-2">
            <table className="w-full border-collapse text-xs">
              <thead><tr><th className={TH}>Size</th><th className={`${TH} text-right`}>Pcs</th><th className={`${TH} text-right`}>Per piece</th><th className={`${TH} text-right`}>Fabric</th></tr></thead>
              <tbody>
                {cur.r.bySize.map((s) => (
                  <tr key={s.size}>
                    <td className={`${TD} font-semibold`}>{s.size}</td>
                    <td className={`${TD} text-right tabular-nums`}>{s.qty}</td>
                    <td className={`${TD} text-right tabular-nums`}>{s.pieceIn2 === null ? <span className="text-bad">Not measured</span> : `${s.pieceIn2.toFixed(1)} in²`}</td>
                    <td className={`${TD} text-right tabular-nums`}>{s.pieceIn2 === null ? "–" : kg(s.kg)}</td>
                  </tr>
                ))}
                <tr className="font-bold"><td className={TD}>Order</td><td className={`${TD} text-right tabular-nums`}>{cur.r.pieces}</td><td className={TD} />
                  <td className={`${TD} text-right tabular-nums`}>{kg(cur.r.orderKg)}</td></tr>
              </tbody>
            </table>
          </div>
        </Sec>}
        {cur.r.redos.length > 0 && (
          <Sec title={`Shortfalls · ${cur.r.redos.length}`}>
            <div className="overflow-x-auto pb-2">
              <table className="w-full border-collapse text-xs">
                <thead><tr><th className={TH}>Shortfall</th><th className={TH}>Pieces</th><th className={TH}>Found at · mistake</th><th className={`${TH} text-right`}>Fabric</th><th className={TH}>Status</th></tr></thead>
                <tbody>
                  {cur.r.redos.map((x) => (
                    <tr key={x.code}>
                      <td className={`${TD} font-mono font-semibold`}>{x.code}</td>
                      <td className={TD}>{x.qty} pcs · {x.size} · {x.part}</td>
                      <td className={TD}>{x.foundAt ? atName(x.foundAt) : "–"}{x.dept ? ` · ${x.dept}` : ""}</td>
                      <td className={`${TD} text-right tabular-nums`}>{kg(x.kg)}</td>
                      <td className={TD}>{x.done ? <span className="text-ok">Redone · used</span> : <span className="text-warn">Waiting for Transfer · needed</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Sec>
        )}
        {cur.r.missing.length > 0 && (
          <Sec title="Not measured">
            <p className="m-0 text-[15px] text-bad">{missingText(cur.r.missing)}</p>
            <Link href={fixHref(cur.o)} className="inline-flex items-center gap-1 self-start text-[15px] font-semibold text-accent">Add them on {cur.o.customer}&apos;s Width &amp; Height <FiArrowRight aria-hidden size={15} /></Link>
          </Sec>
        )}
        <Sec title="How it is worked out">
          <p className="m-0 text-[15px] text-muted">Each panel (width + margin) × (height + margin) in², × pieces. m² = in² × 0.00064516. kg = m² × GSM ÷ 1000.</p>
        </Sec>
      </div>
    </DetailPanel>
  ) : null;

  return (
    <section className="flex flex-col gap-3">
      {/* One row (owner 2026-11-24): the title, and Estimate / Consumed as a switch on the right, not chips under the totals.
          A heading bar like a nav (owner 2026-11-25): only a soft shadow, no border or background; the filter, an icon
          only, beside the switch. */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 shadow-[0_2px_8px_rgba(35,31,32,.12)]">
        {/* Phone (owner 2026-11-26): the title centred on its own line, the switch + filter under it on the right. */}
        <h2 className="m-0 font-display text-lg font-bold uppercase tracking-[.02em] max-sm:w-full max-sm:text-center">Fabric and paper use</h2>
        <div className="ml-auto flex items-stretch gap-2">
        <div role="tablist" aria-label="Fabric and paper use" className="flex border border-line bg-surface p-0.5">
          {(["estimate", "consumed"] as const).map((v) => {
            const n = v === "estimate" ? estAll.length : consNow ? consNow.total : "…";
            return (
              <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => { setView(v); close(); }}
                className={`flex cursor-pointer items-center gap-2 px-4 py-1.5 text-[13px] font-semibold ${view === v ? "bg-brand text-brand-ink" : "text-muted hover:text-ink"}`}>
                {v === "estimate" ? "Estimate" : "Consumed"}
                <span className="text-[11px] tabular-nums opacity-80">{n}</span>
              </button>
            );
          })}
        </div>
        <button type="button" aria-expanded={filtering} aria-label={`All filters${applied ? ` · ${applied} in use` : ""}`} title="All filters"
          onClick={() => { setStep(null); if (filtering) close(); else setSel(FILTERS); }}
          className={buttonClass("default", false, `relative !h-auto shrink-0 !px-2.5 ${filtering || applied ? "!border-ink" : ""}`)}>
          <FiFilter aria-hidden size={16} />
          {applied > 0 && <span className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-surface tabular-nums">{applied}</span>}
        </button>
        </div>
      </div>
      {/* What each list covers (owner 2026-11-25). */}
      <p className="m-0 text-xs text-muted">{view === "estimate" ? "Fabric: orders up to Transfer · Paper: up to Printing · and shortfalls waiting · by order date" : rangeText}</p>
      {consError && view === "consumed" && <p className="m-0 text-sm text-bad">{consError}</p>}
      {/* Spec 018 (owner 2026-11-28): orders used with sizes never measured; Admin fetches them on the order. */}
      {view === "consumed" && consNow && consNow.unmeasured > 0 && (
        <p className="m-0 text-sm text-warn">{consNow.unmeasured} order{consNow.unmeasured === 1 ? " has" : "s have"} no width / height for some sizes yet. Open the order to fetch them from the style.</p>
      )}
      {(
        <SearchChips items={[
          ...(f.fabric ? [{ label: `Fabric: ${f.fabric}`, onClear: () => set("fabric", "") }] : []),
          ...(f.customerId ? [{ label: `Customer: ${customerName}`, onClear: () => set("customerId", "") }] : []),
          ...(tokens.length ? [{ label: `Order #: ${tokens.map((t) => t.code).join(", ")}`, onClear: () => set("code", "") }] : []),
          ...(f.from ? [{ label: `From: ${dmy(f.from)}`, onClear: () => set("from", "") }] : []),
          ...(f.to ? [{ label: `To: ${dmy(f.to)}`, onClear: () => set("to", "") }] : []),
        ]} />
      )}
      {/* Each fabric's total on its own, on top (owner 2026-11-24), in the Overview tiles' look; never added across GSMs. */}
      {/* Paper and fabric are told apart (owner 2026-11-25: one line of mixed cards looked odd). The printing paper is one
          total for every fabric shown, so it is a summary bar of its own; the fabrics follow as cards under "By fabric". */}
      {!full && paperSum && tiles.length > 0 && (
        <div className="grid grid-cols-2 items-center gap-x-4 gap-y-3 rounded-lg border border-line bg-surface px-4 py-3 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
          <div className="col-span-2 flex flex-col">
            <span className="text-xs font-semibold text-ink">Printing paper</span>
            <span className="text-xs text-muted">{view === "estimate" ? "needed · all fabrics" : "all fabrics · from Printing, no test prints"}</span>
          </div>
          {view === "estimate" ? widths.map((w) => (
            <div key={w} className="flex flex-col sm:border-l sm:border-line sm:pl-6">
              <b className="font-display text-[24px] leading-none sm:text-[28px] tabular-nums">{(paperSum.byWidth[w] ?? 0).toFixed(2)}<span className="ml-1 text-sm text-muted">m</span></b>
              <span className="text-xs text-muted">on a {w}&quot; roll</span>
            </div>
          )) : <>
            <div className="flex flex-col sm:border-l sm:border-line sm:pl-6">
              <b className="font-display text-[24px] leading-none sm:text-[28px] tabular-nums">{paperSum.used.toFixed(2)}<span className="ml-1 text-sm text-muted">m</span></b>
              <span className="text-xs text-muted">used</span>
            </div>
            <div className="flex flex-col sm:border-l sm:border-line sm:pl-6">
              <b className="font-display text-[24px] leading-none sm:text-[28px] tabular-nums text-muted">{paperSum.est.toFixed(2)}<span className="ml-1 text-sm">m</span></b>
              <span className="text-xs text-muted">estimate</span>
            </div>
            <div className="flex flex-col sm:border-l sm:border-line sm:pl-6">
              <b className="font-display text-[24px] leading-none sm:text-[28px] tabular-nums"><Diff n={paperSum.diff} /></b>
              <span className="text-xs text-muted">difference{paperSum.open ? ` · ${paperSum.open} not compared` : ""}</span>
            </div>
          </>}
        </div>
      )}
      {!full && tiles.length > 0 && (
        <TileStrip count={tiles.length} label="By fabric">
          {(f.fabric ? tiles.filter((t) => t.name === f.fabric) : tiles).map((t) => (
            // The total of what is chosen (owner 2026-11-24): the fabric, for one customer or all of them.
            // Whole cards to the screen (owner 2026-11-26): 2 on a phone, 3 on a tablet, 5 on a laptop or desktop; never a
            // card cut in half. The rest come with ‹ ›.
            <div key={t.name} className="flex min-w-0 flex-none snap-start flex-col gap-1 rounded-lg border border-line bg-surface px-3.5 py-4
              w-[calc((100%-10px)/2)] sm:w-[calc((100%-20px)/3)] lg:w-[calc((100%-40px)/5)] sm:px-5 sm:py-5">
              <span className="truncate text-xs font-semibold text-ink" title={t.name}>{t.name || "No fabric"}</span>
              <b className="mt-1 truncate font-display text-[26px] leading-none tabular-nums sm:text-[30px] xl:text-[36px]">{kg(t.kg).replace(" kg", "")}<span className="ml-1 text-base text-muted">kg</span></b>
              <span className="text-xs text-muted">{view === "estimate" ? "needed" : "used"} · {t.pcs} pcs · {t.orders} order{t.orders === 1 ? "" : "s"}{t.shortfalls ? ` · ${t.shortfalls} shortfall${t.shortfalls === 1 ? "" : "s"}` : ""}</span>
              {t.unmeasured > 0 && <span className="text-xs text-bad">{t.unmeasured} pcs not measured</span>}
            </div>
          ))}
        </TileStrip>
      )}
      {filtering && filterPanel}
      {/* Expand (as in the app's other lists): the order's panel takes the table's place at full width; Collapse brings
          the table back with the panel beside it (owner 2026-11-25). */}
      {/* Fitted, the table has no scroll box of its own: this one keeps its 1000px+ inside the screen on every device (as
          StageTabs does), else it made the whole Overview wider than the screen. At most a screen tall (owner
          2026-11-26): scrolled to the table, its side scroll bar is at the bottom of the screen; headings stay on top. */}
      {full && panel ? panel : <div className="max-h-[calc(100dvh-64px)] min-w-0 overflow-auto"><DataTable rows={rows} columns={columns} rowKey={(x) => x.key} selected={filtering ? null : sel} onSelect={(k) => { setSel(k); if (!k) setFull(false); }} panel={panel}
        minWidth={view === "estimate" ? 1000 + widths.length * 90 : 1300} fit more={view === "consumed" && consNow ? { total: consNow.total, onEnd: loadMore } : undefined}
        empty={view === "estimate" ? (estAll.length ? "No match. Change the search." : "No orders waiting for Transfer.")
          : !consNow ? "Loading…" : applied ? "No match. Change the search." : "No orders used in the last 30 days."} /></div>}
    </section>
  );
}

/**
 * A locked order's sizes (spec 018, owner 2026-11-28): Admin fetches the empty ones from the style when they choose
 * (never by itself), or takes all of them again to fix a mistake in the style. Written in the order's history.
 */
function SizesFetch({ id, gaps, onDone }: { id: string; gaps: boolean; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const done = (changed: string[], mode: "missing" | "all") => {
    if (!changed.length) return setMsg({ ok: true, text: mode === "missing" ? "The style has no new width / height for it yet." : "Nothing changed: the style has the same sizes." });
    setMsg(null);
    void doneAlert("Sizes updated", `${changed.length} size${changed.length === 1 ? "" : "s"} updated. Its paper and fabric are worked out again.`);
    onDone();
  };
  const run = (mode: "missing" | "all") => {
    setMsg(null);
    // Taking all again replaces locked values: asked first (owner 2026-11-28: a SweetAlert, not the browser's box).
    if (mode === "all") {
      void confirmAction("Take sizes again?", "Every size of this order is taken from the style again. Its saved paper and fabric are worked out again.",
        "Yes, take them again", () => fetchSizes({ id, mode })).then((r) => { if (r?.ok) done(r.changed, mode); });
      return;
    }
    setBusy(true);
    fetchSizes({ id, mode })
      .then((r) => (r.ok ? done(r.changed, mode) : setMsg({ ok: false, text: r.error })))
      .catch((e: unknown) => setMsg({ ok: false, text: friendlyError(e) }))
      .finally(() => setBusy(false));
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {gaps && <Button variant="primary" disabled={busy} onClick={() => run("missing")}>Fetch missing sizes</Button>}
        <Button disabled={busy} onClick={() => run("all")}>Take sizes from the style again</Button>
      </div>
      {msg && <p className={`m-0 text-sm ${msg.ok ? "text-ok" : "text-bad"}`}>{msg.text}</p>}
    </div>
  );
}

