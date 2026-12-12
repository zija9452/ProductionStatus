import { and, arrayOverlaps, asc, desc, eq, ilike, inArray, isNotNull, isNull, ne, notInArray, or, sql } from "drizzle-orm";
import { colorLabel } from "@/lib/domain/order";
import { db, schema } from "@/lib/db/client";
import { searchWhere } from "@/lib/search-where";
import { REQUEST_PREFIXES } from "@/lib/domain/search";
import { articleHolders } from "@/lib/domain/article-flow";
import { articlePictures, articleVersion, customerVersion } from "@/lib/domain/articles";
import { stampLabel } from "@/lib/domain/rev-stamp";
import { stampedUrl } from "@/lib/storage/stamp";
import { itemTitle, type Holder, type RequestType } from "@/lib/domain/request";
import { partTotals, totalsText } from "@/lib/domain/estimate";
import { isKitCategory } from "@/lib/domain/kit";
import { partPieces } from "@/lib/requests/estimate";
import type { RowKit } from "@/components/work/KitPairing";
import { holdWith } from "@/lib/domain/sub-orders";
import { storageFor } from "@/lib/storage";
import type { ProviderName } from "@/lib/storage/provider";

import { testPrintRounds } from "@/lib/domain/order-flow";
import { CHAT_KINDS, type HistoryKind } from "@/lib/domain/history-kind";
const { request, requestDesign, requestItem, requestFile, requestHistory, requestMessage, orderSheet, orderSheetRow, customer, user, shortfall, category, articleGroup } = schema;

const listColumns = {
  id: request.id, code: request.code, type: request.type, kind: request.kind, title: request.title, at: request.at,
  started: request.started, rev: request.rev, backs: request.backs, submittedAt: request.submittedAt,
  updatedAt: request.updatedAt, customerName: customer.clubName, designer: user.name, designerId: request.designerId,
  pendingRev: request.pendingRev, sentRev: request.sentRev, openMessage: request.openMessage, inchargeMessage: request.inchargeMessage, designerWaiting: request.designerWaiting, adminWaiting: request.adminWaiting, testPrint: request.testPrint, customerChanges: request.customerChanges,
  articleWise: request.articleWise,
  // When Printing handed the order on (owner 2026-11-11: Transfer's list starts with it), the latest time.
  printedAt: sql<string | null>`(select max(h.at) from request_history h where h.request_id = "request"."id" and h.kind = 'stage_completed' and h.data->>'stage' = 'printing')`,
  // When Transfer handed it on (owner 2026-11-11: Cutting's list starts with it).
  transferredAt: sql<string | null>`(select max(h.at) from request_history h where h.request_id = "request"."id" and h.kind = 'stage_completed' and h.data->>'stage' = 'transfer')`,
  // When each stage last finished it, by stage key ("cutting" → time), for "<previous stage> date" (owner 2026-11-12);
  // also Cutting's hand-over of a test print to Camera, key "tp_at_camera" (Camera's "Cutting date", owner 2026-11-13).
  doneAts: sql<Record<string, string>>`(select coalesce(json_object_agg(x.k, x.at), '{}'::json) from (select
    case when h.kind = 'stage_completed' then h.data->>'stage' else h.kind end as k, max(h.at) as at
    from request_history h where h.request_id = "request"."id" and h.kind in ('stage_completed', 'tp_at_camera') group by 1) x)`,
  // The print machine (owner 2026-11-11: a column in Cutting's list).
  machine: request.machine,
  // All Orders (owner 2026-11-14): Order Comments, Date Of Approval (the customer's approval of the mockup articles the
  // order is made from, the latest), Assign to Print (sent to production) and the last print run.
  notes: request.notes,
  compensation: request.compensation, discountType: request.discountType, discount: request.discount,
  approvedAt: sql<string | null>`(select max(h.at) from request_history h join request_item o on o.source_item_id = h.item_id
    where o.request_id = "request"."id" and h.kind in ('customer_approved', 'admin_approved_for_customer'))`,
  assignedAt: sql<string | null>`(select max(h.at) from request_history h where h.request_id = "request"."id"
    and h.kind = 'to_production')`,
  lastPrint: sql<{ machine: string; machine_nos: number[]; operator: string; print_size: string | null; size_unit: string | null; at: string } | null>`(select row_to_json(p)
    from (select pr.machine, pr.machine_nos, pr.operator, pr.print_size, pr.size_unit, pr.at from print_run pr
    where pr.request_id = "request"."id" and not pr.test_print and pr.shortfall_id is null order by pr.at desc limit 1) p)`,
  // Old design (owner 2026-11-11): made from a design before the portal; shown with an "Old design" tag.
  oldDesign: request.oldDesign,
  // Spec 020: a sample (SR-…), shown with a "Sample" tag.
  sample: request.sample,
  // An order's priority (owner 2026-11-10): Rush or Normal; and the deadline date Admin picked (2026-11-11).
  rush: request.rush, neededBy: request.neededBy,
  // 014 order parts: the order's number and the part's number in it.
  groupCode: request.groupCode, partNo: request.partNo, packedAt: request.packedAt,
  // How many parts the order has (014: "1 of 3" next to every part).
  groupParts: sql<number>`(select count(*)::int from request r2 where r2.group_code = "request"."group_code")`,
  // Test print (owner 2026-11-06): how often the customer asked for changes; TP Rev = this + 1.
  tpChanges: sql<number>`(select count(*)::int from request_history h where h.request_id = "request"."id" and h.kind = 'customer_changes')`,
  // Order print files numbered like mockups in the lists too (owner 2026-11-06): their revs and the customer's asks.
  printRevs: sql<number[]>`(select coalesce(array_agg(distinct f.rev), '{}') from request_file f where f.request_id = "request"."id" and f.scope = 'print_rev' and f.rev is not null)`,
  // Spec 016: who holds its open confirmation (the "On confirmation" tag), and whether one stops the whole part.
  cfHolder: sql<string | null>`(select c.holder::text from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.scope = 'whole' order by c.created_at limit 1)`,
  cfWhole: sql<boolean>`exists (select 1 from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.scope = 'whole')`,
  askedRevs: sql<number[]>`(select coalesce(array_agg(h.rev), '{}') from request_history h where h.request_id = "request"."id" and h.kind = 'customer_changes')`,
};

/**
 * Rows for lists, with category names. Customer lists pass customerId; staff lists pass holders/types/designer.
 * `inbox` = Admin's turn, or a customer / Incharge message Admin has not answered or marked handled.
 */
