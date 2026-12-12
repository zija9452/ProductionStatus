"use client";

import { KitBar, KitCell, type RowKit } from "@/components/work/KitPairing";
import { FaQuestion } from "react-icons/fa6";
import { PendingLink } from "@/components/ui/PendingLink";
import { F, Sec } from "@/components/ui/Detail";
import { Warn } from "./PrintRunForm";
import { ampm } from "@/lib/domain/time";
import { FaBullhorn } from "react-icons/fa";
import { noteForYou } from "@/lib/domain/note-for-you";
import { prevStage } from "@/lib/domain/production";
import { STAGE_NAME, STAGES, type Stage } from "@/lib/domain/roles";
import { printRunText } from "@/lib/domain/printing";
import { transferRunText } from "@/lib/domain/transfer";
import { ListSkeleton } from "@/components/ui/Loaders";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { readRequestNotifications } from "@/app/(staff)/app/notification-actions";
import { moreRequests, setOrderMachine, staffRequestDetail, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { NOTIFS_SEEN } from "@/components/ui/NotificationBell";
import { articleTurn, UnassignedBadge, useAssignCards, usePanelWork } from "./RevisionReview";
import { QuickForward, TestPrintSend } from "./QuickForward";
import { isStage } from "@/lib/domain/production";
import { PathLine, ShareFiles } from "./ShareUpload";
import { PicBox } from "@/components/ui/PicBox";
import { PackedEarlyTop, StageTop } from "./StageTop";
import { FitStack, ListHead, shortfallGap } from "./StageTabs";
import { ApprovedMockup } from "./ApprovedMockup";
import { TestPrintChangeDecision, TestPrintPhotos, RetakeNote, TestPrintReceived, TestPrintReview, TestPrintToCustomer } from "./TestPrintPhotos";
import { CheckTop, ProduceTop, SubmitTop } from "./ProduceTop";
import { ConfirmationTop } from "./ConfirmationTop";
import { ChatPanel } from "./ChatPanel";
import { ImageLink } from "@/components/ui/ImageViewer";
import { OrderItems, orderQty } from "@/components/requests/OrderDetails";
import { DesignChip, FileTile } from "@/components/requests/parts";
import { ProductCards } from "@/components/requests/ProductCards";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { FilterChips, TopSearch, Toolbar } from "@/components/ui/ListControls";
import { HoldBanner } from "@/components/requests/HoldBanner";
import { HolderLines, OldTag, Pill, SampleTag, StatusLine, type PillTone } from "@/components/ui/Pill";
import { SampleDecision } from "./SampleDecision";
import { declineReason } from "@/lib/domain/request";
import { deadlineChange, inTestPrint, orderHolderLabel, printVersion, testPrintRounds, tpPhotos, tpRevNow, type TestPrintRound } from "@/lib/domain/order-flow";
import { articleHolders } from "@/lib/domain/article-flow";
import { articleVersion, nextVersionOf, sentBackByDesigner } from "@/lib/domain/articles";
import { itemTitle, NET_ERROR, nowWith } from "@/lib/domain/request";
import { Select } from "@/components/ui/Field";
import { Button, buttonClass } from "@/components/ui/Button";
import { RushTag } from "@/components/ui/RushTag";
import { DeadlineField } from "./DeadlineField";
import { colorLabel, mayPrintJobSheet } from "@/lib/domain/order";
import { useToast } from "@/components/ui/Toast";
import { heldName, heldTitle, holderName, isCfEntry, splitPieceLabel, type SfHolder } from "@/lib/domain/shortfall";
import type { RequestDetail, RequestPage, RequestRow } from "@/lib/requests/queries";
import { isStageDone, kindOf, type HistoryData } from "@/lib/domain/history-kind";
import { useOfflineSession } from "@/components/offline/OfflineSession";
import { useOffline } from "@/lib/offline/connectivity";
import { formKey, loadDetail, warmDetails, type WarmItem } from "@/lib/offline/details";
import { reqVer, WORK_PAGES } from "@/lib/offline/versions";
import { searchOrderSummaries } from "@/lib/offline/orders";
import type { OrderSummary } from "@/lib/offline/db";
import { hiddenCodes, useOutbox } from "@/lib/offline/hooks";
import { matchesSearch } from "@/lib/domain/search";


const when = (d: Date | string) => ampm(new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }));

/** Inbox reason (prototype `reason`): label and tone. */
function reason(r: RequestRow): [string, PillTone] {
  const a = r.lastAction?.action ?? "";
  if (r.openMessage) return ["Customer message", "bad"];
  if (r.inchargeMessage) return ["Incharge message", "bad"];
  if (r.designerMessage.length) return [`Message from ${r.designerMessage.join(", ")}`, "bad"];
  // Test print (spec 012)
  if (r.testPrint === "printing") return [`🧪 Test print · ${orderHolderLabel(r.at)}`, "prog"];
  // Owner 2026-11-16: the sample is with Camera; the Filing Incharge waits for the photos.
  if (r.testPrint === "ready" && r.at === "camera") return ["Waiting for test print photos", "prog"];
  if (r.testPrint === "ready" && r.at === "incharge") return ["Test print photos · check, send to Admin", "ok"];
  if (r.testPrint === "ready" && r.at === "admin") return ["Test print photos · send to customer", "ok"];
  if (r.testPrint === "customer") return ["Test print with customer", "prog"];
  if (r.testPrint === "approved" && r.at === "incharge" && !r.pendingRev) return ["Test print approved · make all sizes", "ok"];
  // Article-wise: the request's revision count means nothing to people; say who submitted (owner 2026-10-28).
  if (r.articleWise && /^Submitted Rev \d+/.test(a)) {
    return [`Submitted by ${r.lastAction!.fromLabel.replace(/^.* · /, "")}`, "ok"];
  }
  if (r.pendingRev && (r.at === "admin" || r.at === "incharge") && !r.articleWise) {
    // A test print file is numbered by TP Rev, not by the designer's uploads (owner 2026-11-06).
    const n = r.type === "order" ? `${inTestPrint(r.testPrint) ? "TP " : ""}Rev ${listPrintVersion(r) ?? tpRevNow(r.tpChanges)}` : `Rev ${r.pendingRev}`;
    return [`Ready for review · ${n}`, "ok"];
  }
  if (a === "Submitted") return ["New request", "new"];
  // Article-wise: which article the step was about.
  const art = r.lastAction?.article ? `Article ${r.lastAction.article} · ` : "";
  if (/back|issue/i.test(a)) return [`${art}Sent back by ${r.lastAction!.fromLabel}`, "bad"];
  if (/changes/i.test(a)) return ["Customer wants changes", "bad"];
  if (/replied/i.test(a)) return ["Customer replied", "prog"];
  return [`${art}${a}`, "prog"];
}

const TypeTag = ({ r }: { r: Pick<RequestRow, "type" | "kind" | "testPrint" | "at"> & { cfHolder?: string | null } }) => (
  <span className="inline-flex flex-wrap items-center gap-1">
    {/* Plain text (owner 2026-11-14); only the test print stands out. */}
    <span>{r.type === "mockup" ? "Mockup" : r.kind === "addon" ? "Add-on" : "New Order"}</span>
    {/* Production must see at a glance that this run is only the sample (spec 012). */}
    {inTestPrint(r.testPrint) && <span className="rounded bg-brand px-[7px] py-0.5 font-mono text-[10px] font-bold uppercase tracking-[.08em] text-brand-ink">Test print</span>}
    {/* After the customer's OK (owner 2026-11-07): "TP approved" while it is still with Admin, the Filing Incharge, the
        designer or the Filing Checker (owner 2026-11-17); gone once it goes on to Printing and the other stages. */}
    {/* Spec 016: an open confirmation on this part. */}
    {r.cfHolder && <span className="rounded border border-warn bg-warn-soft px-[7px] py-0.5 font-mono text-[10px] font-bold uppercase tracking-[.08em] text-warn">On confirmation</span>}
    {r.testPrint === "approved" && ["admin", "incharge", "designer", "checker"].includes(r.at) && <span className="rounded bg-ok px-[7px] py-0.5 font-mono text-[10px] font-bold uppercase tracking-[.08em] text-surface">TP approved</span>}
  </span>
);

/** An order's print file version in a list row (2.2), like the panel; the raw upload count means nothing to people. */
const listPrintVersion = (r: RequestRow) => printVersion((r.printRevs ?? []).map((rev) => ({ scope: "print_rev", rev })),
  (r.askedRevs ?? []).map((rev) => ({ action: "Customer requested changes", rev })), r.rev || null);

/**
 * Rush orders (owner 2026-11-16, like their old sheet): the date, customer, order #, priority, deadline, order name and
 * quantity in red, and the Rush tag too.
 */
const RED_KEYS = new Set(["code", "customer", "priority", "deadline", "title", "qty", "pieces", "odate", "printed", "transferred", "prevDone", "cutDone"]);
const redCols = (cols: Column<RequestRow>[]) => cols.map((c) => (RED_KEYS.has(c.key) ? { ...c, red: true } : c));
const isRush = (r: RequestRow) => r.type === "order" && r.rush;

const COLUMNS: Column<RequestRow>[] = [
  // 014: every part says how many the order has ("1 of 3"); a held part is greyed.
  { key: "code", header: "Order #", cell: (r) => (
    <span className={`flex flex-col leading-tight ${r.at === "hold" || r.at === "cancelled" ? "opacity-55" : ""}`}>
      <span>{r.code}<RushTag on={r.rush} /></span>
      {/* Just "2 of 3", small (owner 2026-11-21): the order number is already on the line above. */}
      {r.groupCode && r.groupParts > 1 && <span className="font-sans text-[9.5px] font-normal text-muted">{r.partNo} of {r.groupParts}</span>}
    </span>
    // Stays on the left while the table scrolls sideways, like Shipment ID (owner 2026-12-09: Inbox and All Orders).
  ), code: true, sticky: true },
  { key: "type", header: "Type", cell: (r) => <TypeTag r={r} /> },
  { key: "title", header: "Order name", cell: (r) => <>{r.title}<OldTag on={r.oldDesign} /><SampleTag on={r.sample} /></>, className: "min-w-[195px] max-w-[300px] truncate" },
  { key: "customer", header: "Customer", cell: (r) => r.customerName },
  { key: "now", header: "In", cell: (r) => (r.holders?.length ? <HolderLines groups={r.holders} compact /> : <StatusLine holder={r.at} name={nowWith(r.type, r.at, r.designer, r.sample)} />) },
  { key: "status", header: "Status", cell: (r) => {
    if (r.at === "hold") return <Pill tone="prog">⏳ On hold · design not approved</Pill>;
    if (r.at === "cancelled") return <Pill tone="bad">{r.sample ? "Declined" : "Cancelled"}</Pill>;
    // 014: packed, goes to Shipment with the order's other parts (owner 2026-11-12).
    if (r.at === "packing" && r.packedAt) return <Pill tone="ok">Packed · waiting for other articles</Pill>;
    const [l, t] = reason(r); return <Pill tone={t}>{l}</Pill>;
  } },
  // Categories = the Admin's categories (owner 2026-11-11), Products = the articles (Jersey, Hoodie…).
  { key: "cats", header: "Categories", cell: (r) => r.groups.join(", ") || "–", className: "max-w-[200px] truncate" },
  { key: "products", header: "Products", cell: (r) => r.categories.join(", "), className: "max-w-[200px] truncate" },
  { key: "styles", header: "Style", cell: (r) => r.styles.join(", ") || "–", className: "max-w-[220px] truncate" },
  { key: "designer", header: "Designer", cell: (r) => (r.designers.length ? r.designers.join(", ") : r.designer ?? "–") },
  { key: "rev", header: "Rev", cell: (r) => (r.articleWise ? <ArticleRevs v={r.versions} />
    : r.type === "order" ? listPrintVersion(r) ?? "–" : r.rev || "–"), className: "tabular-nums" },
  { key: "backs", header: "Backs", cell: (r) => r.backs || "–", className: "tabular-nums" },
  { key: "sfs", header: "Shortfalls", cell: (r) => (r.shortfalls ? <b className="text-bad">{r.shortfalls}</b> : "–"), className: "tabular-nums" },
  // Spec 016, its own column (owner 2026-11-20): pieces held for a confirmation are not a shortfall.
  { key: "cfs", header: "Confirmations", cell: (r) => (r.confirmations ? <b className="text-warn">{r.confirmations}</b> : "–"), className: "tabular-nums" },
  { key: "updated", header: "Last update", cell: (r) => when(r.lastAction?.at ?? r.updatedAt) },
];

