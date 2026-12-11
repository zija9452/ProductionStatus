import { and, desc, eq, inArray, isNull, sql, type SQL } from "drizzle-orm";
import { listPriceRows, type DateRange } from "@/lib/admin/queries";
import { searchWhere } from "@/lib/search-where";
import { db, schema } from "@/lib/db/client";
import { sumTotals, totalsText } from "@/lib/domain/estimate";
import { balanceDue, draftLines, formatInvoiceCode, invoiceStatus, invoiceTotal, type BillKit, type BillOrder, type InvoiceLine, type InvoiceStatus } from "@/lib/domain/invoice";
import { CURRENCIES, type Currency } from "@/lib/domain/prices";
import { partPieces } from "@/lib/requests/estimate";
import type { ProofStatus } from "@/lib/db/schema/billing";

/**
 * Billing (owner 2026-12-10): Admin bills one customer's not-invoiced orders on one invoice, in one currency. Lines come
 * from the orders' price summaries (fixed; a paired kit at the customer's kit price), plus shipping or a discount. An
 * advance paid earlier and a payment received now are taken off. No due date. Server only; callers check who asks.
 */

const { invoice, invoiceLine, payment, orderEstimate, customer } = schema;

/** Rows one page of a billing list brings; the next ones load as the list scrolls (like every list). */
export const BILLING_PAGE = 50;

/** US dates on invoices (owner 2026-12-10: a US-style invoice): "Dec 10, 2026". */
export const usDate = (d: Date | string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: typeof d === "string" ? "UTC" : "Asia/Karachi" })
    .format(typeof d === "string" ? new Date(`${d}T00:00:00Z`) : d);

/**
 * Dates on the screens (owner 2026-12-10): day, month, year, "09 Dec 2026", like the customer's lists. The invoice PDF
 * keeps the US style (usDate).
 */
export const dayDate = (d: Date | string) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: typeof d === "string" ? "UTC" : "Asia/Karachi" })
    .format(typeof d === "string" ? new Date(`${d}T00:00:00Z`) : d);

/** Where a date chip starts ("YYYY-MM-DD"): this month, the last 3 months, this year. */
function since(r: DateRange | undefined, now = new Date()): string | null {
  if (!r || r === "all") return null;
  const d = r === "month" ? new Date(now.getFullYear(), now.getMonth(), 1)
    : r === "year" ? new Date(now.getFullYear(), 0, 1)
      : new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(d);
}
/**
 * A date for the search, written exactly as the screens show it (owner 2026-12-10: day, month, year, "09 Dec 2026";
 * no other formats): "09 Dec 2026", "09 Dec", "Dec 2026", "Dec" or "2026" find it. A timestamp is read in Pakistan time.
 */
const DAY_FORMATS = "DD Mon YYYY";
const dayText = (col: unknown, stamp = false) => {
  const d = stamp ? sql`(${col} at time zone 'Asia/Karachi')` : sql`${col}`;
  return sql`to_char(${d}, ${DAY_FORMATS})`;
};

export type ListQuery = { customerId?: string; q?: string; range?: DateRange; offset?: number };

// ---------- Orders not invoiced yet ----------

/** One order waiting for an invoice. `currencies`: the currencies its prices are in; `unpriced`: articles without a price. */
export type BillableOrder = { code: string; customerId: string; customer: string; date: string; pieces: number; totals: Partial<Record<Currency, number>>; amount: string; currencies: Currency[]; unpriced: number };

const piecesSql = sql<number>`(select coalesce(sum((x->>'pieces')::int), 0) from jsonb_array_elements(${orderEstimate.lines}) x)::int`;

/** A page of orders not invoiced yet: every customer's (Billing) or one customer's; search on order no. and customer. */
export async function notInvoicedPage(p: ListQuery = {}): Promise<{ rows: BillableOrder[]; total: number }> {
  const from = since(p.range);
  const where = and(isNull(orderEstimate.invoiceId), p.customerId ? eq(orderEstimate.customerId, p.customerId) : undefined,
    searchWhere(p.q, { codes: [orderEstimate.orderCode], prefixes: ["OR"], text: [customer.clubName], dates: [dayText(orderEstimate.createdAt, true)] }),
    from ? sql`${orderEstimate.createdAt} >= ${from}::date` : undefined);
  const rows = await db().select({
    code: orderEstimate.orderCode, customerId: orderEstimate.customerId, customer: customer.clubName, at: orderEstimate.createdAt,
    totals: orderEstimate.totals, unpriced: orderEstimate.unpriced, pieces: piecesSql, n: sql<number>`count(*) over ()`.mapWith(Number),
  }).from(orderEstimate).innerJoin(customer, eq(customer.id, orderEstimate.customerId)).where(where)
    .orderBy(desc(orderEstimate.createdAt)).limit(BILLING_PAGE).offset(p.offset ?? 0);
  return { rows: rows.map(billable), total: rows[0]?.n ?? 0 };
}