export type ListFilter = {
  customerId?: string; type?: RequestType; at?: Holder[];
  /** Spec 020: only samples (true) or no samples (false). */
  sample?: boolean; designerId?: string; inbox?: boolean; submittedBy?: string; started?: boolean;
  /** Also list requests where a designer wrote to the Incharge and waits for an answer (Incharge's Inbox). */
  designerWaiting?: boolean;
  /** Orders a production stage has completed: the stage key, e.g. "cutting" (typed history). */
  completedStage?: string;
  /** Orders whose history has a row of this kind (owner 2026-11-11: Camera's sent photos). */
  completedKind?: HistoryKind;
  /** Orders still at Printing/Transfer with at least one article routed straight to Cutting. */
  straightToCutting?: boolean;
  /** Filing Incharge's Inbox: also mockups with an article sent to them for review (owner 2026-11-03). */
  filingReview?: boolean;
  /** Filing Checker's "Checked by me" (owner 2026-11-07). */
  checkedBy?: string;
  /** Sent to this person to check. */
  checkerId?: string;
  /** A Filing Checker's Inbox: sent to any Checker, or to this one. */
  checkerPool?: string;
  /** Production's "Test print" tab (owner 2026-11-11): only test print samples being made. */
  testPrintOnly?: boolean;
  /**
   * A stage's Completed page, Test print tab (owner 2026-11-13): orders whose test print this stage finished
   * (Printing / Transfer: their run marked as a test print; Cutting: sent to Camera for photos).
   */
  completedTestPrint?: "printing" | "transfer" | "cutting";
  /** Spec 016: also the orders whose open confirmation this person holds (Filing Incharge's queue, Admin's Inbox). */
  confHolder?: "incharge" | "admin";
  /**
   * Leave out orders stopped for an open whole-order confirmation (owner 2026-11-21: "double na kro"): on the Inboxes
   * that show the Confirmations list under the orders, the order is there and not twice.
   */
  noWholeCf?: boolean;
};

/** An open whole-order confirmation on the order (held by `holder` when given); pieces ones are on their C entry. */
const openCf = (holder?: string) => holder
  ? sql`exists (select 1 from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.scope = 'whole' and c.holder = ${holder})`
  : sql`exists (select 1 from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.scope = 'whole')`;

function whereFor(filter: ListFilter) {
  const base = filter.confHolder ? or(baseWhere(filter), and(eq(request.type, "order"), openCf(filter.confHolder))) : baseWhere(filter);
  const w = filter.filingReview
    ? or(base, sql`exists (select 1 from ${requestItem} i where i.request_id = ${request.id} and i.stage = 'incharge' and i.review_dept = 'filing')`)
    : base;
  return filter.noWholeCf ? and(w, sql`not ${openCf()}`) : w;
}

function baseWhere(filter: ListFilter) {
  return and(
    filter.customerId ? eq(request.customerId, filter.customerId) : undefined,
    filter.type ? eq(request.type, filter.type) : undefined,
    filter.sample !== undefined ? eq(request.sample, filter.sample) : undefined,
    // Article-wise mockups (013) are with several people at once: listed at every stage one of their articles is at.
    filter.at?.length
      ? or(inArray(request.at, filter.at), arrayOverlaps(request.stages, filter.at), filter.designerWaiting ? sql`cardinality(${request.designerWaiting}) > 0` : undefined)
      : undefined,
    // A designer's requests: theirs, or (article-wise, owner 2026-10-28) with one of their articles at the listed stages.
    filter.designerId
      ? or(and(eq(request.articleWise, false), eq(request.designerId, filter.designerId)),
        sql`exists (select 1 from ${requestItem} i where i.request_id = ${request.id} and i.designer_id = ${filter.designerId}${
          filter.at?.length ? sql` and i.stage in ${filter.at}` : sql``})`)
      : undefined,
    filter.started ? eq(request.started, true) : undefined,
    filter.testPrintOnly ? eq(request.testPrint, "printing") : undefined,
    filter.inbox ? or(eq(request.at, "admin"), arrayOverlaps(request.stages, ["admin"]),
      // A customer's message while Admin holds a confirmation on the order is its answer: it shows on that
      // confirmation (Customer replied), not as the order again (owner 2026-11-21).
      and(eq(request.openMessage, true), sql`not exists (select 1 from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.holder = 'admin')`),
      eq(request.inchargeMessage, true), sql`cardinality(${request.adminWaiting}) > 0`) : undefined,
    filter.submittedBy
      ? sql`exists (select 1 from ${requestHistory} h where h.request_id = ${request.id} and h.actor_id = ${filter.submittedBy} and h.kind = 'rev_submitted')`
      : undefined,
    filter.checkerId ? eq(request.checkerId, filter.checkerId) : undefined,
    filter.checkerPool ? or(isNull(request.checkerId), eq(request.checkerId, filter.checkerPool)) : undefined,
    filter.checkedBy
      ? sql`exists (select 1 from ${requestHistory} h where h.request_id = ${request.id} and h.actor_id = ${filter.checkedBy} and h.kind = 'checked')`
      : undefined,
    filter.completedKind
      ? sql`exists (select 1 from ${requestHistory} h where h.request_id = ${request.id} and h.kind = ${filter.completedKind})` : undefined,
    filter.completedStage
      ? sql`exists (select 1 from ${requestHistory} h where h.request_id = ${request.id} and h.kind = 'stage_completed' and h.data->>'stage' = ${filter.completedStage})`
      : undefined,
    filter.completedTestPrint === "printing" ? sql`exists (select 1 from ${schema.printRun} x where x.request_id = ${request.id} and x.test_print)`
      : filter.completedTestPrint === "transfer" ? sql`exists (select 1 from ${schema.transferRun} x where x.request_id = ${request.id} and x.test_print)`
      : filter.completedTestPrint === "cutting" ? sql`exists (select 1 from ${requestHistory} h where h.request_id = ${request.id} and h.kind = 'tp_at_camera')`
      : undefined,
    filter.straightToCutting
      ? and(inArray(request.at, ["printing", "transfer"]),
        sql`exists (select 1 from ${requestItem} i where i.request_id = ${request.id} and i.route = 'cutting')`)
      : undefined,
  );
}

/** How many requests a list shows (sidebar counts). */
export async function countRequests(filter: ListFilter) {
  const [r] = await db().select({ n: sql<number>`count(*)::int` }).from(request).where(whereFor(filter));
  return r?.n ?? 0;
}

/** Rows a list page brings from the server at a time (owner 2026-10-27: 100, more on scroll). */
/** Rows fetched at a time for work lists; the next 50 load as the list is scrolled to its end (owner 2026-10-29). */
export const LIST_PAGE = 50;

/** One page of a list: the search text and Mockups/Orders chip (both on the server, so they cover every row) and where to start. */
export type ListPage = { q?: string; type?: RequestType; offset?: number; hold?: boolean; tp?: boolean; rush?: boolean;
  /** Spec 016: the "On confirmation" chip (held by this list's person when it has one). */
  conf?: boolean };