/**
 * An order's pieces (owner 2026-11-13): always the whole quantity, since a shortfall often takes only some parts of a
 * piece (its Back) while the rest moves on; "· ⚠ 2 incomplete" in red while pieces have parts out in an open shortfall.
 */
// Only the quantity in lists (owner 2026-11-13); what is out for redo shows in the order's panel.
// A partly shipped order (owner 2026-11-17): the pieces left, with how many of all went already.
const piecesCell = (r: RequestRow) => (r.shipped > 0 && r.at !== "done"
  // Only the pieces left (the Status column already says "Partially dispatched"); how many shipped on hover.
  ? <span title={`${r.shipped} of ${r.qty} shipped`}>{Math.max(0, r.qty - r.shipped)}</span>
  : r.qty);
const PIECES_COLUMN: Column<RequestRow> = { key: "pieces", header: "Pieces", cell: piecesCell, className: "tabular-nums" };

/**
 * A piece's held parts (owner 2026-11-20): its saved part when there is one; a confirmation saved without parts (before
 * 2026-11-20) holds the whole piece; older shortfall pieces name their parts at the end of the label.
 */
const pieceParts = (p: { label: string; part?: string | null }, code: string) =>
  (p.part != null ? p.part : isCfEntry(code) ? "" : splitPieceLabel(p.label).parts);
/** Whether a piece label ends with its parts: a saved part, or a shortfall's label; not an old confirmation's. */
const labelHasParts = (p: { part?: string | null }, code: string) => (p.part != null ? !!p.part : !isCfEntry(code));

/** The open (or, with `merged`, the merged) shortfalls' pieces, one row each, in the sheet's row order. */
const missingPieces = (sfs: StaffDetail["orderShortfalls"], status: "open" | "merged" = "open") => sfs.filter((s) => s.status === status).flatMap((s) =>
  (s.pieces.length ? s.pieces : [{ label: `${s.size} · ${s.article} · ${s.part}`, qty: s.qty, part: s.part }]).map((p) => ({ ...splitPieceLabel(p.label, labelHasParts(p, s.code)), parts: pieceParts(p, s.code), qty: p.qty, sf: s })))
  .sort((a, b) => Number(a.row) - Number(b.row));

/**
 * What a production stage should get of an order with parts out for redo (owner 2026-11-13: numbers alone confused),
 * in plain words: how many pieces come complete, which come without some parts, and what is not coming yet and where
 * it is. Anything fewer when counted is really missing, to report as a shortfall.
 */