const billable = (r: { code: string; customerId: string; customer: string; at: Date; totals: Partial<Record<Currency, number>>; unpriced: number; pieces: number }): BillableOrder => ({
  code: r.code, customerId: r.customerId, customer: r.customer, date: dayDate(r.at), pieces: r.pieces, totals: r.totals, amount: totalsText(r.totals),
  currencies: CURRENCIES.filter((c) => r.totals[c] != null), unpriced: r.unpriced,
});

/**
 * A page of this customer's orders not invoiced yet in `currency` (or with no price yet), for the new invoice's search
 * list (owner 2026-12-10: 1000+ orders): searched on the server (order no.), BILLING_PAGE at a time, oldest first.
 */
export async function billablePage(customerId: string, currency: Currency, p: { q?: string; offset?: number } = {}): Promise<{ rows: BillableOrder[]; total: number }> {
  const rows = await db().select({
    code: orderEstimate.orderCode, customerId: orderEstimate.customerId, customer: customer.clubName, at: orderEstimate.createdAt,
    totals: orderEstimate.totals, unpriced: orderEstimate.unpriced, pieces: piecesSql, n: sql<number>`count(*) over ()`.mapWith(Number),
  }).from(orderEstimate).innerJoin(customer, eq(customer.id, orderEstimate.customerId))
    .where(and(eq(orderEstimate.customerId, customerId), isNull(orderEstimate.invoiceId),
      sql`(${orderEstimate.totals} ? ${currency} or ${orderEstimate.totals} = '{}'::jsonb)`,
      searchWhere(p.q, { codes: [orderEstimate.orderCode], prefixes: ["OR"], dates: [dayText(orderEstimate.createdAt, true)] })))
    .orderBy(orderEstimate.createdAt, orderEstimate.orderCode).limit(BILLING_PAGE).offset(p.offset ?? 0);
  return { rows: rows.map(billable), total: rows[0]?.n ?? 0 };
}

/** The currencies this customer's orders not invoiced yet are priced in (the form's Currency choice). */
export async function billableCurrencies(customerId: string): Promise<Currency[]> {
  const r = await db().execute<{ c: string }>(sql`select distinct jsonb_object_keys(totals) as c from order_estimate where customer_id = ${customerId} and invoice_id is null`);
  const have = new Set(r.rows.map((x) => x.c));
  return CURRENCIES.filter((c) => have.has(c));
}

// ---------- A new invoice's lines ----------