/** The list's filter plus the page's search text and type; search matches code, customer, title and designer. */
function pageWhere(filter: ListFilter, page: ListPage = {}) {
  const q = page.q?.trim().replace(/[%_\\]/g, (c) => `\\${c}`);
  return and(
    whereFor(filter),
    page.type ? eq(request.type, page.type) : undefined,
    page.hold ? eq(request.at, "hold") : undefined,
    // Test print chip: orders with a test print; Normal / Rush chips under Orders (owner 2026-11-16).
    // Only test prints still running (owner 2026-11-18): an approved one is a plain order again.
    page.tp ? notInArray(request.testPrint, ["none", "approved"]) : undefined,
    // Orders chip (owner 2026-11-19): a test print still running is not an order yet; it shows only under Test print.
    page.tp === false ? inArray(request.testPrint, ["none", "approved"]) : undefined,
    // Nor a part stopped for a whole-order confirmation (spec 016): it is under On confirmation.
    page.tp === false ? sql`not exists (select 1 from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.scope = 'whole')` : undefined,
    page.conf ? openCf(filter.confHolder) : undefined,
    page.rush !== undefined ? eq(request.rush, page.rush) : undefined,
    searchWhere(q, { codes: [request.code], prefixes: REQUEST_PREFIXES, text: [customer.clubName, request.title, user.name] }),
  );
}

/**
 * One page of a list (LIST_PAGE rows from `offset`) with how many match in all and per type, for the chips and the
 * "Showing 100 of 230" note.
 */
/**
 * `amounts` (Admin only, owner 2026-12-09): each order part's own amount from its estimate ("$255.00"), else "–".
 * Other roles never get it, not even hidden.
 */
export async function listRequestPage(filter: ListFilter, page: ListPage = {}, { amounts = false }: { amounts?: boolean } = {}) {
  const [plain, byType, [whole]] = await Promise.all([
    listRequests(filter, page, LIST_PAGE),
    db().select({ type: request.type, n: sql<number>`count(*)::int`,
      // Orders, not their parts (an order's parts show as one row on the customer's lists).
      orders: sql<number>`count(distinct coalesce(${request.groupCode}, ${request.code}))::int`, hold: sql<number>`count(*) filter (where ${request.at} = 'hold')::int`,
      tp: sql<number>`count(*) filter (where ${request.testPrint} not in ('none', 'approved'))::int`, rush: sql<number>`count(*) filter (where ${request.rush})::int`,
      conf: sql<number>`count(*) filter (where ${openCf(filter.confHolder)})::int`,
      // The Orders chip: not in a running test print, not stopped for a whole-order confirmation.
      plain: sql<number>`count(*) filter (where ${request.testPrint} in ('none', 'approved') and not exists (select 1 from confirmation c where c.request_id = "request"."id" and c.status = 'open' and c.scope = 'whole'))::int` }).from(request)
      .innerJoin(customer, eq(customer.id, request.customerId)).leftJoin(user, eq(user.id, request.designerId))
      .where(pageWhere(filter, { q: page.q })).groupBy(request.type),
    // Every type at once (owner 2026-12-12: a sample's design SR-n and its order parts SR-n-k are one card, so adding
    // the two types counted it twice).
    db().select({ n: sql<number>`count(distinct coalesce(${request.groupCode}, ${request.code}))::int` }).from(request)
      .innerJoin(customer, eq(customer.id, request.customerId)).leftJoin(user, eq(user.id, request.designerId))
      .where(pageWhere(filter, { q: page.q })),
  ]);
  const counts = {
    mockup: byType.find((x) => x.type === "mockup")?.n ?? 0, order: byType.find((x) => x.type === "order")?.n ?? 0,
    // 014: order parts waiting on hold (the "⏳ On hold" chip).
    hold: byType.find((x) => x.type === "order")?.hold ?? 0,
    tp: byType.find((x) => x.type === "order")?.tp ?? 0,
    rush: byType.find((x) => x.type === "order")?.rush ?? 0,
    conf: byType.find((x) => x.type === "order")?.conf ?? 0,
    plain: byType.find((x) => x.type === "order")?.plain ?? 0,
  };
  const total = page.conf ? counts.conf : page.hold ? counts.hold : page.tp ? counts.tp : page.tp === false ? counts.plain : page.rush === true ? counts.rush : page.rush === false ? counts.order - counts.rush
    : page.type ? counts[page.type] : counts.mockup + counts.order;
  const rows: (typeof plain[number] & { amount?: string; kit?: RowKit })[] = amounts ? await withAmounts(plain) : plain;
  // Owner 2026-12-10: the customer's "Loading more · x of y" counts orders, as the list shows them.
  const ordersOf = (t: RequestType) => byType.find((x) => x.type === t)?.orders ?? 0;
  const orderTotal = page.type ? ordersOf(page.type) : whole?.n ?? 0;
  return { rows, counts, total, orderTotal };
}
export type RequestPage = Awaited<ReturnType<typeof listRequestPage>>;

/**
 * Admin's extras per order part: its own amount (its lines and its share of the rush, from its order's estimate) and
 * its kit state (owner 2026-12-09: Basketball / American Football / Soccer articles; null for others).
 */
async function withAmounts<T extends { id: string; type: RequestType; code: string; groupCode: string | null }>(rows: T[]): Promise<(T & { amount: string; kit: RowKit })[]> {
  const orders = rows.filter((r) => r.type === "order");
  const codes = [...new Set(orders.map((r) => r.groupCode ?? r.code))];
  const [ests, pieces] = await Promise.all([
    codes.length ? db().select().from(schema.orderEstimate).where(inArray(schema.orderEstimate.orderCode, codes)) : Promise.resolve([]),
    orders.length ? partPieces({ ids: orders.map((r) => r.id) }) : Promise.resolve([]),
  ]);
  const byCode = new Map(ests.map((e) => [e.orderCode, e]));
  const P = new Map(pieces.map((p) => [p.id, p]));
  const partnerIds = pieces.map((p) => p.kitWith).filter((x): x is string => !!x);
  const partners = partnerIds.length ? await db().select({ id: request.id, code: request.code }).from(request).where(inArray(request.id, partnerIds)) : [];
  const codeOf = new Map(partners.map((x) => [x.id, x.code]));
  return rows.map((r) => {
    const e = r.type === "order" ? byCode.get(r.groupCode ?? r.code) : undefined;
    const p = P.get(r.id);
    const kit: RowKit = p && isKitCategory(p.group) ? { pairedWith: p.kitWith ? codeOf.get(p.kitWith) ?? "?" : null } : null;
    return { ...r, amount: e ? totalsText(r.groupCode ? partTotals(e, r.code) : e.totals) : "–", kit };
  });
}