function ExpectedPieces({ total, sfs, partsByItem }: { total: number; sfs: StaffDetail["orderShortfalls"]; partsByItem: Record<string, string[]> }) {
  const list = withParts(missingPieces(sfs), partsByItem);
  if (!list.length) return null;
  // One sheet piece split between shortfalls (owner 2026-11-18: some parts in each) counts once, with all its parts out.
  const byPiece = new Map<string, (typeof list)[number]>();
  list.forEach((p, i) => {
    const k = p.row && p.sf.itemId ? `${p.sf.itemId}|${p.row}` : `#${i}`;
    const o = byPiece.get(k);
    if (!o) { byPiece.set(k, p); return; }
    const all = (p.sf.itemId && partsByItem[p.sf.itemId]) || [];
    const out = [...new Set([...o.out, ...p.out])];
    byPiece.set(k, { ...o, out: all.length ? all.filter((x) => out.includes(x)) : out, whole: o.whole || p.whole || (all.length > 0 && all.every((x) => out.includes(x))) });
  });
  const pieces = [...byPiece.values()];
  const outQty = pieces.reduce((a, p) => a + p.qty, 0);
  // Pieces coming without some parts, by the parts missing (owner 2026-11-20: name them, not "some parts").
  const without = new Map<string, number>();
  for (const p of pieces.filter((x) => !x.whole)) without.set(p.out.join(", "), (without.get(p.out.join(", ")) ?? 0) + p.qty);
  const who = (p: (typeof list)[number]) => `#${p.row} · ${p.size} · ${p.piece}`;
  const line = "flex flex-wrap items-baseline gap-x-2 border-b border-dotted border-line py-1.5";
  // Shortfalls (red) and confirmations (on hold, yellow) apart (owner 2026-11-20); each piece says what is not coming.
  const group = (cf: boolean) => {
    const mine = list.filter((p) => isCfEntry(p.sf.code) === cf);
    if (!mine.length) return null;
    const tone = cf ? "text-warn" : "text-bad";
    return (
      <div className="flex flex-col">
        <h4 className={`m-0 mb-1 font-mono text-[11px] font-semibold uppercase tracking-[.08em] ${tone}`}>{cf ? "⏸ Confirmation · on hold" : "Shortfall"}</h4>
        {mine.map((p, k) => {
          const where = holderName(p.sf.at as SfHolder, p.sf.designer);
          return (
            <div key={k} className={line}>
              <b className={`w-10 text-right text-lg tabular-nums ${tone}`}>{p.qty}</b>
              <span>{p.whole
                ? <><b className={tone}>whole piece{p.qty > 1 ? "s" : ""}</b>{cf ? <> · waiting at {where}</> : <> · at {where}</>}</>
                // What is in it (owner 2026-11-20: "without Front" under Shortfall read as all but the Front).
                // Plain (owner 2026-11-20, option 1): the part and where it is; the heading says what it is.
                : <><b className={tone}>{p.out.join(", ")}</b>{cf ? <> · waiting at {where}</> : <> · at {where}</>}</>}</span>
              <span className="ml-auto text-sm text-muted">{who(p)} · {heldName(p.sf.code)}</span>
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col">
        <h4 className="m-0 mb-1 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-muted">You should receive</h4>
        <div className={line}><b className="w-10 text-right text-lg tabular-nums">{total - outQty}</b><span>pieces, complete</span></div>
        {/* One line only (owner 2026-11-20): which parts are missing is said below, per piece. */}
        {[...without].map(([parts, n]) => (
          <div key={parts} className={line}><b className="w-10 text-right text-lg tabular-nums">+{n}</b><span>piece{n > 1 ? "s" : ""} without <b>{parts}</b></span></div>
        ))}
      </div>
      {group(false)}
      {group(true)}
      <p className="m-0 text-xs text-muted">Counted fewer than this? Those are really missing: report them as a shortfall.</p>
    </section>
  );
}

/** Each piece's parts out, and whether that is all of them ("whole piece") or some ("Back only"). */
function withParts(list: ReturnType<typeof missingPieces>, partsByItem: Record<string, string[]>) {
  return list.map((p) => {
    const out = p.parts.split(",").map((x) => x.trim()).filter(Boolean);
    const all = (p.sf.itemId && partsByItem[p.sf.itemId]) || [];
    // Every part of the piece out (or no parts named): the whole piece.
    const whole = !out.length || (all.length > 0 && all.every((x) => out.includes(x)));
    return { ...p, whole, out };
  });
}

/**
 * The stage where a shortfall came back into the order sees it (owner 2026-11-13): "✓ Shortfall merged", what came
 * back and when, in the same look as "You should receive".
 */
function MergedHere({ total, sfs, stage, partsByItem }: { total: number; sfs: StaffDetail["orderShortfalls"]; stage: string; partsByItem: Record<string, string[]> }) {
  // Folded to one line until opened (owner 2026-11-21: one row per piece took a lot of room), as the tables below.
  const [open, setOpen] = useState(false);
  const list = withParts(missingPieces(sfs.filter((s) => s.at === stage), "merged"), partsByItem);
  if (!list.length) return null;
  const line = "flex flex-wrap items-baseline gap-x-2 border-b border-dotted border-line py-1.5";
  const pcs = list.reduce((a, p) => a + p.qty, 0);
  // The short codes only (C1, S2): the heading already says Confirmation / Shortfall.
  const codes = [...new Set(list.map((p) => /-([SC]\d+)$/.exec(p.sf.code)?.[1] ?? p.sf.code))].join(", ");
  // Nothing still out (owner 2026-11-21): say plainly that the whole order is here now.
  const allIn = !sfs.some((s) => s.status === "open");
  return (
    <section className="flex flex-col">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="mb-1 flex w-fit cursor-pointer flex-wrap items-baseline gap-x-2 p-0 text-left">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-ok">{open ? "▾" : "▸"} ✓ {heldTitle(list.map((p) => p.sf.code))} merged</span>
        <span className="text-xs text-muted">· {codes} · {pcs} pcs</span>
        {allIn && <span className="text-sm font-semibold text-ok">· You have All {total} pcs, with All parts</span>}
      </button>
      {open && list.map((p, k) => (
        <div key={k} className={line}>
          <b className="w-10 text-right text-lg text-ok tabular-nums">{p.qty}</b>
          <span><b>{p.whole ? `whole piece${p.qty > 1 ? "s" : ""}` : `${p.out.join(", ")} only`}</b>{p.sf.closedAt && <span className="text-muted"> · merged {dateTime(p.sf.closedAt)}</span>}</span>
          <span className="ml-auto text-sm text-muted">#{p.row} · {p.size} · {p.piece} · {heldName(p.sf.code)}</span>
        </div>
      ))}
    </section>
  );
}

/** The whole order's pieces (owner 2026-11-13); what is out for redo is said in "You should receive". */
function QtyHere({ total }: { total: number }) {
  return <>{total} pcs</>;
}

/** Order lists (Printing etc.): the test print Rev instead of a Rev (owner 2026-11-12), Print date first once printed. */
const ORDER_COLUMNS = (printed: boolean): Column<RequestRow>[] => [
  ...(printed ? [PRINTED_COLUMN] : []), ...COLUMNS.map((c) => (c.key === "rev" ? TP_REV_COLUMN : c))];

/** 11 Nov 2026, 3:02 pm (owner 2026-11-11: 12-hour time). */
const dateTime = (d: string | Date) => ampm(new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }));

/** Orders have no revisions, only test print Revs (owner 2026-11-12): "2 · ✓ approved", "–" without a test print. */
const tpRev = (r: { testPrint: string }, v: string | number | null) => (r.testPrint === "none" ? null : `${v ?? "–"}${r.testPrint === "approved" ? " · ✓ approved" : ""}`);
const TP_REV_COLUMN: Column<RequestRow> = { key: "rev", header: "Test print Rev", cell: (r) => tpRev(r, listPrintVersion(r)) ?? "–", className: "whitespace-nowrap tabular-nums" };

/** From Receiving on (owner 2026-11-12): the list starts with when the previous stage finished it. */
const prevDateColumn = (prev: Stage): Column<RequestRow> => ({
  key: "prevDone", header: `${STAGE_NAME[prev]} date`,
  cell: (r) => (r.doneAts?.[prev] ? dateTime(r.doneAts[prev]) : "–"), className: "whitespace-nowrap",
});

/** Camera's lists (owner 2026-11-13): when Cutting sent the test print to Camera, not when it was printed. */
const CAMERA_COLUMNS: Column<RequestRow>[] = [
  { key: "cutDone", header: "Cutting date", cell: (r) => (r.doneAts?.tp_at_camera ? dateTime(r.doneAts.tp_at_camera) : "–"), className: "whitespace-nowrap" },
  // New sample, or sent back for photos again (owner 2026-11-16: Camera must see why it came back).
  { key: "for", header: "For", cell: (r) => (r.at === "camera" && r.lastAction?.kind === "sent_back" && r.lastAction.toLabel === "Camera"
    ? <span className="bg-bad-soft px-1.5 py-px text-[10.5px] font-semibold text-bad">↩ Photos again</span> : r.at === "camera" ? "New photos" : "–") },
  ...ORDER_COLUMNS(false),
];

/** Production after Printing (owner 2026-11-11): the list starts with when it was printed. */
const PRINTED_COLUMN: Column<RequestRow> = { key: "printed", header: "Print date", cell: (r) => (r.printedAt ? dateTime(r.printedAt) : "–"), className: "whitespace-nowrap" };

/**
 * Transfer's list (owner 2026-11-11), like its panel: Print date, Order #, Priority, Deadline, Order type, Order name,
 * Customer, Quantity, Fabric, Categories, Products, Style & Cut.
 */
const TRANSFER_COLUMNS: Column<RequestRow>[] = [
  PRINTED_COLUMN,
  { key: "code", header: "Order #", cell: (r) => <>{r.code}<RushTag on={r.rush} /></>, code: true },
  { key: "priority", header: "Priority", cell: (r) => (r.rush ? "Rush" : "Normal") },
  { key: "deadline", header: "Deadline", cell: (r) => (r.neededBy ? dateText(r.neededBy) : "–"), className: "whitespace-nowrap" },
  // The tags as in everyone's list (owner 2026-11-11: plain text looked too simple).
  { key: "otype", header: "Order type", cell: (r) => <TypeTag r={r} /> },
  // Which file this is (owner 2026-11-11), as in Printing, so a second run is not taken for a duplicate.
  TP_REV_COLUMN,
  { key: "title", header: "Order name", cell: (r) => <>{r.title}<OldTag on={r.oldDesign} /><SampleTag on={r.sample} /></>, className: "min-w-[180px] max-w-[280px] truncate" },
  { key: "customer", header: "Customer", cell: (r) => r.customerName },
  { key: "qty", header: "Quantity", cell: piecesCell, className: "tabular-nums" },
  { key: "fabric", header: "Fabric", cell: (r) => r.fabrics.join(", ") || "–", className: "max-w-[200px] truncate" },
  { key: "groups", header: "Categories", cell: (r) => r.groups.join(", ") || "–", className: "max-w-[200px] truncate" },
  { key: "products", header: "Products", cell: (r) => r.categories.join(", "), className: "max-w-[200px] truncate" },
  { key: "styles", header: "Style & Cut", cell: (r) => r.styles.join(", ") || "–", className: "max-w-[240px] truncate" },
];

/**
 * Cutting's list (owner 2026-11-11): Transfer date, Order #, Priority, Deadline, Order type, Order name, QTY, Customer,
 * Fabric, Categories, Products, Style & Cut, Designers, Machines.
 */
const CUTTING_COLUMNS: Column<RequestRow>[] = (() => {
  const t = Object.fromEntries(TRANSFER_COLUMNS.map((c) => [c.key, c]));
  return [
    { key: "transferred", header: "Transfer date", cell: (r) => (r.transferredAt ? dateTime(r.transferredAt) : "–"), className: "whitespace-nowrap" },
    t.code, t.priority, t.deadline, t.otype, t.rev, t.title,
    { ...t.qty, header: "QTY" }, t.customer, t.fabric, t.groups, t.products, t.styles,
    { key: "designer", header: "Designers", cell: (r) => r.designer ?? "–" },
    { key: "machine", header: "Machines", cell: (r) => r.machine ?? "–", className: "whitespace-nowrap" },
  ];
})();

/**
 * Packed's list (owner 2026-11-17, like the old app): Order #, Customer, Deadline, Priority, Order name, Ready qty
 * (in the box), Shortfall qty (pieces out in open shortfalls), Balance qty (pieces not shipped yet = Ready + Shortfall), Categories, Products, Style & Cut, Fabrics.
 */
const PACKED_COLUMNS: Column<RequestRow>[] = (() => {
  const t = Object.fromEntries(TRANSFER_COLUMNS.map((c) => [c.key, c]));
  const own = Object.fromEntries(COLUMNS.map((c) => [c.key, c]));
  return [
    own.code, t.customer, t.deadline, t.priority, t.title,
    // Ready (in the box) + Shortfall (not here yet) = Balance (still to send) (owner 2026-11-18).
    { key: "ready", header: "Ready qty", cell: (r) => Math.max(0, r.qty - r.shipped - r.sfOpenQty - r.cfOpenQty), className: "tabular-nums" },
    { key: "sfQty", header: "Shortfall qty", cell: (r) => (r.sfOpenQty ? <b className="text-bad">{r.sfOpenQty}</b> : 0), className: "tabular-nums" },
    // Its own column (owner 2026-11-20): pieces held for a confirmation are not a shortfall.
    { key: "cfQty", header: "Confirmation qty", cell: (r) => (r.cfOpenQty ? <b className="text-warn">{r.cfOpenQty}</b> : 0), className: "tabular-nums" },
    { key: "balance", header: "Balance qty", cell: (r) => Math.max(0, r.qty - r.shipped), className: "tabular-nums" },
    t.groups, t.products, t.styles, { ...t.fabric, header: "Fabrics" },
  ];
})();

/** No data for it in the portal yet (owner 2026-11-14: the column is there, filled once its source exists). */
const NONE = () => "–";

/** Compensation of an order Admin added (owner 2026-11-14): "Discounted · 10%", "Redo", or – for none. */
const compensationText = (r: RequestRow) => r.compensation === "discounted"
  ? `Discounted · ${r.discountType === "percentage" ? `${Number(r.discount)}%` : Number(r.discount).toLocaleString()}`
  : r.compensation && r.compensation !== "none" ? r.compensation.charAt(0).toUpperCase() + r.compensation.slice(1) : "–";

/**
 * Admin's All Orders (owner 2026-11-14), the AppSheet columns in its order up to Related Shipment_Items.
 * No "Confusions" column (owner 2026-12-05): they have their own Confusion & Confirmation page.
 * Related Shipment_Items has nothing to come from yet.
 */
const ALL_ORDER_COLUMNS: Column<RequestRow>[] = (() => {
  const t = Object.fromEntries(TRANSFER_COLUMNS.map((c) => [c.key, c]));
  const p = (r: RequestRow) => r.lastPrint;
  // Order # with "1 of 3 · OR-n" and greyed when held, and the Status (⏳ On hold…) as in the other lists.
  const own = Object.fromEntries(COLUMNS.map((c) => [c.key, c]));
  return [
    // Order # first (owner 2026-11-14); Status right after it (owner 2026-11-23).
    own.code,
    own.status,
    { ...t.otype, header: "Order Type" },
    { key: "comments", header: "Order Comments", cell: (r) => r.notes || "–", className: "max-w-[240px] truncate" },
    { key: "odate", header: "Order Date", cell: (r) => dateTime(r.submittedAt), className: "whitespace-nowrap" },
    { ...t.customer, header: "Customer" },
    t.priority, t.deadline,
    { ...t.title, header: "Order Name" },
    t.qty,
    { ...t.fabric, header: "Fabrics", cell: (r) => r.plainFabrics.join(", ") || "–" },
    // Its own column (owner 2026-12-11): Normal or Neon/Fluorescent, as the customer chose; a mockup has none, so "–".
    { key: "ctype", header: "Color Type", cell: (r) => (r.type === "mockup" ? "–" : r.colorTypes.join(", ") || "–"), className: "whitespace-nowrap" },
    t.groups, t.products, t.styles,
    { key: "approved", header: "Date Of Approval", cell: (r) => (r.approvedAt ? dateTime(r.approvedAt) : "–"), className: "whitespace-nowrap" },
    { key: "designer", header: "Designers", cell: (r) => (r.designers.length ? r.designers.join(", ") : r.designer ?? "–") },
    { key: "machine", header: "Machines", cell: (r) => p(r)?.machine ?? r.machine ?? "–", className: "whitespace-nowrap" },
    { key: "assigned", header: "Assign to Print", cell: (r) => (r.assignedAt ? dateTime(r.assignedAt) : "–"), className: "whitespace-nowrap" },
    { key: "machineNo", header: "Machine #", cell: (r) => (p(r)?.machine_nos?.length ? [...p(r)!.machine_nos].sort((a, b) => a - b).join(", ") : "–"), className: "tabular-nums" },
    { key: "operator", header: "Operator Name", cell: (r) => p(r)?.operator ?? "–" },
    { ...PRINTED_COLUMN, header: "Print Date" },
    { key: "psize", header: "Print Size", cell: (r) => (p(r)?.print_size ? `${p(r)!.print_size}${p(r)!.size_unit ? ` ${p(r)!.size_unit}` : ""}` : "–"), className: "whitespace-nowrap" },
    // Where the order is now (it replaces "Now with" here, owner 2026-11-14); once sent, "✓ Shipped".
    { key: "dept", header: "Department", cell: (r) => (r.type === "order" && r.at === "done" ? <Pill tone="ok">✓ Shipped</Pill> : r.holders?.length ? <HolderLines groups={r.holders} compact /> : <StatusLine holder={r.at} name={nowWith(r.type, r.at, r.designer, r.sample)} />) },
    // Admin only (owner 2026-12-09): this part's own amount from the order's price summary, never the whole order's.
    { key: "amount", header: "Amount", cell: (r) => (r as RequestRow & { amount?: string }).amount ?? "–", className: "whitespace-nowrap text-right font-semibold tabular-nums" },
    // Kit (owner 2026-12-09, Admin only): "Single" or "KIT · OR-…" for Basketball / American Football / Soccer articles;
    // pairing is done from the side panel's top.
    { key: "kit", header: "Kit", cell: (r) => <KitCell kit={(r as RequestRow & { kit?: RowKit }).kit ?? null} /> },
    { key: "compensation", header: "Compensation", cell: (r) => compensationText(r) },
    { key: "shipItems", header: "Related Shipment_Items", cell: NONE },
  ];
})();


/**
 * Article-wise Rev (owner 2026-10-28): each article's version in brackets, "(2.2) (1.1) (1)" (a dot between them read
 * like a version), the first three with "+N"; all of them on hover.
 */
function ArticleRevs({ v }: { v: (string | null)[] }) {
  if (!v.some(Boolean)) return "–";
  const all = v.map((x, i) => `Article ${i + 1}: Rev ${x ?? "–"}`).join("\n");
  return (
    <span title={all} className="whitespace-nowrap">
      {v.slice(0, 3).map((x) => `(${x ?? "–"})`).join(" ")}{v.length > 3 && <span className="text-muted"> +{v.length - 3}</span>}
    </span>
  );
}

/** Test print or full order (owner 2026-11-06), as the Incharge and designers read it. */
const PRINT_LABEL: Record<RequestRow["testPrint"], string> = {
  none: "Full order · all sizes", needed: "Test print first · 1 size", printing: "Test print · printing 1 size",
  ready: "Test print done · photos", customer: "Test print · with the customer", approved: "Test print approved · all sizes now",
};

/** What Transfer filled in (owner 2026-11-12): the latest test print run and the latest full order run (all stay saved). */
function TransferredField({ runs }: { runs?: StaffDetail["transferRuns"] }) {
  // The latest test print run and the latest full order run, each on its own line (owner 2026-11-12: the order shows
  // where its test print went too).
  const tp = runs?.find((x) => x.testPrint);
  const full = runs?.find((x) => !x.testPrint);
  return (
    <>
      {tp && <F k="Test print transfer on">{transferRunText(tp)}</F>}
      {full && <F k="Transfer on">{transferRunText(full)}</F>}
    </>
  );
}

/** What Printing filled in (owner 2026-11-12): the latest test print run and the latest full order run (all stay saved). */
function PrintedField({ runs }: { runs?: StaffDetail["printRuns"] }) {
  const tp = runs?.find((x) => x.testPrint);
  const full = runs?.find((x) => !x.testPrint);
  return (
    <>
      {tp && <F k="Test print printed on">{printRunText(tp)}</F>}
      {full && <F k="Printed on">{printRunText(full)}</F>}
    </>
  );
}
/** An add-on's earlier order (owner 2026-11-17), next to its type, like a mockup's number: "· OR-1001-1". */
const AddonOf = ({ code }: { code?: string | null }) => (code ? <span className="ml-2 font-mono text-sm font-semibold">· {code}</span> : null);

/**
 * A production stage's order details (owner 2026-11-11), only these, in the owner's order. Transfer: Order #, Print
 * date, Order type, Customer, …; Cutting: Order #, Transfer date, Customer, Order type, … Then Order name, Priority,
 * Deadline, Quantity, Fabric, Categories, Products, Style & Cut. The date is when the stage before handed it on.
 */
function StageFields({ r, stage, tRuns, addonOf }: { r: RequestDetail; stage: "transfer" | "cutting"; tRuns?: StaffDetail["transferRuns"]; addonOf?: string | null }) {
  const [from, label] = stage === "transfer" ? ["Printing", "Print date"] : ["Transfer", "Transfer date"];
  const done = [...r.history].reverse().find((h) => isStageDone(h, from.toLowerCase()));
  const type = <F k="Order type"><TypeTag r={r} /><AddonOf code={addonOf} /></F>;
  const cust = <F k="Customer">{r.customerName}</F>;
  return (
    <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-4 text-[15px]">
      <F k="Order #"><span className="font-mono text-ok">{r.code}</span></F>
      <F k={label}>{done ? dateTime(done.at) : "–"}</F>
      {stage === "transfer" ? <>{type}{cust}</> : <>{cust}{type}</>}
      {/* Which file this is (owner 2026-11-11), as in Printing, so a second run is not taken for a duplicate. */}
      {r.testPrint !== "none" && <F k="Test print Rev">{tpRev(r, printVersion(r.files, r.history, r.rev))}</F>}
      <F k="Order name">{r.title}<OldTag on={r.oldDesign} /><SampleTag on={r.sample} /></F>
      <F k="Priority">{r.rush ? "Rush" : "Normal"}</F>
      <F k="Deadline"><DeadlineField r={r} admin={false} onDone={() => {}} /></F>
      <F k="Quantity"><QtyHere total={orderQty(r)} /></F>
      <F k="Fabric">{uniq(r.items.map((i) => (i.fabric ? `${i.fabric}${i.colorType === "neon" ? ` · ${colorLabel(i.colorType)} colors` : ""}` : ""))) || "–"}</F>
      <F k="Categories">{uniq(r.items.map((i) => i.group ?? "")) || "–"}</F>
      <F k="Products">{uniq(r.items.map((i) => i.categoryName))}</F>
      <F k="Style & Cut">{uniq(r.items.map((i) => i.style ?? "")) || "–"}</F>
      {/* Last in the details (owner 2026-11-12). Transfer sees only its own; Cutting none. */}
      {stage === "transfer" && <TransferredField runs={tRuns} />}
    </dl>
  );
}

/** "A, B" without repeats or blanks. */
const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))].join(", ");
/** 2026-11-18 → 18 Nov 2026. */
/** "Deadline changed · 2026-11-19 → 2026-11-17" as "Deadline changed · 19 Nov 2026 → 17 Nov 2026". */
const deadlineText = (h: { action: string; kind?: string | null; data?: HistoryData | null }) => {
  const c = deadlineChange(h);
  return c ? `Deadline changed · ${c.from ? dateText(c.from) : "none"} → ${dateText(c.to)}` : h.action;
};
const dateText = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/**
 * The order's machine, the designer's choice. Only the Checker can change it (owner 2026-11-11: not Admin), and not by
 * one slip: "Change" opens the dropdown with Save and Cancel.
 */