const same = (a: string | null | undefined, b: string | null | undefined) => (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/**
 * The lines for these orders of this customer in `currency`, from their price summaries; a kit (two parts paired, both
 * on this invoice) at the customer's kit price. `hints`: a part paired with one in an order not ticked (no kit price).
 * Null when an order is not this customer's or is already invoiced.
 */
export async function invoiceDraft(customerId: string, codes: string[], currency: Currency) {
  if (!codes.length) return { lines: [] as InvoiceLine[], subtotal: 0, hints: [] as string[], unpriced: [] as string[] };
  const est = await db().select().from(orderEstimate)
    .where(and(eq(orderEstimate.customerId, customerId), inArray(orderEstimate.orderCode, codes), isNull(orderEstimate.invoiceId)));
  if (est.length !== new Set(codes).size) return null;
  const orders: BillOrder[] = est.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map((e) => ({ orderCode: e.orderCode, lines: e.lines, rush: e.rush }));
  const partCodes = orders.flatMap((o) => o.lines.map((l) => l.part).filter((x): x is string => !!x));
  const parts = await partPieces({ codes: partCodes });
  const byId = new Map(parts.map((p) => [p.id, p]));
  const inside = new Set(partCodes);
  const kitRows = (await listPriceRows(customerId)).filter((r) => r.kind === "kit" && r.pieces.length === 2);
  const kits: BillKit[] = [];
  const hints: string[] = [];
  const seen = new Set<string>();
  for (const a of parts) {
    if (!a.kitWith || seen.has(a.id)) continue;
    const b = byId.get(a.kitWith) ?? (await partPieces({ ids: [a.kitWith] }))[0];
    if (!b) continue;
    seen.add(a.id); seen.add(b.id);
    if (!inside.has(b.code)) { hints.push(`${a.code} is in a kit with ${b.code}. Tick ${b.groupCode ?? b.code} too to bill them at the kit price.`); continue; }
    const fits = (x: typeof a, pc: { productId: string; style: string; fabric: string }) => x.productId === pc.productId && same(x.style, pc.style) && same(x.fabric, pc.fabric);
    const row = kitRows.find((r) => (fits(a, r.pieces[0]) && fits(b, r.pieces[1])) || (fits(a, r.pieces[1]) && fits(b, r.pieces[0])));
    kits.push({ a: a.code, b: b.code, label: `${a.product} + ${b.product}`, price: row ? { currency: row.currency, price: row.price, sizePrices: row.sizePrices } : null });
  }
  const lines = draftLines(orders, kits, currency);
  const unpriced = est.filter((e) => e.unpriced > 0).map((e) => e.orderCode);
  return { lines, subtotal: invoiceTotal(lines), hints, unpriced };
}

// ---------- Invoices ----------

export type InvoiceRow = {
  id: string; code: string; customerId: string; customer: string; date: string; currency: Currency;
  total: number; advance: number; paid: number; balance: number; status: InvoiceStatus; orders: string;
  /** When it was paid (owner 2026-12-10: open a row with ">" to see it), oldest first. */
  paidOn: { date: string; amount: number }[];
};

const invoiceCols = {
  id: invoice.id, code: invoice.code, customerId: invoice.customerId, customer: customer.clubName, issuedOn: invoice.issuedOn,
  currency: invoice.currency, total: invoice.total, advance: invoice.advance, paid: invoice.paid,
  orders: sql<string>`coalesce((select string_agg(e.order_code, ', ' order by e.order_code) from order_estimate e where e.invoice_id = ${invoice.id}), '')`,
  pays: sql<{ d: string; a: number }[]>`coalesce((select json_agg(json_build_object('d', p.paid_on, 'a', p.amount) order by p.paid_on, p.created_at) from payment p where p.invoice_id = ${invoice.id}), '[]'::json)`,
};
const toRow = (fmt: (d: string) => string) => (r: { id: string; code: string; customerId: string; customer: string; issuedOn: string; currency: Currency; total: number; advance: number; paid: number; orders: string; pays: { d: string; a: number }[] }): InvoiceRow => ({
  id: r.id, code: r.code, customerId: r.customerId, customer: r.customer, date: fmt(r.issuedOn), currency: r.currency,
  total: r.total, advance: r.advance, paid: r.paid, balance: balanceDue(r.total, r.advance, r.paid), status: invoiceStatus(r.total, r.advance, r.paid), orders: r.orders,
  paidOn: (r.pays ?? []).map((x) => ({ date: fmt(x.d), amount: x.a })),
});

/** A page of invoices, newest first; search on invoice no., customer and order no. */
export async function invoicePage(p: ListQuery = {}): Promise<{ rows: InvoiceRow[]; total: number }> {
  const from = since(p.range);
  const where = and(p.customerId ? eq(invoice.customerId, p.customerId) : undefined,
    searchWhere(p.q, {
      codes: [invoice.code], prefixes: ["INV", "OR"], text: [customer.clubName], dates: [dayText(invoice.issuedOn)],
      // An order number finds its invoice (exact, or a word inside it).
      codeSql: (codes) => sql`exists (select 1 from order_estimate e where e.invoice_id = ${invoice.id} and (e.order_code in ${codes} or ${sql.join(codes.map((c) => sql`e.order_code like ${`${c}-%`}`), sql` or `)}))`,
      wordSql: (l) => sql`exists (select 1 from order_estimate e where e.invoice_id = ${invoice.id} and e.order_code ilike ${l})`,
    }),
    from ? sql`${invoice.issuedOn} >= ${from}::date` : undefined);
  const rows = await db().select({ ...invoiceCols, n: sql<number>`count(*) over ()`.mapWith(Number) })
    .from(invoice).innerJoin(customer, eq(customer.id, invoice.customerId)).where(where)
    .orderBy(desc(invoice.issuedOn), desc(invoice.code)).limit(BILLING_PAGE).offset(p.offset ?? 0);
  return { rows: rows.map(toRow(dayDate)), total: rows[0]?.n ?? 0 };
}

/**
 * One invoice with its lines, payments and the customer (`customerId` limits it to that customer's). `fmt`: its dates,
 * US style for the PDF, day-month-year for the screens.
 */
export async function invoiceByCode(code: string, customerId?: string, fmt: (d: string) => string = usDate) {
  const where: SQL[] = [eq(invoice.code, code)];
  if (customerId) where.push(eq(invoice.customerId, customerId));
  const [r] = await db().select({ ...invoiceCols, note: invoice.note, contact: customer.contactName, phone: customer.phone, email: schema.user.email })
    .from(invoice).innerJoin(customer, eq(customer.id, invoice.customerId)).innerJoin(schema.user, eq(schema.user.id, customer.userId))
    .where(and(...where)).limit(1);
  if (!r) return null;
  const [lines, pays] = await Promise.all([
    db().select().from(invoiceLine).where(eq(invoiceLine.invoiceId, r.id)).orderBy(invoiceLine.position),
    db().select().from(payment).where(eq(payment.invoiceId, r.id)).orderBy(payment.paidOn, payment.createdAt),
  ]);
  const previous = await previousDue(r);
  return {
    ...toRow(fmt)(r), previous, note: r.note, contact: r.contact, phone: r.phone, email: r.email,
    lines: lines.map((l): InvoiceLine => ({ kind: l.kind, description: l.description, orderCode: l.orderCode, qty: l.qty, unit: l.unit })),
    payments: pays.map((x) => ({ date: fmt(x.paidOn), amount: x.amount, method: x.method })),
  };
}
export type InvoiceDoc = NonNullable<Awaited<ReturnType<typeof invoiceByCode>>>;

/** An invoice with its history (owner 2026-12-10: who made it, each payment), oldest first. */
export async function invoiceDetail(code: string) {
  const inv = await invoiceByCode(code, undefined, dayDate);
  if (!inv) return null;
  const history = await db().select({ id: schema.adminLog.id, action: schema.adminLog.action, at: schema.adminLog.at, actor: schema.user.name })
    .from(schema.adminLog).leftJoin(schema.user, eq(schema.user.id, schema.adminLog.actorId))
    .where(and(eq(schema.adminLog.entity, "invoice"), eq(schema.adminLog.entityId, inv.id))).orderBy(schema.adminLog.at).limit(200);
  return { ...inv, history };
}
export type InvoiceDetail = NonNullable<Awaited<ReturnType<typeof invoiceDetail>>>;

// ---------- Payments ----------

export type PaymentRow = { id: string; date: string; invoice: string; customer: string; amount: number; currency: Currency; method: string | null; note: string | null };

/** A page of payments, newest first; search on invoice no., customer and method. */
export async function paymentPage(p: ListQuery = {}): Promise<{ rows: PaymentRow[]; total: number }> {
  const from = since(p.range);
  const where = and(p.customerId ? eq(invoice.customerId, p.customerId) : undefined,
    searchWhere(p.q, { codes: [invoice.code], prefixes: ["INV"], text: [customer.clubName, payment.method], dates: [dayText(payment.paidOn)] }),
    from ? sql`${payment.paidOn} >= ${from}::date` : undefined);
  const rows = await db().select({
    id: payment.id, paidOn: payment.paidOn, invoice: invoice.code, customer: customer.clubName, amount: payment.amount, currency: invoice.currency,
    method: payment.method, note: payment.note, n: sql<number>`count(*) over ()`.mapWith(Number),
  }).from(payment).innerJoin(invoice, eq(invoice.id, payment.invoiceId)).innerJoin(customer, eq(customer.id, invoice.customerId)).where(where)
    .orderBy(desc(payment.paidOn), desc(payment.createdAt)).limit(BILLING_PAGE).offset(p.offset ?? 0);
  return { rows: rows.map((r) => ({ id: r.id, invoice: r.invoice, customer: r.customer, amount: r.amount, currency: r.currency, method: r.method, note: r.note, date: dayDate(r.paidOn) })), total: rows[0]?.n ?? 0 };
}

// ---------- Total cards ----------

/** The cards on top: not invoiced yet, still owed on invoices, paid this month; each "$… + Rs …". */
export async function billingCards(customerId?: string) {
  const monthStart = since("month")!;
  const byCustomer = (col: typeof invoice.customerId | typeof orderEstimate.customerId) => (customerId ? eq(col, customerId) : undefined);
  const [est, owed, paidMonth] = await Promise.all([
    db().select({ totals: orderEstimate.totals }).from(orderEstimate).where(and(isNull(orderEstimate.invoiceId), byCustomer(orderEstimate.customerId))),
    db().select({ currency: invoice.currency, n: sql<number>`sum(greatest(${invoice.total} - ${invoice.advance} - ${invoice.paid}, 0))::int`, count: sql<number>`count(*) filter (where ${invoice.total} - ${invoice.advance} - ${invoice.paid} > 0)::int` })
      .from(invoice).where(byCustomer(invoice.customerId)).groupBy(invoice.currency),
    db().select({ currency: invoice.currency, n: sql<number>`sum(${payment.amount})::int` }).from(payment).innerJoin(invoice, eq(invoice.id, payment.invoiceId))
      .where(and(sql`${payment.paidOn} >= ${monthStart}::date`, byCustomer(invoice.customerId))).groupBy(invoice.currency),
  ]);
  const map = (rows: { currency: Currency; n: number }[]) => Object.fromEntries(rows.filter((r) => r.n).map((r) => [r.currency, r.n])) as Partial<Record<Currency, number>>;
  return {
    notInvoiced: { text: totalsText(sumTotals(est.map((e) => e.totals))), count: est.length },
    unpaid: { text: totalsText(map(owed)), count: owed.reduce((n, r) => n + r.count, 0) },
    paidThisMonth: { text: totalsText(map(paidMonth)) },
  };
}
export type BillingCards = Awaited<ReturnType<typeof billingCards>>;

/**
 * The number the next invoice will get, shown on the form like the Shipment ID (owner 2026-12-10). Not reserved: if
 * someone saves one first, the save takes the next free number (it never stops, never repeats).
 */
export async function nextInvoiceCode() {
  const r = await db().execute<{ n: string }>(sql`select (case when is_called then last_value + 1 else last_value end)::text as n from invoice_code_seq`);
  return formatInvoiceCode(Number(r.rows[0].n));
}

/** Customers for the new invoice's "Bill to", with how many orders each has waiting. */
export async function billCustomers() {
  return db().select({
    id: customer.id, name: customer.clubName, currency: customer.currency,
    waiting: sql<number>`(select count(*) from order_estimate e where e.customer_id = ${customer.id} and e.invoice_id is null)::int`,
  }).from(customer).orderBy(customer.clubName);
}

/** What the customer still owes on all their invoices in this currency (owner 2026-12-10: "Previous balance"). */
export async function customerDue(customerId: string, currency: Currency) {
  const [r] = await db().select({ n: sql<number>`coalesce(sum(greatest(${invoice.total} - ${invoice.advance} - ${invoice.paid}, 0)), 0)::int` })
    .from(invoice).where(and(eq(invoice.customerId, customerId), eq(invoice.currency, currency)));
  return r?.n ?? 0;
}

/**
 * What the customer still owes on the invoices made before this one (same currency): the PDF's "Previous balance".
 * Shown under the invoice's own total, never added into it (each invoice keeps its own amount).
 */
async function previousDue(inv: { id: string; customerId: string; currency: Currency; issuedOn: string; code: string }) {
  const [r] = await db().select({ n: sql<number>`coalesce(sum(greatest(${invoice.total} - ${invoice.advance} - ${invoice.paid}, 0)), 0)::int` })
    .from(invoice).where(and(eq(invoice.customerId, inv.customerId), eq(invoice.currency, inv.currency), sql`${invoice.id} <> ${inv.id}`,
      sql`(${invoice.issuedOn} < ${inv.issuedOn}::date or (${invoice.issuedOn} = ${inv.issuedOn}::date and ${invoice.code} < ${inv.code}))`));
  return r?.n ?? 0;
}

/** True when this customer already has an opening balance (entered once). */
export async function hasOpening(customerId: string) {
  const r = await db().select({ id: invoiceLine.id }).from(invoiceLine).innerJoin(invoice, eq(invoice.id, invoiceLine.invoiceId))
    .where(and(eq(invoice.customerId, customerId), eq(invoiceLine.kind, "opening"))).limit(1);
  return r.length > 0;
}

// ---------- Payment proofs (owner 2026-12-10) ----------

export type ProofRow = {
  id: string; date: string; paidOn: string; sentAt: string; customerId: string; customer: string; amount: number; currency: Currency;
  method: string | null; reference: string | null; invoices: string[]; note: string | null;
  fileName: string; fileMime: string | null; status: ProofStatus; received: number | null; reason: string | null;
};

const proofCols = {
  id: schema.paymentProof.id, paidOn: schema.paymentProof.paidOn, createdAt: schema.paymentProof.createdAt, customerId: schema.paymentProof.customerId,
  customer: customer.clubName, amount: schema.paymentProof.amount, currency: schema.paymentProof.currency, method: schema.paymentProof.method,
  reference: schema.paymentProof.reference, invoices: schema.paymentProof.invoices, note: schema.paymentProof.note,
  fileName: schema.paymentProof.fileName, fileMime: schema.paymentProof.fileMime, status: schema.paymentProof.status,
  received: schema.paymentProof.received, reason: schema.paymentProof.reason,
};
const toProof = (r: { paidOn: string; createdAt: Date } & Omit<ProofRow, "date" | "paidOn" | "sentAt">): ProofRow => ({
  id: r.id, customerId: r.customerId, customer: r.customer, amount: r.amount, currency: r.currency, method: r.method, reference: r.reference,
  invoices: r.invoices, note: r.note, fileName: r.fileName, fileMime: r.fileMime, status: r.status, received: r.received, reason: r.reason,
  date: dayDate(r.paidOn), paidOn: r.paidOn, sentAt: dayDate(r.createdAt.toISOString().slice(0, 10)),
});

/**
 * Proofs, newest first: Admin's "To check" (status review, oldest first so the first sent is checked first) or a
 * customer's own (every status). Search on customer, reference and date.
 */
export async function proofPage(p: ListQuery & { status?: ProofStatus }): Promise<{ rows: ProofRow[]; total: number }> {
  const P = schema.paymentProof;
  const from = since(p.range);
  const where = and(p.customerId ? eq(P.customerId, p.customerId) : undefined, p.status ? eq(P.status, p.status) : undefined,
    searchWhere(p.q, { text: [customer.clubName, P.reference], dates: [dayText(P.paidOn)] }),
    from ? sql`${P.createdAt} >= ${from}::date` : undefined);
  const rows = await db().select({ ...proofCols, n: sql<number>`count(*) over ()`.mapWith(Number) })
    .from(P).innerJoin(customer, eq(customer.id, P.customerId)).where(where)
    .orderBy(p.status === "review" ? P.createdAt : desc(P.createdAt)).limit(BILLING_PAGE).offset(p.offset ?? 0);
  return { rows: rows.map((r) => toProof(r)), total: rows[0]?.n ?? 0 };
}

/** Proofs waiting for Admin: Billing's count in the menu and on its "To check" tab. */
export async function proofsToCheck(): Promise<number> {
  const [r] = await db().select({ n: sql<number>`count(*)::int` }).from(schema.paymentProof).where(eq(schema.paymentProof.status, "review"));
  return r?.n ?? 0;
}

/** One proof with its file (for Admin's check, or the customer's own). */
export async function proofById(id: string, customerId?: string) {
  const P = schema.paymentProof;
  const [r] = await db().select({ ...proofCols, fileProvider: P.fileProvider, fileKey: P.fileKey })
    .from(P).innerJoin(customer, eq(customer.id, P.customerId)).where(and(eq(P.id, id), customerId ? eq(P.customerId, customerId) : undefined));
  return r ?? null;
}

/** What the customer still owes, per currency (the proof form's amount and currency). */
export async function dueByCurrency(customerId: string): Promise<{ currency: Currency; due: number; invoices: { code: string; due: number }[] }[]> {
  const rows = await db().select({ code: invoice.code, currency: invoice.currency, due: sql<number>`(${invoice.total} - ${invoice.advance} - ${invoice.paid})::int` })
    .from(invoice).where(and(eq(invoice.customerId, customerId), sql`${invoice.total} - ${invoice.advance} - ${invoice.paid} > 0`))
    .orderBy(invoice.issuedOn, invoice.code);
  return CURRENCIES.map((c) => {
    const inv = rows.filter((r) => r.currency === c).map((r) => ({ code: r.code, due: Number(r.due) }));
    return { currency: c, due: inv.reduce((a, b) => a + b.due, 0), invoices: inv };
  }).filter((x) => x.due > 0);
}