/** Rows of a list, newest first: all of them, or `limit` from `page.offset` with the page's search and type. */
export async function listRequests(filter: ListFilter, page: ListPage = {}, limit?: number) {
  const base = db().select(listColumns).from(request)
    .innerJoin(customer, eq(customer.id, request.customerId))
    .leftJoin(user, eq(user.id, request.designerId))
    .where(pageWhere(filter, page)).orderBy(desc(request.submittedAt), desc(request.id));
  const rows = limit ? await base.limit(limit).offset(page.offset ?? 0) : await base;
  if (!rows.length) return [];
  const items = await db().select({
    id: requestItem.id, requestId: requestItem.requestId, name: requestItem.categoryName, sizes: requestItem.sizes, route: requestItem.route,
    stage: requestItem.stage, designerId: requestItem.designerId, changeReqRev: requestItem.changeReqRev,
    // An order line's style is its mockup article's.
    // Written out with the table name (owner 2026-11-12: Style & Cut came out empty): inside the sub-select a bare
    // column would be the sub-select's own row.
    style: sql<string | null>`coalesce(nullif("request_item"."neck_style", ''), (select s.neck_style from request_item s where s.id = "request_item"."source_item_id"))`,
    // Transfer's list (owner 2026-11-11): the fabric (Neon too) and the article's Category from the Admin catalog.
    fabric: requestItem.fabric, colorType: requestItem.colorType,
    // An order line keeps no article id of its own: its mockup article's (source) then.
    group: sql<string | null>`(select c.name from article a join category c on c.id = a.category_id
      where a.id = coalesce("request_item"."article_id", (select s.article_id from request_item s where s.id = "request_item"."source_item_id")))`,
  }).from(requestItem)
    .where(inArray(requestItem.requestId, rows.map((r) => r.id))).orderBy(asc(requestItem.position));
  // Designers of the articles (article-wise mockups can have several) and designers waiting for an answer.
  const teamIds = [...new Set([...items.flatMap((i) => (i.designerId ? [i.designerId] : [])), ...rows.flatMap((r) => r.designerWaiting.filter((id) => id !== "admin")), ...rows.flatMap((r) => r.adminWaiting)])];
  const names: Record<string, string> = Object.fromEntries(
    (teamIds.length ? await db().select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, teamIds)) : []).map((u) => [u.id, u.name]));
  const last = await db().select({ requestId: requestHistory.requestId, action: requestHistory.action, kind: requestHistory.kind, fromLabel: requestHistory.fromLabel, toLabel: requestHistory.toLabel, at: requestHistory.at, itemId: requestHistory.itemId })
    .from(requestHistory).where(and(inArray(requestHistory.requestId, rows.map((r) => r.id)), notInArray(requestHistory.kind, CHAT_KINDS)))
    .orderBy(asc(requestHistory.at));
  // Article-wise mockups: each article's version for the Rev column (its pictures and the customer's change requests).
  const wise = rows.filter((r) => r.articleWise).map((r) => r.id);
  const revFiles = wise.length ? await db().select({ requestId: schema.requestFile.requestId, itemId: schema.requestFile.itemId, rev: schema.requestFile.rev, scope: schema.requestFile.scope })
    .from(schema.requestFile).where(and(inArray(schema.requestFile.requestId, wise), eq(schema.requestFile.scope, "mockup_rev"))) : [];
  const asked = wise.length ? await db().select({ requestId: requestHistory.requestId, itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev })
    .from(requestHistory).where(and(inArray(requestHistory.requestId, wise), eq(requestHistory.kind, "customer_changes"))) : [];
  // Shortfalls and confirmation entries apart (owner 2026-11-20: a confirmation was counted as a shortfall).
  const sfs = await db().select({ requestId: shortfall.requestId, n: sql<number>`(count(*) filter (where ${shortfall.kind} <> 'confirmation'))::int`,
    cf: sql<number>`(count(*) filter (where ${shortfall.kind} = 'confirmation'))::int`,
    open: sql<number>`coalesce(sum(${shortfall.qty}) filter (where ${shortfall.status} = 'open' and ${shortfall.kind} <> 'confirmation'), 0)::int`,
    cfOpen: sql<number>`coalesce(sum(${shortfall.qty}) filter (where ${shortfall.status} = 'open' and ${shortfall.kind} = 'confirmation'), 0)::int` }).from(shortfall)
    .where(and(inArray(shortfall.requestId, rows.map((r) => r.id)), sql`${shortfall.status} <> 'cancelled'`)).groupBy(shortfall.requestId);
  // Pieces already in a shipment (owner 2026-11-17: a partly shipped order shows what is left).
  const shipped = await db().select({ requestId: schema.shipmentItem.requestId, n: sql<number>`sum(${schema.shipmentItem.qty})::int` })
    .from(schema.shipmentItem).where(inArray(schema.shipmentItem.requestId, rows.map((r) => r.id))).groupBy(schema.shipmentItem.requestId);
  return rows.map((r) => ({
    ...r,
    categories: items.filter((i) => i.requestId === r.id).map((i) => i.name),
    // Each article's style (owner 2026-11-07: a Style column next to Categories).
    styles: [...new Set(items.filter((i) => i.requestId === r.id && i.style).map((i) => i.style))],
    fabrics: [...new Set(items.filter((i) => i.requestId === r.id && i.fabric).map((i) => `${i.fabric}${i.colorType === "neon" ? ` · ${colorLabel(i.colorType)} colors` : ""}`))],
    // All Orders (owner 2026-12-11): the fabric alone, and the colour type in a column of its own.
    plainFabrics: [...new Set(items.filter((i) => i.requestId === r.id && i.fabric).map((i) => i.fabric!))],
    colorTypes: [...new Set(items.filter((i) => i.requestId === r.id).map((i) => colorLabel(i.colorType)))],
    groups: [...new Set(items.filter((i) => i.requestId === r.id && i.group).map((i) => i.group!))],
    qty: items.filter((i) => i.requestId === r.id).reduce((a, i) => a + Object.values(i.sizes).reduce((x, y) => x + (Number(y) || 0), 0), 0),
    plain: items.filter((i) => i.requestId === r.id && i.route === "cutting")
      .map((i) => ({ name: i.name, qty: Object.values(i.sizes).reduce((x, y) => x + (Number(y) || 0), 0) })),
    lastAction: (() => {
      // A deadline change is not a step of the work (owner 2026-11-16): it leaves the list's reason and "since" alone.
      const h = last.findLast((x) => x.requestId === r.id && x.toLabel !== "Deadline");
      if (!h) return null;
      // The article a step was about (article-wise), e.g. "Article 2 · Assigned to Sara".
      const n = h.itemId ? items.filter((i) => i.requestId === r.id).findIndex((i) => i.id === h.itemId) + 1 : 0;
      return { ...h, article: n || null };
    })(),
    /** When Admin last changed the deadline (owner 2026-11-16: "Changed" next to it for a while). */
    deadlineChangedAt: last.findLast((x) => x.requestId === r.id && x.kind === "deadline_changed")?.at ?? null,
    /** Article-wise mockups: who has which articles now, and all their designers. */
    holders: r.articleWise ? articleHolders(items.filter((i) => i.requestId === r.id), names) : null,
    designers: [...new Set(items.filter((i) => i.requestId === r.id && i.designerId).map((i) => names[i.designerId!]).filter(Boolean))],
    /** Article-wise mockups: each article's version in order (null before its first pictures). */
    versions: r.articleWise
      ? items.filter((i) => i.requestId === r.id).map((i) => articleVersion(revFiles.filter((f) => f.requestId === r.id), asked.filter((h) => h.requestId === r.id), i.id, null))
      : [],
    /** Incharge's Inbox: who wrote and waits for an answer, Admin and / or designers (only on that list). */
    // Admin's Inbox: designers who wrote to Admin in their own chat (owner 2026-11-05).
    designerMessage: filter.designerWaiting ? r.designerWaiting.map((id) => (id === "admin" ? "Admin" : names[id] ?? "Designer"))
      : filter.inbox ? r.adminWaiting.map((id) => names[id] ?? "Designer") : [],
    /** Approved articles with a customer's change request waiting for Admin (owner 2026-11-05). */
    changeAsks: items.filter((i) => i.requestId === r.id && i.changeReqRev !== null).length,
    /** Shortfalls of the order (cancelled left out), for the Shortfalls column. */
    shortfalls: sfs.find((x) => x.requestId === r.id)?.n ?? 0,
    /** Confirmation entries of the order (spec 016), for their own column (owner 2026-11-20). */
    confirmations: sfs.find((x) => x.requestId === r.id)?.cf ?? 0,
    /** Pieces out in open shortfalls (owner 2026-11-13: "18 / 19" at Receiving and after). */
    sfOpenQty: sfs.find((x) => x.requestId === r.id)?.open ?? 0,
    /** Pieces held for an open confirmation (owner 2026-11-20: apart from the shortfall pieces). */
    cfOpenQty: sfs.find((x) => x.requestId === r.id)?.cfOpen ?? 0,
    /** Pieces already shipped (partial shipments). */
    shipped: shipped.find((x) => x.requestId === r.id)?.n ?? 0,
  }));
}
export type RequestRow = Awaited<ReturnType<typeof listRequests>>[number];