function MachineField({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const toast = useToast();
  const m = d.r.machine ?? "";
  const [editing, setEditing] = useState(false);
  const [pick, setPick] = useState(m);
  const [busy, setBusy] = useState(false);
  // The Checker and the Filing Incharge (owner 2026-11-12; only the Filing Incharge sees orders).
  const can = d.role === "checker" || d.role === "incharge";
  // Last time's machine (owner 2026-11-17): a different one is warned.
  const ref = d.machineRef;
  const warn = (x: string) => (ref && x && x !== ref.machine ? <Warn className="basis-full" label={ref.label} value={ref.machine} /> : null);
  if (!editing) {
    return (
      <span className="flex flex-wrap items-center gap-3">
        <span>{m || "Not chosen yet"}</span>
        {warn(m)}
        {/* The designer may leave it (owner 2026-11-12): then the Checker / Incharge chooses it. */}
        {can && <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-accent hover:underline"
          onClick={() => { setPick(m || ref?.machine || d.machines[0] || ""); setEditing(true); }}>{m ? "Change" : "Choose"}</button>}
      </span>
    );
  }
  async function save() {
    if (pick === m) return setEditing(false);
    setBusy(true);
    const res = await setOrderMachine({ code: d.r.code, machine: pick }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return toast(res.error);
    toast(`Machine changed to ${pick}`);
    setEditing(false);
    onDone();
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <Select aria-label="Machine" value={pick} disabled={busy} className="w-auto! py-1!" onChange={(e) => setPick(e.target.value)}>
        {/* Admin's list; a machine hidden since stays shown for this order. */}
        {[...new Set([...(m ? [m] : []), ...d.machines])].map((x) => <option key={x}>{x}</option>)}
      </Select>
      <Button small variant="primary" busy={busy} disabled={pick === m} onClick={() => void save()}>Save</Button>
      <Button small busy={busy} onClick={() => setEditing(false)}>Cancel</Button>
      {warn(pick)}
    </span>
  );
}

/** Designer files shown first (prototype `frontFiles`): pending revision, else the mockup sent/approved. */
function FrontFiles({ r, quiet = false, download, noPictures = false }: { r: RequestDetail; quiet?: boolean; download?: string;
  /** The Checker and Printing see only the print files, not the small artwork picture (owner 2026-11-12); Printing has the big approved mockup. */
  noPictures?: boolean }) {
  // An order's latest print files when none is waiting or sent (owner 2026-11-11: the Incharge could not find them).
  const rev = r.pendingRev ?? r.sentRev ?? (r.type === "order" && r.rev ? r.rev : null);
  const scope = r.type === "order" ? "print_rev" : "mockup_rev";
  // The test print's one-size file is done with once the customer approved the sample (owner 2026-11-07): it is not
  // shown here again; the all-sizes file takes its place when the designer submits it.
  const tpFileDone = r.type === "order" && !r.pendingRev && r.testPrint === "approved" && testPrintRounds(r.history).some((t) => t.fileRev === rev);
  const files = rev && !tpFileDone ? r.files.filter((f) => f.scope === scope && f.rev === rev && (!noPictures || f.provider === "share")) : [];
  // Nothing at all in that case (owner 2026-11-07), not even a message.
  if (tpFileDone) return null;
  if (!files.length) {
    // Orders: nothing until there are print files (owner 2026-11-11: "No print files yet" was not wanted).
    if (quiet || r.type === "order") return null;
    return <div className="rounded-lg border border-dashed border-line p-[18px] text-center text-muted">No mockup yet. The designer\u2019s files will show here.</div>;
  }
  const title = r.type === "order"
    // A full order's files have no Rev (owner 2026-11-20); a test print's file keeps its Rev.
    ? (r.pendingRev ? (inTestPrint(r.testPrint) ? `Print file Rev ${printVersion(r.files, r.history, r.pendingRev) ?? r.pendingRev}` : "Print files") + ` · by ${r.designer ?? ""} · waiting for review`
      // The file last sent was the test print's one size (owner 2026-11-07: "which pictures are these?").
      : testPrintRounds(r.history).some((t) => t.fileRev === rev) ? `Test print file · Rev ${printVersion(r.files, r.history, rev) ?? rev} · one size`
      : "Print files")
    : r.pendingRev ? `Mockup Rev ${r.pendingRev} · by ${r.designer ?? ""} · waiting for review` : r.at === "done" ? "Approved mockup" : "Mockup sent to customer";
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h4 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-accent">{title}</h4>
      <Gallery files={files} download={download} />
    </section>
  );
}

/** Prototype `.gal` of file tiles with captions. */
export function Gallery({ files: all, download }: { files: RequestDetail["files"]; download?: string }) {
  // An order's print files on the office server (owner 2026-11-07): no picture or link, the folder path instead.
  // Printing downloads only the ticked ones (owner 2026-11-16); the others stay on the server.
  const shared = all.filter((f) => f.provider === "share" && !(download && f.noPrint));
  const files = all.filter((f) => f.provider !== "share");
  return (
    <>
    {shared.length > 0 && <ShareFiles files={shared} download={download} />}
    {files.length > 0 && <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5">
      {files.map((f) => (
        <ImageLink key={f.id} href={f.url} name={f.name} mime={f.mime} className="m-0 block overflow-hidden rounded-lg border border-line bg-sunken">
          {f.mime.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(f.name)
            // eslint-disable-next-line @next/next/no-img-element -- signed storage URLs
            ? <img src={f.url} alt={f.name} className="block aspect-square w-full object-contain" />
            : <div className="grid aspect-square w-full place-items-center font-mono text-sm font-semibold text-muted">{f.name.split(".").pop()?.toUpperCase()}</div>}
          {/* Pictures have no file-name caption (owner 2026-11-03); other files keep it. */}
          {!(f.mime.startsWith("image/") || /\.(png|jpe?g|jfif|webp|gif|svg)$/i.test(f.name)) && <div className="truncate px-2 py-1.5 text-xs text-ink">{f.name}</div>}
        </ImageLink>
      ))}
    </div>}
    </>
  );
}

/** Prototype `orderSFSection`: the order's shortfalls with where each one is now. */
function OrderShortfalls({ list, confirmation = false }: { list: StaffDetail["orderShortfalls"]; confirmation?: boolean }) {
  // The same look as the sheet preview and "Pieces to redo" (owner 2026-11-13): one row per piece; the shortfall's
  // number, who made the mistake and where it is now on its first row.
  const th = "border-b border-line px-4 py-2 text-left font-bold whitespace-nowrap uppercase";
  const td = "border-b border-line px-4 py-2 align-top";
  return (
    <Sec title={`${confirmation ? "Confirmations" : "Shortfalls"} · ${list.length} · ${list.reduce((a, s) => a + s.qty, 0)} pcs`}>
      <div className="overflow-x-auto pb-2">
        <table className="w-full border-collapse text-xs">
          <thead><tr>
            <th className={th}>{confirmation ? "Confirmation" : "Shortfall"}</th><th className={`${th} text-muted`}>#</th><th className={th}>Size</th><th className={th}>Piece</th>
            <th className={th}>Parts</th><th className={th}>Qty</th>{!confirmation && <th className={th}>Mistake by</th>}<th className={th}>Status</th>
          </tr></thead>
          <tbody>{list.flatMap((s) => {
            // In the sheet's row order (#2 before #16).
            const pieces = s.pieces.length ? [...s.pieces].sort((a, b) => Number(splitPieceLabel(a.label).row) - Number(splitPieceLabel(b.label).row))
              : [{ label: `${s.size} · ${s.article} · ${s.part}`, qty: s.qty, part: s.part }];
            return pieces.map((p, k) => {
              const { row, size, piece } = splitPieceLabel(p.label, labelHasParts(p, s.code));
              // A confirmation's held parts too (owner 2026-11-20); none saved = the whole piece.
              const parts = pieceParts(p, s.code) || (confirmation ? "Whole piece" : "");
              const first = k === 0;
              const span = { rowSpan: pieces.length };
              return (
                // One table for both (owner 2026-11-13: a second "Missing parts" table was double): parts still out
                // (open) in red, merged ones muted.
                <tr key={`${s.code}-${p.label}`} className={s.status === "open" ? "" : "text-muted"}>
                  {first && <td {...span} className={`${td} font-mono font-semibold whitespace-nowrap`}>{s.code}</td>}
                  <td className={`${td} text-muted tabular-nums`}>{row}</td>
                  <td className={td}>{size}</td>
                  <td className={`${td} whitespace-pre`}>{piece}</td>
                  <td className={`${td} min-w-[140px] ${s.status === "open" ? `font-semibold ${confirmation ? "text-warn" : "text-bad"}` : ""}`}>{parts}</td>
                  <td className={`${td} tabular-nums`}>{p.qty}</td>
                  {first && !confirmation && <td {...span} className={`${td} whitespace-nowrap`}>{s.mistakeDept}{s.mistakeName && ` · ${s.mistakeName}`}</td>}
                  {first && <td {...span} className={td}>{s.status === "merged" ? <Pill tone="ok">Merged</Pill> : s.status === "moved" ? <Pill tone="prog">Moved</Pill>
                    : <Pill tone="bad">At {holderName(s.at as SfHolder, s.designer)}</Pill>}</td>}
                </tr>
              );
            });
          })}</tbody>
        </table>
      </div>
    </Sec>
  );
}

/**
 * Test print history (owner 2026-11-06): each sample as TP Rev n, newest first. A card like an article's (owner
 * 2026-11-07): its photos on the left (‹ ›, zoom), on the right what it is, when, and the customer's answer.
 */
function TestPrints({ rounds, files, history }: { rounds: TestPrintRound[]; files: StaffDetail["r"]["files"]; history: StaffDetail["r"]["history"] }) {
  const row = (k: string, v: React.ReactNode) => <><dt className="text-muted">{k}</dt><dd className="m-0 min-w-0">{v}</dd></>;
  const photosOf = (t: TestPrintRound) => [...tpPhotos(files, t.n)].sort((a, b) => Number(!!b.isMain) - Number(!!a.isMain));
  // How often the test print was sent back inside the team, all its Revs together (owner 2026-11-11: one total, only
  // the number, no files).
  // Only while it was a test print: backs on the full order after the customer approved it don't count.
  const approvedAt = history.findIndex((h) => kindOf(h) === "tp_approved");
  const backs = (approvedAt < 0 ? history : history.slice(0, approvedAt)).filter((h) => kindOf(h) === "sent_back").length;
  const pill = (t: TestPrintRound) => (t.result === "approved" ? <Pill tone="ok">✓ Approved{t.by === "Admin" ? " by phone" : ""}</Pill>
    : t.result === "changes" ? <Pill tone="bad">Changes asked</Pill> : <Pill tone="prog">Waiting</Pill>);
  /** One round's facts and the customer's words. */
  const facts = (t: TestPrintRound, n: number) => (
    <>
      <dl className="m-0 grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
        {t.fileRev && row("Print file", `Rev ${printVersion(files, history, t.fileRev)}`)}
        {row("Printed", when(t.sentAt))}
        {row("To customer", t.toCustomerAt ? when(t.toCustomerAt) : t.doneAt ? "Photos pending" : "In production")}
        {row("Photos", n || "–")}
        {t.result && row(t.result === "approved" ? "Approved by" : "Asked by", t.by ?? "Customer")}
      </dl>
      {t.note && <p className={`m-0 border-l-[3px] px-3 py-2 text-sm whitespace-pre-wrap ${t.result === "changes" ? "border-bad bg-bad-soft" : "border-line bg-sunken"}`}>{t.note}</p>}
    </>
  );
  // One card (owner 2026-11-11, like a mockup article): the newest test print, the earlier ones folded inside it.
  const [cur, ...older] = [...rounds].reverse();
  const curPhotos = photosOf(cur);
  return (
    <Sec title="Test print">
      <section aria-label={`Test print Rev ${cur.n}`} className="flex flex-col overflow-hidden border border-line bg-surface">
        <div className="grid grid-cols-[220px_minmax(0,1fr)] max-sm:grid-cols-1">
          <PicBox pics={curPhotos} label={`Test print Rev ${cur.n}`} />
          <div className="flex min-w-0 flex-col gap-3 p-4 max-sm:p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="flex flex-col">
                <b>Test print Rev {cur.n}</b>
                <span className="text-xs text-muted">One size printed as a sample · sent back {backs} time{backs === 1 ? "" : "s"} in all</span>
              </span>
              {pill(cur)}
            </div>
            {facts(cur, curPhotos.length)}
          </div>
        </div>
        {older.length > 0 && (
          <details className="group border-t border-line">
            <summary className="cursor-pointer list-none px-4 py-2 text-xs font-semibold text-muted">
              <span className="group-open:hidden">▶</span><span className="hidden group-open:inline">▼</span> Test print revisions ({older.length})
            </summary>
            <ol className="m-0 flex list-none flex-col gap-1.5 px-3 pb-3">
              {older.map((t) => {
                const ph = photosOf(t);
                return (
                  <li key={t.n}>
                    <details className="group/rev border border-line bg-sunken/40">
                      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-2.5 py-1.5 text-xs">
                        <span className="text-muted"><span className="group-open/rev:hidden">▶</span><span className="hidden group-open/rev:inline">▼</span></span>
                        <b>Test print Rev {t.n}</b>
                        <span className="text-muted">{when(t.sentAt)}</span>
                        <span className="ml-auto">{pill(t)}</span>
                      </summary>
                      <div className="grid grid-cols-[160px_minmax(0,1fr)] gap-3 p-2.5 max-sm:grid-cols-1">
                        <PicBox pics={ph} label={`Test print Rev ${t.n}`} />
                        <div className="flex min-w-0 flex-col gap-2">{facts(t, ph.length)}</div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </details>
        )}
      </section>
    </Sec>
  );
}

/** Prototype `idetail` for a mockup request. */
function Detail({ d, chat, onDone, allOrdersRow, ordersPage = false }: { d: StaffDetail; chat: string | null; onDone: () => void;
  /** Admin's All Orders page (owner 2026-11-16): the deadline can change there at any stage. */
  ordersPage?: boolean;
  /** Admin's All Orders (owner 2026-11-14): the panel's details are that list's columns, in its order. */
  allOrdersRow?: RequestRow }) {
  const r = d.r;
  const assign = useAssignCards(d, onDone);
  const panel = usePanelWork(d, onDone);
  const withWork = r.type === "mockup" && !!r.articleWise && r.rev > 0;
  // Product card files show on the cards; this list keeps design files of requests sent before spec 011.
  const customerFiles = r.files.filter((f) => f.scope === "design" || (f.scope === "item" && r.type === "order"));
  // Test print rounds, "TP Rev n" (owner 2026-11-06).
  const tp = r.type === "order" ? testPrintRounds(r.history) : [];
  // Printing, Transfer and Cutting see only what they need (owner 2026-11-11): no test prints, customer files or history.
  // Every production stage and Camera (owner 2026-11-12: Receiving and after too): the big approved mockup, no test
  // print or customer files cards.
  const lean = isStage(d.role as never) || d.role === "camera";
  // Admin on an order in production (owner 2026-11-12): the same panel as that stage (big approved mockup, no server
  // folder or small picture, no mockup / test print / customer files cards, no chats); Admin keeps the history.
  const asStage = lean || (d.role === "admin" && r.type === "order" && isStage(r.at as never));
  // Whose panel this looks like: Admin on a production order sees exactly that stage's (owner 2026-11-12: "baki khud
  // diff dekh lo"); the actions stay Admin's.
  const view = d.role === "admin" && asStage ? (r.at as string) : d.role;
  // Receiving and the stages after it (owner 2026-11-12).
  const afterCutting = isStage(view as never) && STAGES.indexOf(view as Stage) > STAGES.indexOf("cutting");
  return (
    <>
      {/* Kit pairing on top (owner 2026-12-09, Admin's All Orders / Inbox; opens a second side panel). */}
      {d.kit && <KitBar key={r.code} code={r.code} initial={d.kit} />}
      {d.role === "camera" && <RetakeNote r={r} />}
      {/* Designer pictures show in the chats (with the move that sent them); production has no chat, so it keeps them here. */}
      {/* Printing downloads the print files to its PC (owner 2026-11-11), as "<order> - <customer>". */}
      {/* Transfer (owner 2026-11-11): no print files, only the approved mockup below. */}
      {(d.channels.length === 0 || view === "printing") && !r.articleWise && (!asStage || view === "printing") && <FrontFiles r={r} noPictures={view === "checker" || view === "printing"} download={view === "printing" && r.type === "order"
        // A test print's folder says so (owner 2026-11-11), so the full order's files later don't overwrite it.
        ? `${r.code} - ${r.customerName}${inTestPrint(r.testPrint) ? " - Test print" : ""}` : undefined} />}
      {asStage && r.type === "order" && <ApprovedMockup r={r} />}
      {/* Right under the picture, first thing to read (owner 2026-11-13): what to receive when parts are out for redo.
          Production gets this; the Shortfalls table further down is for Admin and the filing team. */}
      {asStage && r.type === "order" && <ExpectedPieces total={orderQty(r)} sfs={d.orderShortfalls} partsByItem={d.partsByItem} />}
      {asStage && r.type === "order" && <MergedHere total={orderQty(r)} sfs={d.orderShortfalls} stage={isStage(view as never) ? view : r.at} partsByItem={d.partsByItem} />}
      {/* Orders (owner 2026-11-11): the chat only says "N print files on the local server", so the folder path to open
          them shows here too (a test print has no artwork picture); nothing when there are no files yet. */}
      {d.channels.length > 0 && r.type === "order" && !asStage && <FrontFiles r={r} quiet noPictures={d.role === "checker"} />}
      {/* Article-wise mockups (013): every article with where it is; ✓ / ↩ on the ones waiting for this person. */}
      {/* Article-wise mockups (owner 2026-11-03): each article's designer pictures and ✓ / ↩ are inside its card below. */}
      {/* Transfer and Cutting (owner 2026-11-11): exactly these fields, in this order, nothing else. */}
      {allOrdersRow ? (
        <dl className="m-0 grid grid-cols-[170px_minmax(0,1fr)] gap-x-5 gap-y-4 text-[15px]">
          {/* All Orders (owner 2026-11-16): Admin changes the deadline here, at any stage. */}
          {ALL_ORDER_COLUMNS.map((c) => <F key={c.key} k={c.header}><span className="whitespace-normal">{c.key === "deadline"
            ? <DeadlineField r={r} admin={d.role === "admin" && (ordersPage || r.at === "admin")} onDone={onDone} /> : c.cell(allOrdersRow)}</span></F>)}
          {/* Proof of where it ran (owner 2026-11-20): the test print and the full order, on Printing and on Transfer. */}
          <PrintedField runs={d.printRuns} />
          <TransferredField runs={d.transferRuns} />
        </dl>
      ) : (view === "transfer" || view === "cutting") && r.type === "order" ? <StageFields r={r} stage={view} tRuns={d.transferRuns} addonOf={d.addonOf} /> : (
      <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-4 text-[15px]">
        <F k="Order #"><span className="font-mono text-ok">{r.code}</span></F>
        {/* From Receiving on, when the previous stage finished it (owner 2026-11-12). */}
        {r.type === "order" && isStage(view as never) && (() => {
          const prev = prevStage(view as Stage);
          const done = prev ? [...r.history].reverse().find((h) => isStageDone(h, prev)) : null;
          return prev && prev !== "printing" && prev !== "transfer" ? <F k={`${STAGE_NAME[prev]} date`}>{done ? dateTime(done.at) : "–"}</F> : null;
        })()}
        {/* The print machine (owner 2026-11-11): the designer's choice; only the Checker can change it here. */}
        {/* Only once the designer chose it with the files (owner 2026-11-11: not at the start). */}
        {r.type === "order" && (r.machine || d.role === "checker" || d.role === "incharge") && <F k="Machine"><MachineField d={d} onDone={onDone} /></F>}
        <F k="Type"><TypeTag r={r} /></F>
        {/* An add-on (owner 2026-11-23): the earlier order it repeats, above From mockup; the Filing team gets the
            folder its files went to (server or USB) behind a link. */}
        {d.addonOf && (
          <F k="From order">
            {d.lastFiles ? (
              <details>
                <summary className="cursor-pointer"><span className="font-mono">{d.addonOf}</span> <span className="text-[13px] font-semibold text-accent">· Files path</span></summary>
                <div className="mt-1.5"><PathLine path={d.lastFiles.path} /></div>
              </details>
            ) : <span className="font-mono">{d.addonOf}</span>}
          </F>
        )}
        {r.type === "order" && r.items.some((it) => it.sourceItemId && r.sourceNo?.[it.sourceItemId]) ? (
          // Owner 2026-11-06: say which article of the mockup this order is, not only the MR.
          <F k="From mockup">
            <span className="flex flex-col">{r.items.map((it) => (
              <span key={it.id}>{it.mockupCode} · Article {it.sourceItemId ? r.sourceNo?.[it.sourceItemId] ?? "?" : "?"} · <span className="text-muted">{it.categoryName}</span></span>
            ))}</span>
          </F>
        ) : r.parentCodes.length > 0 && <F k="From mockup">{r.parentCodes.join(", ")}</F>}
        {/* An add-on (owner 2026-11-23): the earlier order it repeats, on its own line under From mockup. */}
        {r.type === "order" && r.started && <F k="Print">{PRINT_LABEL[r.testPrint]}</F>}
        {/* Orders: Rush or Normal (owner 2026-11-10); a date only on orders placed before. */}
        {/* Orders (owner 2026-11-11): Priority (the customer's Rush / Normal) and the Deadline date Admin picked. */}
        {r.type === "order" ? (
          <>
            <F k="Priority">{r.rush ? "Rush" : "Normal"}</F>
            {/* Elsewhere only while the order is with Admin (the Inbox); not on the production pages (owner 2026-11-16). */}
            <F k="Deadline"><DeadlineField r={r} admin={d.role === "admin" && r.at === "admin"} onDone={onDone} /></F>
            {/* When Printing handed it on (owner 2026-11-11: Transfer sees the print date), the latest time. */}
            {(() => {
              const printed = [...r.history].reverse().find((h) => isStageDone(h, "printing"));
              // Not for the stages (owner 2026-11-13: Receiving saw the print date); they see the stage before's date.
              return printed && !isStage(view as never) ? <F k="Print date">{dateTime(printed.at)}</F> : null;
            })()}
          </>
        ) : r.neededBy && <F k="Needed by">{r.neededBy}</F>}
        <F k="Order name">{r.title}<OldTag on={r.oldDesign} /><SampleTag on={r.sample} /></F>
        <F k="Customer">{r.customerName}</F>
        <F k="Submitted">{when(r.submittedAt)}</F>
        {r.type === "mockup" && r.articleWise ? (
          <>
            <F k="In">
              <HolderLines groups={articleHolders(r.items, Object.fromEntries(r.team.map((t) => [t.id, t.name])))}
                title={(n) => itemTitle(r.items, r.items[n - 1]?.id ?? "")} />
            </F>
            <F k="Designers">{r.team.length ? r.team.map((t) => t.name).join(", ") : "–"}</F>
          </>
        ) : (
          <>
            <F k="In"><StatusLine holder={r.at} name={nowWith(r.type, r.at, r.designer, r.sample)} /></F>
            <F k="Designer">{r.designer ?? "–"}</F>
          </>
        )}
        {/* Article-wise: each article has its own version, no request-wide number. */}
        {r.articleWise
          // One line per article, like Sent back (owner 2026-11-12): "A1 · Rev 0".
          ? <F k="Rev"><span className="flex flex-col">{r.items.map((it, i) => {
            const v = articleVersion(r.files, r.history, it.id, r.rev);
            // The customer asked for changes (owner 2026-11-12): the next Rev shows at once, one wording wherever it is.
            const next = v !== null && it.stage !== "approved" ? nextVersionOf(r.files, r.history, it.id) : null;
            return (
              <span key={it.id}>A{i + 1} · <b>Rev {v ?? "–"}</b>
                {next && next !== v && <span className="text-muted"> → <b className="text-ink">Rev {next}</b> (changes asked)</span>}</span>
            );
          })}</span></F>
          // Not from Receiving on (owner 2026-11-12): Test print Rev, Sent back and how it was printed are the office's.
          : r.type === "order" && r.testPrint !== "none" && !afterCutting
          ? <F k="Test print Rev">{tpRev(r, printVersion(r.files, r.history, r.rev))}</F>
          : r.type === "order" ? null : <F k="Revision">{r.rev ? `Rev ${r.rev}` : "–"}</F>}
        {/* Article-wise: backs per article and designer, not one total (owner 2026-11-12). */}
        {r.type === "mockup" && r.articleWise
          ? (() => {
            const rows = sentBackByDesigner(r.items, r.files, r.history);
            return rows.length ? (
              <F k="Sent back">
                <span className="flex flex-col">
                  {rows.map((x) => (
                    <span key={`${x.n}:${x.designerId}`}>A{x.n} · <b className={x.backs ? "text-bad" : ""}>{x.backs}</b> · {r.team.find((t) => t.id === x.designerId)?.name ?? "–"}</span>
                  ))}
                </span>
              </F>
            ) : null;
          })()
          : afterCutting ? null : <F k="Sent back"><span className={r.backs ? "text-bad" : ""}>{r.backs} time{r.backs === 1 ? "" : "s"}</span></F>}
        {r.customerChanges > 0 && <F k="Customer changes">{r.customerChanges}</F>}
        {d.orderShortfalls.some((s) => !isCfEntry(s.code)) && (() => {
          const sfs = d.orderShortfalls.filter((s) => !isCfEntry(s.code));
          return <F k="Shortfalls"><b className="text-bad">{sfs.length}</b> · {[...new Set(sfs.map((s) => s.mistakeDept))].join(", ")}</F>;
        })()}
        {d.orderShortfalls.some((s) => isCfEntry(s.code)) && (
          <F k="Confirmations"><b className="text-warn">{d.orderShortfalls.filter((s) => isCfEntry(s.code)).length}</b> · pieces waiting for an answer</F>
        )}
        {r.type === "order" ? (
          // What Printing needs (owner 2026-11-11), in their order: Quantity, Fabric, Categories, Products, Style & Cut.
          <>
            <F k="Quantity"><QtyHere total={orderQty(r)} /></F>
            <F k="Fabric">{uniq(r.items.map((i) => (i.fabric ? `${i.fabric}${i.colorType === "neon" ? ` · ${colorLabel(i.colorType)} colors` : ""}` : ""))) || "–"}</F>
            <F k="Categories">{uniq(r.items.map((i) => i.group ?? "")) || "–"}</F>
            <F k="Products">{uniq(r.items.map((i) => i.categoryName))}</F>
            <F k="Style & Cut">{uniq(r.items.map((i) => i.style ?? "")) || "–"}</F>
          </>
        ) : (
          <>
            <F k="Categories">{r.items.map((i) => i.categoryName).join(", ")}</F>
            {/* Each article's style, in the same order (owner 2026-11-07). */}
            {r.items.some((i) => i.style) && <F k="Style">{r.items.map((i) => i.style || "–").join(", ")}</F>}
          </>
        )}
        {/* Stands out so no one misses it (owner 2026-11-12): red megaphone and bold red text. Not for production
            (owner 2026-11-13). */}
        {!lean && <F k="Customer notes">{r.notes?.trim() ? (
          <span className="flex items-start gap-1 font-bold text-bad">
            <FaBullhorn aria-hidden className="mt-0.5 size-[17px] shrink-0" />
            <span className="whitespace-pre-wrap">{r.notes}</span>
          </span>
        ) : "–"}</F>}
        {/* The latest note a hand-over sent to the viewer (owner 2026-11-12), so it is read here, not only in the chats. */}
        {(() => {
          const n = noteForYou(r.history, { role: view, meId: d.meId, myName: r.team.find((t) => t.id === d.meId)?.name }, r.notes ?? "");
          return n ? (
            <F k="Note for you">
              <span className="flex items-start gap-1 font-bold text-bad">
                <FaBullhorn aria-hidden className="mt-0.5 size-[17px] shrink-0" />
                <span className="whitespace-pre-wrap">{n.note}<span className="font-normal text-muted"> — {n.fromLabel}</span></span>
              </span>
            </F>
          ) : null;
        })()}
        {/* Last in the details (owner 2026-11-12). Printing sees only its own; Admin and the team see both. */}
        {!afterCutting && <PrintedField runs={d.printRuns} />}
        {view !== "printing" && !afterCutting && <TransferredField runs={d.transferRuns} />}
      </dl>
      )}
      {/* 014: a held part says why it waits; Admin can cancel it. */}
      {r.at === "hold" && r.hold && <HoldBanner hold={r.hold} code={r.code} staff canCancel={d.role === "admin"} onDone={onDone} />}
      {/* 014: a packed part waits for the order's other parts; Admin can send the packed ones now. */}
      {r.at === "packing" && r.packedAt && r.groupCode && (
        <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-l-[3px] border-ok bg-ok-soft px-3 py-2.5 text-sm">
          <span className="min-w-0 flex-1"><b>Packed</b> · goes to Shipment together with the other articles of {r.groupCode}</span>
        </div>
      )}
      {/* Not for the production stages and Camera (owner 2026-11-11: Printing, Stitching, Camera… don't get this section). */}
      {r.type === "order" ? (asStage ? null : <Sec title={`Mockups · ${r.items.length}`}><OrderItems r={r} download={d.canDownload && r.sheets.length ? `/api/orders/${r.code}/excel` : undefined}
        sfRows={d.sfRows} noFiles={false} /></Sec>)
        // A sample before Admin approved it (spec 020): no articles yet.
        : r.sample && r.items.length === 0 ? <Sec title="Articles · 0">
          {d.role === "admin" && r.at === "admin" ? <SampleDecision code={r.code} notes={r.notes ?? ""} onDone={onDone}
            refs={r.files.filter((f) => f.scope === "design").map((f) => ({ id: f.id, name: f.name, mime: f.mime, url: f.url }))} />
            : r.at === "cancelled" ? <p className="m-0 text-sm"><b>Declined</b>{declineReason(r.history) ? <> · {declineReason(r.history)}</> : null}</p>
            : <p className="m-0 text-sm text-muted">No articles yet. Admin picks the products when approving the sample.</p>}
        </Sec>
        : <Sec title={`Articles · ${r.items.length}`}>
          <ProductCards items={r.items} files={r.files} docs={d.itemDocs} actions={assign.actions} headAction={assign.headAction} showStage={r.articleWise}
            mine={d.role === "designer" && r.articleWise ? r.items.filter((it) => it.designerId === d.meId).map((it) => it.id) : undefined}
            // Admin: articles with a customer's change request (owner 2026-11-05) or waiting for the Admin's review
            // (owner 2026-11-07), also a new request with the Admin, are open as soon as the panel opens.
            startOpen={d.role === "admin" ? r.items.filter((it) => it.changeReqRev !== null || !!articleTurn(d, it)
              || (r.articleWise ? it.stage === "admin" : r.at === "admin")).map((it) => it.id)
              // Incharge (owner 2026-11-07): only the articles waiting for their review open; the rest stay closed.
              : d.role === "incharge" ? r.items.filter((it) => !!articleTurn(d, it)).map((it) => it.id) : undefined}
            work={withWork ? panel.work : undefined} names={Object.fromEntries(r.team.map((t) => [t.id, t.name]))} />
          {withWork && panel.bar}
          {assign.on && assign.extra}
        </Sec>}
      {/* Not for Printing (owner 2026-11-11): they print, the samples' history is for the office. */}
      {/* Camera sees the photos it saved too (owner 2026-11-16). */}
      {tp.length > 0 && (!asStage || d.role === "camera") && <TestPrints rounds={tp} files={r.files} history={r.history} />}
      {/* Spec 016: confirmation entries in their own table, never called shortfalls (owner 2026-11-19). */}
      {!lean && d.orderShortfalls.some((s) => !isCfEntry(s.code)) && <OrderShortfalls list={d.orderShortfalls.filter((s) => !isCfEntry(s.code))} />}
      {!lean && d.orderShortfalls.some((s) => isCfEntry(s.code)) && <OrderShortfalls confirmation list={d.orderShortfalls.filter((s) => isCfEntry(s.code))} />}
      {/* Not for Printing (owner 2026-11-11). */}
      {!asStage && (
      // A sample's reference pictures are what it is about (spec 020): open at once.
      <details open={r.sample}>
        <summary className="cursor-pointer text-[13px] font-semibold text-accent">Customer files · {customerFiles.length}</summary>
        <div className="mt-2.5 flex flex-col gap-2.5">
          {r.designs.map((g) => {
            const files = r.files.filter((f) => f.scope === "design" && f.designKey === g.key);
            return files.length ? (
              <div key={g.id} className="flex flex-col gap-1.5">
                <span><DesignChip k={g.key} />{g.label && <span className="text-xs text-muted"> {g.label}</span>}</span>
                <div className="flex flex-wrap gap-2">{files.map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url} />)}</div>
              </div>
            ) : null;
          })}
          {/* A sample's article pictures are Admin's picks from the reference pictures above (spec 020): on the article cards, not again here. */}
          {!r.sample && r.items.map((it) => {
            const files = r.files.filter((f) => f.scope === "item" && f.itemId === it.id);
            return files.length ? (
              <div key={it.id} className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">{it.categoryName} only</span>
                <div className="flex flex-wrap gap-2">{files.map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url} />)}</div>
              </div>
            ) : null;
          })}
          {customerFiles.length === 0 && <span className="text-xs text-muted">No customer files</span>}
        </div>
      </details>
      )}
      {/* No "Your action" box (owner 2026-11-07): those moves are buttons next to the panel title (ProduceTop, SubmitTop). */}
      {/* One tab per person; moves to that person sit next to Send in their tab. */}
      {/* No chats on an order in production for Admin either (owner 2026-11-12), like the stages. */}
      {!asStage && <ChatPanel key={`${d.r.code}:${chat ?? ""}`} d={d} initial={chat} onDone={onDone} />}
      {/* Not for Printing (owner 2026-11-11). Admin only, closed at first (owner 2026-11-17). */}
      {!lean && d.role === "admin" && (() => {
        // Deadline changes only for Admin (owner 2026-11-16): the teams see just the newest date, never the old ones.
        const steps = d.role === "admin" ? r.history : r.history.filter((h) => h.toLabel !== "Deadline");
        return (
      <details>
        <summary className="cursor-pointer text-[13px] font-semibold text-accent">History · {steps.length} steps · sent back {r.backs}×</summary>
        <table className="mt-2.5 w-full border-collapse text-xs">
          <thead><tr>{["When", "From → To", "Action", "Rev", "Note"].map((h) => <th key={h} className="border-b border-line px-2 py-1.5 text-left font-bold uppercase">{h}</th>)}</tr></thead>
          <tbody>{[...steps].reverse().map((h) => (
            <tr key={h.id} className={["sent_back", "customer_changes", "change_requested", "tp_change_requested"].includes(kindOf(h)) ? "[&>td]:bg-bad-soft" : ""}>
              <td className="border-b border-line px-2 py-1.5 font-mono">{when(h.at)}</td>
              <td className="border-b border-line px-2 py-1.5">{h.fromLabel} → {h.toLabel}</td>
              {/* Article-wise: no request-wide revision number; a step on one article names it and its version. */}
              <td className="border-b border-line px-2 py-1.5">
                {h.itemId ? `Article ${r.items.findIndex((i) => i.id === h.itemId) + 1} · ` : ""}
                {r.articleWise && kindOf(h) === "rev_submitted" ? "Submitted" : deadlineText(h)}
              </td>
              <td className="border-b border-line px-2 py-1.5 font-mono">
                {r.articleWise ? (h.itemId ? articleVersion(r.files, r.history, h.itemId, h.rev) ?? "–" : "–") : h.rev ? `R${h.rev}` : "–"}
              </td>
              <td className="border-b border-line px-2 py-1.5 whitespace-pre-wrap">{h.note || <span className="text-muted">–</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </details>
        );
      })()}
    </>
  );
}

type Flt = "all" | "mockup" | "order" | "hold" | "tp" | "normal" | "rush" | "shortfall" | "conf" | "cfs";
/** A chip as the server's list filter ("⏳ On hold" = order parts on hold; Test print; Normal / Rush orders). */
const flt2 = (f: Flt) => (f === "all" || f === "shortfall" || f === "cfs" ? {} : f === "conf" ? { conf: true } : f === "hold" ? { type: "order" as const, hold: true } : f === "tp" ? { type: "order" as const, tp: true }
  : f === "normal" || f === "rush" ? { type: "order" as const, rush: f === "rush" } : f === "order" ? { type: "order" as const, tp: false } : { type: f });
/** The same chip in the browser (the Inbox has every row here). */
const fltOk = (f: Flt, r: RequestRow) => f === "all" || f === "shortfall" || f === "cfs" || (f === "conf" ? !!r.cfHolder : f === "hold" ? r.at === "hold" : f === "tp" ? r.type === "order" && inTestPrint(r.testPrint)
  : f === "normal" || f === "rush" ? r.type === "order" && r.rush === (f === "rush")
  // Orders (owner 2026-11-19): a running test print is not an order yet; it is under Test print only.
  : f === "order" ? r.type === "order" && !inTestPrint(r.testPrint) && !r.cfWhole : r.type === f);

/** Prototype `ws`: filter chips (All / Mockups / Orders), search, table and right detail panel. */
/** "🖨 Job sheet" on an order for the filing team and Admin (owner 2026-11-13): opens the sheet to print in a new tab. */
function PrintJobSheet({ d }: { d: StaffDetail }) {
  // Not while it is a test print (owner 2026-11-16): a test print has no job sheet; it shows again once approved.
  if (d.r.type !== "order" || inTestPrint(d.r.testPrint) || !mayPrintJobSheet(d.role, d.dept ?? null)) return null;
  return (
    <a href={`/print/${encodeURIComponent(d.r.code)}`} target="_blank" rel="noreferrer" title="Mockup and artwork on page 1, the size sheet on page 2"
      className={buttonClass("default", true, "!py-2")}>🖨 Job sheet</a>
  );
}

/**
 * Spec 019 (FR-004a, T041a/T042): a search with no internet. Admin's device keeps every order's summary, so it finds any
 * order; other accounts search what is on the screen, and are told the rest needs internet.
 */
function OfflineSearch({ q }: { q: string }) {
  const [found, setFound] = useState<{ q: string; rows: OrderSummary[] } | null>(null);
  useEffect(() => {
    let live = true;
    void searchOrderSummaries(q).then((rows) => { if (live) setFound({ q, rows }); }).catch(() => undefined);
    return () => { live = false; };
  }, [q]);
  const rows = found?.q === q ? found.rows : [];
  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-line bg-sunken px-3 py-2 text-[13px]">
      <b>No internet connection · {rows.length ? `${rows.length} saved order${rows.length === 1 ? "" : "s"} match` : "search needs internet"}</b>
      {rows.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {rows.map((o) => (
            <li key={o.code} className="flex flex-wrap gap-x-2">
              <span className="font-mono font-semibold text-ok">{o.code}</span><span>{o.customer}</span><span className="text-muted">{o.article} · {o.at}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


export function WorkList({ rows, empty, paging, only, ordersOnly = false, stage, prodStage, camera = false, fit = false, allOrders = false, add, shortfalls, confirmations }: {
  /**
   * The Inbox's confirmations with me now (owner 2026-11-20): a chip, and on All under the orders (and shortfalls),
   * like the shortfalls.
   */
  confirmations?: { count: number; list: React.ReactNode; fit: React.ReactNode };
  /**
   * Filing Incharge's Inbox (owner 2026-11-18): a "Shortfall" chip, and on All the open shortfalls under the list.
   * `list` is the full shortfall list (the chip), `fit` the one as tall as its rows (under All).
   */
  shortfalls?: { count: number; list: React.ReactNode; fit: React.ReactNode };
  /** The list's own kind (a department's pages): the other kind's chips show only when it has some. */
  only?: "mockup" | "order";
  /** Camera's pages: "Cutting date" first (owner 2026-11-13). */
  camera?: boolean;
  /** Admin's All Orders (owner 2026-11-14): the AppSheet columns and "+ Add Order". */
  allOrders?: boolean;
  /** All Orders / Mockups: the "+ Add …" button's name ("Add Order", "Add Mockup"). */
  add?: string;
  /** As tall as its rows (a stage's All tab, its shortfalls under it). */
  fit?: boolean;
  rows: RequestRow[]; empty: string;
  /** The viewer's production stage: from Receiving on, the list starts with the previous stage's date (owner 2026-11-12). */
  prodStage?: Stage;
  /** Transfer and Cutting (owner 2026-11-11): their own columns. */
  stage?: "transfer" | "cutting";
  /** Production stages (owner 2026-11-07): mockups never come to them, so no All / Mockups / Orders chips. */
  ordersOnly?: boolean;
  /**
   * Server paging (owner 2026-10-27: 100 at a time): `rows` is the first page of `page`; scrolling, search and the
   * Mockups/Orders chips load from the server. Without it (the Inbox) every row is here and filtered in the browser.
   */
  paging?: { page: string; total: number; counts: RequestPage["counts"] };
}) {
  const toast = useToast();
  const [flt, setFlt] = useState<Flt>("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [detail, setDetail] = useState<StaffDetail | null>(null);
  // Why the panel could not load (network / server error, or not viewable here), so it never spins forever.
  const [failed, setFailed] = useState<{ code: string; why: "error" | "gone" } | null>(null);
  const [version, setVersion] = useState(0);

  // ---- Server paging: `data` is the list for the current search / chip (null = the first page the page sent).
  const [data, setData] = useState<RequestPage | null>(null);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const view: RequestPage | null = paging ? (data ?? { rows, total: paging.total, orderTotal: paging.total, counts: paging.counts }) : null;
  // Spec 019: this account's pending list (orders it completed are hidden), and whether the server can be reached.
  const offlineSession = useOfflineSession();
  const outbox = useOutbox(offlineSession?.userHash);
  const hidden = useMemo(() => hiddenCodes(outbox), [outbox]);
  const offline = useOffline();
  // The work page's orders are saved on this device in the background, so they open with no internet (T027).
  // Each order with its version (`reqVer`, the same as the background saving's): only new or changed ones are saved.
  // JSON, not a joined string: a time like "2 Dec 2026, 3:10 PM" has commas (only 1 of 13 orders was saved, 2026-12-02).
  const workPage = paging?.page;
  const workCodes = paging && WORK_PAGES.has(paging.page)
    ? JSON.stringify(rows.map((r) => ({ code: r.code, ver: reqVer(r, paging.page) }))) : "";
  useEffect(() => {
    if (!workCodes || offline) return;
    let live = true;
    const codes = JSON.parse(workCodes) as { code: string; ver: string }[];
    // The detail of each order, and on a production stage its shortfall form's lists (Report shortfall offline).
    // Plain GETs, 50 per call, not Server Actions: the user's clicks never wait behind these (owner 2026-12-03).
    const list: WarmItem[] = [
      ...codes.map(({ code, ver }) => ({ key: code, ver, what: "detail" as const, code, page: workPage })),
      ...(prodStage ? codes.map(({ code, ver }) => ({ key: formKey(code), ver, what: "form" as const, code })) : []),
    ];
    const t = setTimeout(() => void warmDetails(list, () => live), 1500);
    return () => { live = false; clearTimeout(t); };
  }, [workCodes, offline, prodStage, workPage]);
  /** Loads the list for a search and chip from the server: the first page, or the next one (`offset`) appended. */
  async function fetchPage(nq: string, nflt: Flt, offset = 0) {
    if (!paging) return;
    const id = ++seq.current;
    if (!offset && !nq.trim() && nflt === "all") { setData(null); setLoading(false); return; }
    setLoading(true);
    const r = await moreRequests(paging.page, { q: nq.trim() || undefined, ...flt2(nflt), offset }).catch(() => null);
    if (id !== seq.current) return; // a newer search or chip won
    setLoading(false);
    // Spec 019 (T042): with no internet the table's footer says so (DataTable), and a search shows OfflineSearch.
    if (!r) return;
    setData((old) => {
      if (!offset) return r;
      const have = (old ?? view)!.rows;
      const seen = new Set(have.map((x) => x.code));
      return { ...r, rows: [...have, ...r.rows.filter((x) => !seen.has(x.code))] };
    });
  }
  const pickFlt = (k: Flt) => { setFlt(k); if (k !== "shortfall" && k !== "cfs") void fetchPage(q, k); };
  const search = (v: string) => {
    setQ(v);
    if (!paging) return;
    if (typing.current) clearTimeout(typing.current);
    typing.current = setTimeout(() => void fetchPage(v, flt), 300);
  };
  const loadMore = () => { if (view && !loading && view.rows.length < view.total) void fetchPage(q, flt, view.rows.length); };
  // Fresh page data (a signal refresh or your own action) reloads the search / chip being shown, from its start.
  const latest = useRef({ q, flt });
  useEffect(() => { latest.current = { q, flt }; });

  // New page data (a signal refresh or your own action) reloads the open panel, but only when the rows really changed:
  // a re-render with equal rows must not refetch (that loops).
  const rowsKey = rows.map((r) => `${r.code}:${r.at}:${r.rev}:${r.openMessage}:${r.inchargeMessage}:${r.designerMessage.join()}:${r.changeAsks}:${r.lastAction?.at ?? ""}`).join("|");
  useEffect(() => {
    if (!sel) return;
    let live = true;
    // Spec 019: from the server (and saved on this device), or the saved copy when there is no internet.
    loadDetail(sel, staffRequestDetail)
      .then(({ data: d, savedAt }) => {
        if (!live) return;
        if (d) { setDetail(d); setFailed(null); } else setFailed({ code: sel, why: "gone" });
        // Opened by hand (not from the bell): its notifications count as seen (owner 2026-11-03). Online only.
        if (d && !savedAt) void readRequestNotifications(sel).then((n) => { if (n) window.dispatchEvent(new Event(NOTIFS_SEEN)); }).catch(() => {});
      })
      .catch(() => { if (live) setFailed({ code: sel, why: "error" }); });
    return () => { live = false; };
  }, [sel, version, rowsKey]);
  useEffect(() => {
    if (!paging) return;
    let live = true;
    const { q: nq, flt: nflt } = latest.current;
    if (!nq.trim() && nflt === "all") return;
    moreRequests(paging.page, { q: nq.trim() || undefined, ...flt2(nflt) })
      .then((r) => { if (live && r) setData(r); }).catch(() => {});
    return () => { live = false; };
  }, [rowsKey, paging]);

  // The bell links to /app/inbox?open=CODE: clear filters and open that request's panel.
  const params = useSearchParams();
  const open = params.get("open");
  // The bell says which chat tab to open (e.g. the Incharge's question → Admin ↔ Incharge).
  const chat = params.get("chat");
  const [opened, setOpened] = useState<string | null>(null);
  if (open && open !== opened) {
    setOpened(open); setFlt("all"); setQ(""); setData(null);
    // Clear the old panel only when it is another request: for the one already open the load effect would not run
    // again (same `sel`), and the panel would wait for ever. Reload it instead.
    if (open !== sel) { setDetail(null); setSel(open); } else setVersion((v) => v + 1);
  }

  // A paged list is already searched and filtered by the server.
  // Spec 019: an order this device completed (online or offline) leaves the list at once, as online (optimistic).
  const shown = (view ? view.rows : rows.filter((r) => fltOk(flt, r)
    && matchesSearch(q, [r.code], [r.customerName, r.title, r.designer])))
    .filter((r) => !hidden.has(r.code));
  const i = shown.findIndex((r) => r.code === sel);
  const go = (n: number) => (shown[n] ? () => setSel(shown[n].code) : undefined);
  const close = () => { setSel(null); setFull(false); setDetail(null); };
  const current = shown[i];
  const panel = current ? (
    // No "(1 of 2)" after the number for anyone (owner 2026-11-12): it reads like a quantity.
    // An order's pieces in the title (owner 2026-11-12: how big it is at a glance).
    <DetailPanel title={`${current.code} · ${current.title}${current.type === "order" && current.qty ? ` · ${current.qty} Qty` : ""}`}
      titleExtra={detail?.r.code === current.code ? <><QuickForward d={detail} onDone={() => setVersion((v) => v + 1)} /><TestPrintSend d={detail} onDone={() => setVersion((v) => v + 1)} /><StageTop d={detail} onDone={() => setVersion((v) => v + 1)} /><PackedEarlyTop d={detail} onDone={() => setVersion((v) => v + 1)} /><ProduceTop d={detail} onDone={() => setVersion((v) => v + 1)} /><ConfirmationTop d={detail} /><SubmitTop key={detail.r.code} d={detail} onDone={() => setVersion((v) => v + 1)} /><CheckTop d={detail} onDone={() => setVersion((v) => v + 1)} /><TestPrintPhotos d={detail} onDone={() => setVersion((v) => v + 1)} /><TestPrintReview d={detail} onDone={() => setVersion((v) => v + 1)} /><TestPrintReceived d={detail} onDone={() => setVersion((v) => v + 1)} /><TestPrintToCustomer d={detail} onDone={() => setVersion((v) => v + 1)} /><TestPrintChangeDecision d={detail} onDone={() => setVersion((v) => v + 1)} /><UnassignedBadge d={detail} /><PrintJobSheet d={detail} /></> : null} full={full} onToggleFull={() => setFull(!full)} onClose={close} onPrev={go(i - 1)} onNext={go(i + 1)}>
      {detail?.r.code === current.code ? <Detail d={detail} chat={detail.r.code === open ? chat : null} onDone={() => setVersion((v) => v + 1)}
        allOrdersRow={allOrders && current.type === "order" ? current : undefined} ordersPage={add === "Add Order"} />
        : failed?.code === current.code ? (
          <div role="alert" className="flex flex-col items-start gap-2 rounded-md border border-bad bg-bad-soft p-3 text-sm">
            <b>{failed.why === "gone" ? "This request is not available here." : offline ? "No internet connection" : "Couldn't load this request."}</b>
            <span className="text-xs text-muted">{failed.why === "gone"
              ? "It may have moved on, or it belongs to another team. Open it from your other lists."
              : offline ? "No internet connection. This order is not saved on this device yet; it opens when the internet is back."
              : "The connection to the server failed. Check the internet and try again."}</span>
            {failed.why === "error" && <button type="button" onClick={() => { setFailed(null); setVersion((v) => v + 1); }}
              className="cursor-pointer text-xs font-semibold text-accent hover:underline">↻ Retry</button>}
          </div>
        ) : <p className="m-0 text-xs text-muted">Loading…</p>}
    </DetailPanel>
  ) : null;
  const nM = view ? view.counts.mockup : rows.filter((r) => r.type === "mockup").length;
  const nAll = view ? view.counts.mockup + view.counts.order : rows.length;
  const nHold = view ? view.counts.hold : rows.filter((r) => r.at === "hold").length;
  const nTp = view ? view.counts.tp : rows.filter((r) => fltOk("tp", r)).length;
  const nRush = view ? view.counts.rush : rows.filter((r) => fltOk("rush", r)).length;
  // Spec 016: open confirmations (held by this person on the Incharge's and Admin's lists), and the plain orders.
  const nConf = view ? view.counts.conf : rows.filter((r) => fltOk("conf", r)).length;
  const nPlain = view ? view.counts.plain : rows.filter((r) => fltOk("order", r)).length;

  // Owner 2026-11-16: no reason chips; a Test print chip; All Orders has All / Normal / Rush (no Mockups / Orders there).
  // Under Orders (owner 2026-11-16): All orders | Rush; the Orders chip stays picked while Rush is.
  const ordersPage = add === "Add Order";
  // Counts only on an Inbox / stage queue / a designer's My tasks (owner 2026-11-18): what is waiting there; other
  // lists' chips have none.
  const counted = paging?.page === "queue" || paging?.page === "inbox" || paging?.page === "tasks";
  const kindChips = <FilterChips value={!ordersPage && flt === "rush" ? "order" : flt} onChange={pickFlt} options={([
    // All counts the shortfalls under the list too (owner 2026-11-18), as on the stage queues.
    { key: "all", label: "All" },
    ...(ordersPage
      ? [{ key: "normal" as const, label: "Normal", count: nAll - nM - nRush }, { key: "rush" as const, label: "Rush", count: nRush }]
      // A department list (owner 2026-11-19): the other kind's chips only when it has some (Filing gets a mockup for
      // review, a filing designer a mockup article).
      : [...(only === "order" && !nM ? [] : [{ key: "mockup" as const, label: "Mockups", count: nM }]),
        ...(only === "mockup" && nAll === nM ? [] : [{ key: "order" as const, label: "Orders", count: nPlain }])]),
    // Samples never have a test print (spec 020).
    ...(add === "Add Mockup" || add === "Add Sample" || (only === "mockup" && nAll === nM) ? [] : [{ key: "tp" as const, label: "Test print", count: nTp }]),
    // 014: order parts waiting for their design approval (shown only when there are some).
    ...(nHold ? [{ key: "hold" as const, label: "⏳ On hold", count: nHold }] : []),
    // Spec 016: shown only when there are some, like On hold.
    ...(nConf ? [{ key: "conf" as const, label: "⏸ On confirmation", count: nConf }] : []),
    ...(shortfalls ? [{ key: "shortfall" as const, label: "Shortfall", count: shortfalls.count, alert: true }] : []),
    // Black icon and count (owner 2026-11-20), not red like Shortfall.
    ...(confirmations ? [{ key: "cfs" as const, label: "Confirmations", count: confirmations.count, icon: <FaQuestion className="size-3" /> }] : []),
  ] as { key: Flt; label: string; count?: number; alert?: boolean; icon?: React.ReactNode }[]).map((o) => (counted ? o : { ...o, count: undefined }))} />;
  const withSf = !!shortfalls && flt === "all" && shortfalls.count > 0;
  const withCf = !!confirmations && flt === "all" && confirmations.count > 0;
  const orderChips = !ordersPage && (flt === "order" || flt === "rush") && (
    <FilterChips value={flt} onChange={pickFlt} options={[{ key: "order", label: "All orders" }, { key: "rush", label: "Rush", count: counted ? nRush : undefined }]} />
  );

  const table = <DataTable even fit={fit || withSf || withCf} rows={shown} empty={nAll === 0 && !q.trim() ? empty : "No match."} redRow={isRush} columns={redCols(allOrders ? ALL_ORDER_COLUMNS : camera ? CAMERA_COLUMNS : stage === "transfer" ? TRANSFER_COLUMNS : stage === "cutting" ? CUTTING_COLUMNS
          : ordersOnly && prodStage === "packing" ? PACKED_COLUMNS
          : ordersOnly && prodStage && prevStage(prodStage) && prodStage !== "transfer" ? [prevDateColumn(prevStage(prodStage)!), ...ORDER_COLUMNS(false).flatMap((c) => (c.key === "code" ? [c, PIECES_COLUMN] : [c]))]
          : ordersOnly ? ORDER_COLUMNS(rows.some((x) => x.printedAt)) : COLUMNS)} rowKey={(r) => r.code} selected={sel} onSelect={(k) => { if (k !== sel) { setDetail(null); setSel(k); } }} panel={panel}
          more={view ? { total: view.total, onEnd: loadMore } : undefined} />;

  return (
    <>
      {/* Search and the column headings stay on every account, also with nothing in the list (owner 2026-11-07). */}
      {/* All Orders and Mockups (owner 2026-11-14): search on top, then the chips with "+ Add …" on their right. */}
      {add ? (
        <>
          <TopSearch value={q} onChange={search} />
          <div className="flex flex-wrap items-center gap-2.5">
            {!ordersOnly && kindChips}
            {/* How an order or mockup is made here comes later (owner 2026-11-14); the button is in place. */}
            {add === "Add Order" || add === "Add Sample"
              ? <PendingLink href={add === "Add Order" ? "/app/new-order" : "/app/new-sample"} className={buttonClass("primary", true, "ml-auto")}>+ {add}</PendingLink>
              : <Button variant="primary" small className="ml-auto" onClick={() => toast(`${add}: coming soon.`)}>+ {add}</Button>}
          </div>
        </>
      ) : (
        <Toolbar>
          {!ordersOnly && kindChips}
          <TopSearch value={q} onChange={search} />
        </Toolbar>
      )}
      {!ordersOnly && orderChips}
      {offline && q.trim() && paging && <OfflineSearch q={q} />}
      {flt === "shortfall" && shortfalls ? shortfalls.list : flt === "cfs" && confirmations ? confirmations.list : full && panel ? panel : shown.length === 0 && loading ? <ListSkeleton toolbar={false} />
        // With shortfalls (and confirmations, owner 2026-11-20) under it, the lists sit in one scroll box, as on the stage queues.
        : withSf || withCf ? <FitStack>{table}
          {withSf && <><div aria-hidden className={shortfallGap(shown.length)} /><section className="flex flex-col gap-2"><ListHead label="Shortfalls" n={shortfalls!.count} />{shortfalls!.fit}</section></>}
          {withCf && <><div aria-hidden className={shortfallGap(withSf ? 1 : shown.length)} /><section className="flex flex-col gap-2"><ListHead label="Confirmations" n={confirmations!.count} />{confirmations!.fit}</section></>}
        </FitStack>
        : table}
    </>
  );
}