/** The customer's change requests on these mockup articles: what `articleVersion` needs besides the pictures. */
const askedOn = (itemIds: string[]) => (itemIds.length
  ? db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev }).from(requestHistory)
    .where(and(inArray(requestHistory.itemId, itemIds), eq(requestHistory.kind, "customer_changes")))
  : Promise.resolve([]));

type BandFile = { scope: string; itemId?: string | null; rev: number | null; mime: string };
type BandHistory = { itemId?: string | null; action: string; rev: number };

/**
 * A mockup article picture's link with the revision band (owner 2026-11-10): "J&S · MR-1003 · A1 · Rev 3", the same
 * for staff and customer (owner 2026-11-12: whole numbers only, no code), on the MR and on the orders made from it.
 */
function bandUrl(url: string, f: BandFile, mrCode: string, n: number | null, itemId: string | null, files: BandFile[], history: BandHistory[], forCustomer: boolean) {
  if (f.scope !== "mockup_rev" || f.rev === null) return url;
  const v = itemId ? articleVersion(files, history, itemId, f.rev) : null;
  return url ? stampedUrl(url, f.mime, stampLabel(mrCode, n, forCustomer ? customerVersion(v) : v)) : url;
}

/** Signed download link for a stored request file (1 hour). */
export async function withUrl<T extends { provider: string; key: string }>(f: T) {
  return { ...f, url: await storageFor(f.provider as ProviderName).getDownloadUrl(f.key, 60 * 60) };
}

/** Full request for a detail page/panel. Pass customerId to restrict to that customer's own request. */
export async function getRequest(code: string, customerId?: string) {
  const [r] = await db().select({
    ...listColumns, notes: request.notes, customerId: request.customerId, termsVersion: request.termsVersion,
    neededBy: request.neededBy, parentCodes: request.parentCodes, articleWise: request.articleWise, stages: request.stages,
    machine: request.machine,
    holdItemId: request.holdItemId, checkerId: request.checkerId,
  })
    .from(request).innerJoin(customer, eq(customer.id, request.customerId)).leftJoin(user, eq(user.id, request.designerId))
    .where(and(eq(request.code, code), customerId ? eq(request.customerId, customerId) : undefined)).limit(1);
  if (!r) return null;
  const [designs, items, files, history, messages] = await Promise.all([
    db().select().from(requestDesign).where(eq(requestDesign.requestId, r.id)).orderBy(asc(requestDesign.key)),
    db().select().from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(asc(requestItem.position)),
    db().select().from(requestFile).where(and(eq(requestFile.requestId, r.id), customerId ? notInArray(requestFile.scope, ["mockup_draft", "print_draft"]) : undefined))
      .orderBy(asc(requestFile.createdAt)),
    db().select().from(requestHistory).where(eq(requestHistory.requestId, r.id)).orderBy(asc(requestHistory.at)),
    // Customers only get their own chat (never staff chats); staff get who wrote each message and in which chat.
    db().select({
      id: requestMessage.id, from: requestMessage.from, channel: requestMessage.channel, text: requestMessage.text,
      createdAt: requestMessage.createdAt, author: user.name, authorId: requestMessage.authorId, replyTo: requestMessage.replyTo,
      peerId: requestMessage.peerId, confirmationId: requestMessage.confirmationId,
    })
      .from(requestMessage).leftJoin(user, eq(user.id, requestMessage.authorId))
      .where(and(eq(requestMessage.requestId, r.id),
        customerId ? and(eq(requestMessage.channel, "customer"), ne(requestMessage.from, "internal")) : undefined))
      .orderBy(asc(requestMessage.createdAt)),
  ]);
  const sheets = r.type === "order" ? await orderSheets(r.id) : [];
  // Mockup articles an order was already placed with (owner 2026-11-05: changing them can change that order).
  const ordered = r.type === "mockup" && items.length
    ? (await db().select({ id: requestItem.sourceItemId }).from(requestItem).where(inArray(requestItem.sourceItemId, items.map((i) => i.id)))).map((x) => x.id!)
    : [];
  // Order lines made from an approved mockup article (013): the picture it was approved with.
  const sourceIds = items.flatMap((i) => (i.sourceItemId ? [i.sourceItemId] : []));
  const sources = sourceIds.length
    ? await db().select({ id: requestItem.id, approvedRev: requestItem.approvedRev, position: requestItem.position, sentRev: request.sentRev, neckStyle: requestItem.neckStyle, mrCode: request.code })
      .from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId)).where(inArray(requestItem.id, sourceIds))
    : [];
  // "A3": the mockup article's number in its MR (014: a part says "from MR-1001 · A3").
  const sourceNo: Record<string, number> = Object.fromEntries(sources.map((x) => [x.id, x.position + 1]));
  const [sourceFiles, sourceAsked] = sources.length ? await Promise.all([
    db().select().from(requestFile).where(and(inArray(requestFile.itemId, sources.map((x) => x.id)), eq(requestFile.scope, "mockup_rev"))),
    askedOn(sources.map((x) => x.id)),
  ]) : [[], []];
  const sourcePics: Record<string, Awaited<ReturnType<typeof withUrl<(typeof sourceFiles)[number]>>>[]> = {};
  for (const x of sources) {
    // A held part (014): its article's newest pictures, the main one first (the customer only what they were sent).
    sourcePics[x.id] = (await Promise.all(articlePictures(sourceFiles, x.id, heldUpto(x.approvedRev, x.sentRev, !!customerId)).map(withUrl)))
      // Every copy carries the revision band with its Rev (owner 2026-11-10: easy to find the file when ordering).
      .map((f) => ({ ...f, url: bandUrl(f.url, f, x.mrCode, x.position + 1, x.id, sourceFiles, sourceAsked, !!customerId) }));
  }
  // Held and no mockup sent yet (014): the customer's reference picture, else the article's mockup pattern.
  const bare = sources.filter((x) => x.approvedRev === null && !sourcePics[x.id]?.length).map((x) => x.id);
  if (bare.length) {
    const spare = await articleFallbackPics(bare);
    for (const id of bare) {
      const f = spare[id];
      if (f) sourcePics[id] = [{ ...(sourceFiles[0] ?? {}), id: `spare-${id}`, name: f.name, mime: f.mime, url: f.url } as (typeof sourcePics)[string][number]];
    }
  }
  // Designers of the articles (013: each article can have its own), for names on articles and chat tabs.
  // Also who made each revision's pictures (owner 2026-11-04: an article's revision history names them).
  const teamIds = [...new Set([...items.flatMap((i) => (i.designerId ? [i.designerId] : [])),
    ...files.flatMap((f) => (f.scope === "mockup_rev" && f.uploadedBy ? [f.uploadedBy] : []))])];
  const team = teamIds.length ? await db().select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, teamIds)) : [];
  // A held part (014): the MR article it waits for and where its design is now, for the banner.
  const [held] = r.at === "hold" && r.holdItemId
    ? await db().select({ mrCode: request.code, position: requestItem.position, stage: requestItem.stage, designer: user.name, categoryName: requestItem.categoryName })
      .from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId)).leftJoin(user, eq(user.id, requestItem.designerId))
      .where(eq(requestItem.id, r.holdItemId))
    : [];
  const hold = held ? { mrCode: held.mrCode, n: held.position + 1, article: held.categoryName, with: holdWith(held.stage, !!customerId, held.designer) } : null;
  // The customer sees a test print's photos only once Admin sent that TP Rev to them (owner 2026-11-06).
  const sentTp = new Set(testPrintRounds(history).filter((t) => t.toCustomerAt).map((t) => t.n));
  const seen = customerId ? files.filter((f) => f.scope !== "tp_photo" || (f.rev !== null && sentTp.has(f.rev))) : files;
  // An order line keeps no style of its own: it is its mockup article's (owner 2026-11-07: Style in the panel).
  const srcStyle: Record<string, string | null> = Object.fromEntries(sources.map((x) => [x.id, x.neckStyle]));
  // A separate field, so article titles (built from neckStyle) stay as they are.
  // Each article's Category (owner 2026-11-11: Printing sees Categories and Products apart), from the Admin catalog.
  // An order line keeps no article id of its own: its mockup article's.
  const srcArt = sourceIds.length ? Object.fromEntries((await db().select({ id: requestItem.id, art: requestItem.categoryId }).from(requestItem)
    .where(inArray(requestItem.id, sourceIds))).map((x) => [x.id, x.art])) : {};
  const artOf = (i: (typeof items)[number]) => i.categoryId ?? (i.sourceItemId ? srcArt[i.sourceItemId] ?? null : null);
  const artIds = [...new Set(items.flatMap((i) => { const a = artOf(i); return a ? [a] : []; }))];
  const groupOf: Record<string, string> = artIds.length ? Object.fromEntries((await db().select({ id: category.id, name: articleGroup.name })
    .from(category).innerJoin(articleGroup, eq(articleGroup.id, category.groupId)).where(inArray(category.id, artIds))).map((x) => [x.id, x.name])) : {};
  const withStyle = items.map((i) => ({ ...i, style: i.neckStyle || (i.sourceItemId ? srcStyle[i.sourceItemId] ?? null : null), group: (artOf(i) && groupOf[artOf(i)!]) || null }));
  // Every mockup picture carries the revision band (owner 2026-11-10): MR, article, Rev, reference. The customer's
  // says their whole Rev (2), staff's the exact one (2.2), so a forwarded picture tells at once which it is (no clean
  // copy for anyone, owner 2026-11-10).
  const stamp = <F extends { scope: string; itemId: string | null; rev: number | null; mime: string; url: string }>(f: F): F => {
    // Test print photos (owner 2026-11-11): the order and its test print Rev, no reference code.
    if (f.scope === "tp_photo" && f.rev !== null) return { ...f, url: stampedUrl(f.url, f.mime, `J&S · ${r.code} · Test print Rev ${f.rev}`) };
    const it = f.itemId ? items.find((i) => i.id === f.itemId) : undefined;
    return { ...f, url: bandUrl(f.url, f, r.code, it ? it.position + 1 : null, it?.id ?? r.id, files, history, !!customerId) };
  };
  return { ...r, designs, items: withStyle, files: (await Promise.all(seen.map(withUrl))).map(stamp), history, messages, sheets, sourcePics, sourceNo, hold, team, orderedItems: [...new Set(ordered)] };
}
export type RequestDetail = NonNullable<Awaited<ReturnType<typeof getRequest>>>;

/** The fabric of the customer's last order (owner 2026-11-10: the next order's articles start with it), or null. */
export async function lastOrderFabric(customerId: string): Promise<string | null> {
  const [x] = await db().select({ fabric: requestItem.fabric }).from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId))
    .where(and(eq(request.customerId, customerId), eq(request.type, "order"), ne(request.at, "cancelled"), sql`coalesce(${requestItem.fabric}, '') <> ''`))
    .orderBy(desc(request.submittedAt), desc(requestItem.position)).limit(1);
  return x?.fabric ?? null;
}

/**
 * The customer's approved mockups for the order wizard: approved (sent) designer images, category lines, and the
 * dispatched orders they were delivered in (for Add-on).
 */
export async function approvedMockups(customerId: string) {
  // Approved mockups, and article-wise ones (013) that have at least one approved article (orderable before the rest).
  const mockups = await db().select({ id: request.id, code: request.code, title: request.title, sentRev: request.sentRev, articleWise: request.articleWise, rev: request.rev, oldDesign: request.oldDesign })
    .from(request).where(and(eq(request.customerId, customerId), eq(request.type, "mockup"), eq(request.sample, false),
      or(eq(request.at, "done"), eq(request.articleWise, true))))
    .orderBy(desc(request.submittedAt));
  if (!mockups.length) return [];
  const ids = mockups.map((m) => m.id);
  const [items, files, delivered, asked] = await Promise.all([
    db().select({
      id: requestItem.id, requestId: requestItem.requestId, categoryId: requestItem.categoryId, categoryName: requestItem.categoryName,
      itemName: requestItem.itemName, approvedRev: requestItem.approvedRev, stage: requestItem.stage,
      // The product's category (owner 2026-12-09: "Baseball · Jersey", two products may share a name).
      group: articleGroup.name,
    }).from(requestItem).leftJoin(category, eq(category.id, requestItem.categoryId)).leftJoin(articleGroup, eq(articleGroup.id, category.groupId))
      .where(inArray(requestItem.requestId, ids)).orderBy(asc(requestItem.position)),
    db().select().from(requestFile).where(and(inArray(requestFile.requestId, ids), inArray(requestFile.scope, ["mockup_rev", "item"]))),
    db().select({ code: request.code, parents: request.parentCodes }).from(request)
      .where(and(eq(request.customerId, customerId), eq(request.type, "order"), eq(request.at, "done"))),
    db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev }).from(requestHistory)
      .where(and(inArray(requestHistory.requestId, ids), eq(requestHistory.kind, "customer_changes"))),
  ]);
  // Which orders each article went into (owner 2026-11-11: the tile says which are ordered and which not yet):
  // delivered (done) ones for Add-on, open ones as "Ordered in". A part OR-n-k counts as its order OR-n.
  const orderItems = await db().select({ code: sql<string>`coalesce(${request.groupCode}, ${request.code})`, at: request.at, source: requestItem.sourceItemId })
    .from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId))
    .where(and(eq(request.customerId, customerId), eq(request.type, "order"), ne(request.at, "cancelled"), isNotNull(requestItem.sourceItemId)));
  const deliveredItems = orderItems.filter((x) => x.at === "done");
  const fallback = await articleFallbackPics(items.filter((i) => i.stage !== "approved").map((i) => i.id));
  const out = await Promise.all(mockups.map(async (m) => {
    const all = items.filter((i) => i.requestId === m.id);
    // Article-wise: only approved articles can be ordered; each brings the picture it was approved with.
    // A reopened article (owner 2026-11-05) keeps its old approval for orders already placed, but can't be ordered again until approved.
    const approved = (i: (typeof all)[number]) => !m.articleWise || (i.approvedRev !== null && i.stage === "approved");
    // 014 (owner 2026-11-06): articles still in design can be ordered too ("⏳ Design pending"); their part waits on hold.
    // Approved ones first in each MR. A pending article shows the newest pictures the customer was sent, else their own.
    const ok = [...all.filter(approved), ...all.filter((i) => !approved(i))];
    const mine = files.filter((f) => f.requestId === m.id);
    const pic = (i: (typeof all)[number]) => approved(i) ? articlePictures(mine, i.id, i.approvedRev)[0] : articlePictures(mine, i.id, m.sentRev)[0];
    const imageFiles = m.articleWise
      ? ok.filter(approved).flatMap((i) => pic(i) ?? []).slice(0, 3)
      : files.filter((f) => f.requestId === m.id && f.scope === "mockup_rev" && f.rev === m.sentRev).slice(0, 3);
    return {
      code: m.code,
      title: m.title,
      oldDesign: m.oldDesign,
      // Each approved article is its own tile in the order wizard (owner 2026-10-28), with its picture and deliveries.
      categories: await Promise.all(ok.map(async (i) => {
        const f = m.articleWise ? pic(i) : undefined;
        // No mockup sent yet (a pending article): the customer's reference picture, else its mockup pattern.
        const spare = !f && !approved(i) ? fallback[i.id] : undefined;
        return {
          itemId: i.id, categoryName: i.categoryName, itemName: i.itemName, label: itemTitle(all, i.id), n: all.indexOf(i) + 1, group: i.group,
          status: approved(i) ? "approved" as const : "pending" as const,
          // The revision band (owner 2026-11-10), as on the mockup page.
          image: f ? { name: f.name, mime: f.mime, url: bandUrl((await withUrl(f)).url, f, m.code, all.indexOf(i) + 1, i.id, mine, asked, true) } : spare ?? null,
          deliveredIn: [...new Set(deliveredItems.filter((x) => x.source === i.id).map((x) => x.code))],
          orderedIn: [...new Set(orderItems.filter((x) => x.source === i.id && x.at !== "done").map((x) => x.code))],
        };
      })),
      images: await Promise.all(imageFiles.map(async (f) => ({ name: f.name, mime: f.mime,
        url: bandUrl((await withUrl(f)).url, f, m.code, null, f.itemId ?? m.id, mine, asked, true) }))),
      deliveredIn: delivered.filter((o) => o.parents.includes(m.code)).map((o) => o.code),
    };
  }));
  return out.filter((m) => m.categories.length > 0);
}
export type ApprovedMockup = Awaited<ReturnType<typeof approvedMockups>>[number];

/** An order's sheets with their rows (rows in sheet order). */
export async function orderSheets(requestId: string) {
  const sheets = await db().select().from(orderSheet).where(eq(orderSheet.requestId, requestId))
    .orderBy(asc(orderSheet.mockupCode), asc(orderSheet.sheetNo));
  if (!sheets.length) return [];
  const rows = await db().select({ sheetId: orderSheetRow.sheetId, data: orderSheetRow.data }).from(orderSheetRow)
    .where(inArray(orderSheetRow.sheetId, sheets.map((s) => s.id))).orderBy(asc(orderSheetRow.rowNo));
  return Promise.all(sheets.map(async (s) => ({
    ...s, rows: rows.filter((x) => x.sheetId === s.id).map((x) => x.data),
    // The customer's own Excel, to download as they sent it (owner 2026-11-06).
    originalUrl: s.original ? (await withUrl(s.original)).url : null,
  })));
}

/**
 * A picture for an article with no mockup sent yet (014, owner 2026-11-06): the customer's own reference picture,
 * else the mockup pattern shown with it on the MR. Signed URLs, by article id.
 */
export async function articleFallbackPics(itemIds: string[]): Promise<Record<string, { url: string; name: string; mime: string }>> {
  if (!itemIds.length) return {};
  const [refs, items] = await Promise.all([
    db().select().from(requestFile).where(and(inArray(requestFile.itemId, itemIds), eq(requestFile.scope, "item"), ilike(requestFile.mime, "image/%")))
      .orderBy(asc(requestFile.createdAt)),
    db().select({ id: requestItem.id, patternDocId: requestItem.patternDocId }).from(requestItem).where(inArray(requestItem.id, itemIds)),
  ]);
  const docIds = items.flatMap((i) => (i.patternDocId ? [i.patternDocId] : []));
  const docs = docIds.length ? await db().select().from(schema.customerDoc).where(inArray(schema.customerDoc.id, docIds)) : [];
  const out: Record<string, { url: string; name: string; mime: string }> = {};
  for (const id of itemIds) {
    const ref = refs.find((f) => f.itemId === id);
    if (ref) { out[id] = { url: (await withUrl(ref)).url, name: ref.name, mime: ref.mime }; continue; }
    const doc = docs.find((d) => d.id === items.find((i) => i.id === id)?.patternDocId);
    if (doc?.provider && doc.fileKey && doc.mime?.startsWith("image/")) {
      out[id] = { url: (await withUrl({ provider: doc.provider, key: doc.fileKey })).url, name: doc.fileName ?? doc.name, mime: doc.mime };
    }
  }
  return out;
}

/**
 * Which pictures an order line shows (014): the approved Rev; for a held part (not approved yet) the newest the
 * customer was sent, or for staff the newest made.
 */
const heldUpto = (approvedRev: number | null, sentRev: number | null, forCustomer: boolean) =>
  approvedRev ?? (forCustomer ? sentRev : Number.MAX_SAFE_INTEGER);

/** One part of a customer's order (014): OR-n-k, its article and where it is. */
export type OrderPart = {
  code: string; partNo: number; at: Holder; testPrint: string; started: boolean;
  article: string; fabric: string | null; colorType: string; pieces: number;
  /** "MR-1001 · A3": the mockup article this part makes (null for an old design). */
  from: string | null; mockupCode: string | null; pic: string | null;
  /** When the part went on hold, and when its design was approved and it started (owner 2026-11-13: dates). */
  heldAt: Date | string | null; releasedAt: Date | string | null;
};
export type OrderGroup = { groupCode: string; title: string; oldDesign: boolean; kind: "new" | "addon" | null; neededBy: string | null; rush: boolean; notes: string; submittedAt: Date; parts: OrderPart[] };

/**
 * An order and its parts by the order's number OR-n (014), the customer's own when `customerId` is given.
 * Light: one row per part with its article, picture and stage (each part's own page has the rest).
 */
export async function orderGroup(groupCode: string, customerId?: string): Promise<OrderGroup | null> {
  const rows = await db().select({
    id: request.id, code: request.code, partNo: request.partNo, at: request.at, testPrint: request.testPrint, started: request.started,
    title: request.title, oldDesign: request.oldDesign, kind: request.kind, neededBy: request.neededBy, rush: request.rush, notes: request.notes, submittedAt: request.submittedAt,
    heldAt: sql<string | null>`(select min(h.at) from request_history h where h.request_id = "request"."id" and h.kind = 'on_hold')`,
    releasedAt: sql<string | null>`(select max(h.at) from request_history h where h.request_id = "request"."id" and h.kind = 'released')`,
  }).from(request).where(and(eq(request.groupCode, groupCode), eq(request.type, "order"), customerId ? eq(request.customerId, customerId) : undefined))
    .orderBy(asc(request.partNo));
  if (!rows.length) return null;
  const items = await db().select().from(requestItem).where(inArray(requestItem.requestId, rows.map((r) => r.id)));
  const sourceIds = items.flatMap((i) => (i.sourceItemId ? [i.sourceItemId] : []));
  const sources = sourceIds.length
    ? await db().select({ id: requestItem.id, requestId: requestItem.requestId, position: requestItem.position, approvedRev: requestItem.approvedRev, sentRev: request.sentRev })
      .from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId)).where(inArray(requestItem.id, sourceIds))
    : [];
  const [srcFiles, srcAsked] = sources.length ? await Promise.all([
    db().select().from(requestFile).where(and(inArray(requestFile.itemId, sources.map((x) => x.id)), eq(requestFile.scope, "mockup_rev"))),
    askedOn(sources.map((x) => x.id)),
  ]) : [[], []];
  const oldFiles = await db().select().from(requestFile).where(and(inArray(requestFile.requestId, rows.map((r) => r.id)), eq(requestFile.scope, "item")));
  const spare = await articleFallbackPics(sources.filter((x) => x.approvedRev === null).map((x) => x.id));
  const parts = await Promise.all(rows.map(async (r): Promise<OrderPart> => {
    const it = items.find((i) => i.requestId === r.id);
    const src = sources.find((x) => x.id === it?.sourceItemId);
    // A held part's article is not approved yet: its newest picture, else none.
    const f = src ? articlePictures(srcFiles, src.id, heldUpto(src.approvedRev, src.sentRev, !!customerId))[0] : (oldFiles.find((x) => x.requestId === r.id && x.isMain) ?? oldFiles.find((x) => x.requestId === r.id));
    return {
      code: r.code, partNo: r.partNo ?? 1, at: r.at, testPrint: r.testPrint, started: r.started, heldAt: r.heldAt, releasedAt: r.releasedAt,
      article: it ? itemTitle([it], it.id) : "", fabric: it?.fabric ?? null, colorType: it?.colorType ?? "normal",
      pieces: Object.values((it?.sizes as Record<string, number> | null) ?? {}).reduce((a, b) => a + b, 0),
      from: src && it?.mockupCode ? `${it.mockupCode} · A${src.position + 1}` : null, mockupCode: it?.mockupCode ?? null,
      // The mockup picture carries the revision band with its Rev, for everyone (owner 2026-11-10).
      pic: f ? (src && it?.mockupCode
        ? bandUrl((await withUrl(f)).url, f, it.mockupCode, src.position + 1, src.id, srcFiles, srcAsked, !!customerId)
        : (await withUrl(f)).url) : src ? spare[src.id]?.url ?? null : null,
    };
  }));
  const r0 = rows[0];
  return { groupCode, title: r0.title, oldDesign: rows.some((x) => x.oldDesign), kind: r0.kind, neededBy: r0.neededBy, rush: r0.rush, notes: r0.notes, submittedAt: r0.submittedAt, parts };
}

/**
 * A shortfall's mockup picture (owner 2026-12-05: as on its order): the approved mockup's main picture of the
 * shortfall's article (else the order's first article from a mockup), with its revision band. Null when none.
 */
export async function orderMockupPic(requestId: string, itemId: string | null): Promise<{ url: string; name: string; mime: string } | null> {
  const items = await db().select({ id: requestItem.id, sourceItemId: requestItem.sourceItemId }).from(requestItem)
    .where(eq(requestItem.requestId, requestId)).orderBy(asc(requestItem.position));
  const srcId = (items.find((i) => i.id === itemId && i.sourceItemId) ?? items.find((i) => i.sourceItemId))?.sourceItemId;
  if (!srcId) return null;
  const [src] = await db().select({ id: requestItem.id, approvedRev: requestItem.approvedRev, position: requestItem.position, sentRev: request.sentRev, mrCode: request.code })
    .from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId)).where(eq(requestItem.id, srcId)).limit(1);
  if (!src) return null;
  const [files, asked] = await Promise.all([
    db().select().from(requestFile).where(and(eq(requestFile.itemId, src.id), eq(requestFile.scope, "mockup_rev"))),
    askedOn([src.id]),
  ]);
  const f = articlePictures(files, src.id, heldUpto(src.approvedRev, src.sentRev, false))[0];
  if (!f) return src.approvedRev === null ? (await articleFallbackPics([src.id]))[src.id] ?? null : null;
  return { name: f.name, mime: f.mime, url: bandUrl((await withUrl(f)).url, f, src.mrCode, src.position + 1, src.id, files, asked, false) };
}
