"use server";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { DATE_RANGES } from "@/lib/admin/queries";
import { logAdmin } from "@/lib/admin/log";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { applyPayment } from "@/lib/billing/apply";
import { PROOF_MAX, proofKeyPrefix, proofMime, SlipFile } from "@/lib/billing/slip";
import { cloudStorage } from "@/lib/storage";
import { safeSegment } from "@/lib/storage/keys";
import type { UploadTarget } from "@/lib/storage/provider";
import * as B from "@/lib/billing/queries";
import { db, schema, withTx } from "@/lib/db/client";
import { formatInvoiceCode, invoiceTotal, openingLine, type InvoiceLine } from "@/lib/domain/invoice";
import { CURRENCIES, money, type Currency } from "@/lib/domain/prices";
import { ringStaff } from "@/lib/realtime/staff-ring";
import { customerSignalId, signal } from "@/lib/realtime/signal";
import { todayPk } from "@/lib/domain/report-range";
import { safe } from "@/lib/safe-action";

/** Billing (owner 2026-12-10): Admin makes invoices, records payments and a customer's opening balance. */

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };
const { invoice, invoiceLine, payment, orderEstimate } = schema;

/** Rupees are whole (paisa in hundreds); dollars may have cents. */
const whole = (cents: number, c: Currency) => c === "USD" || cents % 100 === 0;
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
const Cents = z.number().int().min(0).max(1_000_000_000);
const Method = z.string().trim().max(60).optional();
const List = z.object({ customerId: z.string().uuid().optional(), q: z.string().max(60).optional(), range: z.enum(DATE_RANGES).optional(), offset: z.number().int().min(0).max(1_000_000).optional() });

/** The billing lists' next page, or a new search (Admin only). */
export async function billingList(kind: unknown, input: unknown) {
  await requireSuperAdmin();
  const k = z.enum(["invoices", "orders", "payments", "proofs"]).safeParse(kind);
  const p = List.safeParse(input);
  if (!k.success || !p.success) return null;
  if (k.data === "invoices") return { kind: "invoices" as const, ...(await B.invoicePage(p.data)) };
  if (k.data === "orders") return { kind: "orders" as const, ...(await B.notInvoicedPage(p.data)) };
  // Every proof waiting, whatever its date (no date chips there).
  if (k.data === "proofs") return { kind: "proofs" as const, ...(await B.proofPage({ ...p.data, range: undefined, status: "review" })) };
  return { kind: "payments" as const, ...(await B.paymentPage(p.data)) };
}

const PickIn = z.object({ customerId: z.string().uuid(), currency: z.enum(CURRENCIES), q: z.string().max(40).optional(), offset: z.number().int().min(0).max(1_000_000).optional() });

/** The new invoice's search list: a page of the customer's orders not invoiced yet (searched on the server). */
export async function billableOrders(input: unknown) {
  await requireSuperAdmin();
  const p = PickIn.safeParse(input);
  return p.success ? B.billablePage(p.data.customerId, p.data.currency, p.data) : null;
}

/** The currencies the customer's orders not invoiced yet are in. */
export async function billableCurrencies(customerId: unknown) {
  await requireSuperAdmin();
  const id = z.string().uuid().safeParse(customerId);
  return id.success ? B.billableCurrencies(id.data) : null;
}

/** An order (OR-n), or a sample's order part (SR-n-k, spec 020: each sample article is billed on its own). */
const BillCode = z.string().regex(/^(OR-\d+|SR-\d+-\d+)$/);
const DraftIn = z.object({ customerId: z.string().uuid(), orders: z.array(BillCode).max(200), currency: z.enum(CURRENCIES) });

/** The new invoice's lines for the ticked orders (fixed prices; kits at the kit price). */
export async function invoiceDraft(input: unknown) {
  await requireSuperAdmin();
  const p = DraftIn.safeParse(input);
  return p.success ? B.invoiceDraft(p.data.customerId, p.data.orders, p.data.currency) : null;
}

const CreateIn = DraftIn.extend({
  issuedOn: Day,
  orders: z.array(BillCode).min(1, "Tick at least one order.").max(200),
  shipping: Cents.default(0),
  discount: Cents.default(0),
  advance: Cents.default(0),
  payment: Cents.default(0),
  method: Method,
  note: z.string().trim().max(500).optional(),
});

/**
 * Generate the invoice: its lines are made again here from the orders (never taken from the screen), the orders leave
 * "Not invoiced yet", and the payment received now is saved as its first payment. Advance + payment can't be more than
 * the total.
 */
export const createInvoice = safe(async function createInvoice(input: unknown): Promise<Result<{ code: string }>> {
  const { user } = await requireSuperAdmin();
  const p = CreateIn.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  for (const [label, v] of [["Shipping", d.shipping], ["Discount", d.discount], ["Advance", d.advance], ["Payment", d.payment]] as const) {
    if (!whole(v, d.currency)) return { ok: false, error: `${label}: rupees are whole numbers.` };
  }
  const draft = await B.invoiceDraft(d.customerId, d.orders, d.currency);
  if (!draft) return { ok: false, error: "An order was already invoiced or is not this customer's. Open the form again." };
  if (draft.unpriced.length) return { ok: false, error: `${draft.unpriced.join(", ")} has articles with no price. Bill it when it is priced.` };
  if (!draft.lines.length) return { ok: false, error: "These orders have no prices in this currency." };
  const lines: InvoiceLine[] = [...draft.lines];
  if (d.shipping) lines.push({ kind: "shipping", description: "Shipping", orderCode: null, qty: 1, unit: d.shipping });
  if (d.discount) lines.push({ kind: "discount", description: "Discount", orderCode: null, qty: 1, unit: -d.discount });
  const total = invoiceTotal(lines);
  if (total <= 0) return { ok: false, error: "The total must be more than 0." };
  if (d.advance + d.payment > total) return { ok: false, error: `Advance and payment together are more than the total (${money(total, d.currency)}).` };

  const made = await withTx(async (tx) => {
    const [{ n }] = (await tx.execute<{ n: string }>(sql`select nextval('invoice_code_seq') as n`)).rows;
    const code = formatInvoiceCode(Number(n));
    const [inv] = await tx.insert(invoice).values({
      code, customerId: d.customerId, currency: d.currency, issuedOn: d.issuedOn, total, advance: d.advance, paid: d.payment, note: d.note || null, createdBy: user.id,
    }).returning({ id: invoice.id });
    await tx.insert(invoiceLine).values(lines.map((l, i) => ({ invoiceId: inv.id, position: i, ...l })));
    // Only orders still not invoiced: a second Admin billing the same order at once makes this one stop.
    const marked = await tx.update(orderEstimate).set({ invoiceId: inv.id })
      .where(and(eq(orderEstimate.customerId, d.customerId), inArray(orderEstimate.orderCode, d.orders), isNull(orderEstimate.invoiceId))).returning({ id: orderEstimate.id });
    if (marked.length !== new Set(d.orders).size) throw new Error("ALREADY_INVOICED");
    if (d.payment) await tx.insert(payment).values({ invoiceId: inv.id, amount: d.payment, paidOn: d.issuedOn, method: d.method || null, createdBy: user.id });
    return { code, id: inv.id };
  }).catch((e: unknown) => { if (e instanceof Error && e.message === "ALREADY_INVOICED") return null; throw e; });
  if (!made) return { ok: false, error: "An order was invoiced by someone else just now. Open the form again." };
  // History (owner 2026-12-10): who made it, for how much, and what was paid then.
  const m = (c: number) => money(c, d.currency);
  await logAdmin(user.id, "invoice", made.id, `Invoice created · ${m(total)} · ${d.orders.join(", ")}`);
  if (d.advance) await logAdmin(user.id, "invoice", made.id, `Advance ${m(d.advance)}`);
  if (d.payment) await logAdmin(user.id, "invoice", made.id, `Payment ${m(d.payment)}${d.method ? ` · ${d.method}` : ""}`);
  ringStaff(d.orders); // Invoiced orders can't change their kit pairing any more: their pages are saved again.
  refresh();
  return { ok: true, data: { code: made.code } };
});

// Owner 2026-12-10: a payment slip (photo or PDF) instead of a method; optional.
const PayIn = z.object({ invoiceId: z.string().uuid(), amount: Cents.min(1, "Write the amount."), paidOn: Day, file: SlipFile.optional(), note: z.string().trim().max(300).optional() });

/** Signed upload target for a payment slip Admin adds with Record payment (in the customer's payments folder). */
export const createSlipUpload = safe(async function createSlipUpload(input: unknown): Promise<Result<UploadTarget>> {
  await requireSuperAdmin();
  const p = z.object({ invoiceId: z.string().uuid(), fileName: z.string().min(1).max(200), mime: z.string().max(120), size: z.number().int().positive().max(PROOF_MAX, "The file must be 20 MB or smaller.") }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (!proofMime(p.data.mime, p.data.fileName)) return { ok: false, error: "Add a photo (JPG, PNG, WEBP, HEIC) or a PDF." };
  const [c] = await db().select({ slug: schema.customer.folderSlug }).from(invoice).innerJoin(schema.customer, eq(schema.customer.id, invoice.customerId)).where(eq(invoice.id, p.data.invoiceId));
  if (!c) return { ok: false, error: "Invoice not found." };
  return { ok: true, data: await cloudStorage().createUpload(`${proofKeyPrefix(c.slug)}${Date.now()}-${safeSegment(p.data.fileName)}`, p.data.mime, p.data.size) };
});

/**
 * A payment from the customer (owner 2026-12-10): it pays their oldest unpaid invoice first, then the next (same
 * currency), so an old balance is cleared first. Never more than the customer owes in all. Each invoice it reaches
 * gets its own payment row and history line.
 */
export const recordPayment = safe(async function recordPayment(input: unknown): Promise<Result<{ paid: string[] }>> {
  const { user } = await requireSuperAdmin();
  const p = PayIn.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  const inv = await db().query.invoice.findFirst({ where: eq(invoice.id, d.invoiceId) });
  if (!inv) return { ok: false, error: "Invoice not found." };
  if (!whole(d.amount, inv.currency)) return { ok: false, error: "Rupees are whole numbers." };
  const due = await B.customerDue(inv.customerId, inv.currency);
  if (d.amount > due) return { ok: false, error: `The customer owes ${money(due, inv.currency)} in all. The payment can't be more.` };
  // staff-ring: none. Payments show only on Billing (Admin, online only), never on an offline page.
  let slug: string | null = null;
  if (d.file) {
    [{ slug }] = await db().select({ slug: schema.customer.folderSlug }).from(schema.customer).where(eq(schema.customer.id, inv.customerId));
    if (!d.file.key.startsWith(proofKeyPrefix(slug)) || !proofMime(d.file.mime, d.file.key)) return { ok: false, error: "Add the payment slip again." };
  }
  const parts = await withTx(async (tx) => {
    // The slip is kept like a customer's, already received (Admin saw the money), and linked to the payments.
    const [proof] = d.file ? await tx.insert(schema.paymentProof).values({
      customerId: inv.customerId, currency: inv.currency, amount: d.amount, paidOn: d.paidOn, invoices: [inv.code],
      fileProvider: d.file.provider, fileKey: d.file.key, fileName: d.file.name, fileMime: d.file.mime, fileSize: d.file.size,
      status: "received", received: d.amount, sentBy: user.id, decidedBy: user.id, decidedAt: new Date(),
    }).returning({ id: schema.paymentProof.id }) : [];
    const out = await applyPayment(tx, {
      customerId: inv.customerId, currency: inv.currency, amount: d.amount, paidOn: d.paidOn, note: d.note, proofId: proof?.id ?? null, userId: user.id,
    });
    if (!out) throw new Error("BALANCE_CHANGED");
    return out;
  }).catch((e) => (e instanceof Error && e.message === "BALANCE_CHANGED" ? null : Promise.reject(e)));
  if (!parts) return { ok: false, error: "The balance changed just now. Open the invoice again." };
  const when = d.paidOn !== todayPk() ? ` (paid ${B.dayDate(d.paidOn)})` : "";
  for (const x of parts) {
    const split = parts.length > 1 ? ` · part of ${money(d.amount, inv.currency)}` : "";
    await logAdmin(user.id, "invoice", x.id, `Payment ${money(x.amount, inv.currency)}${d.file ? " · with payment slip" : ""}${split}${when}`);
  }
  refresh();
  return { ok: true, data: { paid: parts.map((x) => `${x.code} ${money(x.amount, inv.currency)}`) } };
});

const DueIn = z.object({ customerId: z.string().uuid(), currency: z.enum(CURRENCIES) });

/** What the customer still owes on all their invoices (the form's "Previous balance", the payment's limit). */
export async function customerDue(input: unknown) {
  await requireSuperAdmin();
  const p = DueIn.safeParse(input);
  return p.success ? B.customerDue(p.data.customerId, p.data.currency) : null;
}

const OpeningIn = z.object({ customerId: z.string().uuid(), amount: Cents.min(1, "Write the amount."), currency: z.enum(CURRENCIES), asOf: Day });

/** What the customer owed before this system, entered once: an invoice with one "Opening balance" line. */
export const addOpeningBalance = safe(async function addOpeningBalance(input: unknown): Promise<Result<{ code: string }>> {
  const { user } = await requireSuperAdmin();
  const p = OpeningIn.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  if (!whole(d.amount, d.currency)) return { ok: false, error: "Rupees are whole numbers." };
  if (await B.hasOpening(d.customerId)) return { ok: false, error: "This customer already has an opening balance." };
  // staff-ring: none. An opening balance shows only on Billing (Admin, online only), never on an offline page.
  const line = openingLine(d.amount, B.usDate(d.asOf));
  const code = await withTx(async (tx) => {
    const [{ n }] = (await tx.execute<{ n: string }>(sql`select nextval('invoice_code_seq') as n`)).rows;
    const code = formatInvoiceCode(Number(n));
    const [inv] = await tx.insert(invoice).values({ code, customerId: d.customerId, currency: d.currency, issuedOn: d.asOf, total: d.amount, createdBy: user.id }).returning({ id: invoice.id });
    await tx.insert(invoiceLine).values({ invoiceId: inv.id, position: 0, ...line });
    await logAdmin(user.id, "invoice", inv.id, `Opening balance · ${money(d.amount, d.currency)} as of ${B.dayDate(d.asOf)}`);
    return code;
  });
  refresh();
  return { ok: true, data: { code } };
});

/** What the new invoice's panel needs: the customers and today (owner 2026-12-10: the form is a side panel). */
export async function invoiceFormData() {
  await requireSuperAdmin();
  const [customers, next] = await Promise.all([B.billCustomers(), B.nextInvoiceCode()]);
  return { customers, next, today: todayPk() };
}

/** One invoice for its side panel: the invoice, its lines and payments, and its history. */
export async function invoiceDetails(code: unknown) {
  await requireSuperAdmin();
  const c = z.string().regex(/^INV-\d+$/).safeParse(code);
  return c.success ? B.invoiceDetail(c.data) : null;
}

// ---------- Payment proofs (owner 2026-12-10) ----------

const ConfirmIn = z.object({
  id: z.string().uuid(),
  /** What reached the bank (may be less than sent: bank fees). */
  received: Cents.min(1, "Write the amount that reached the bank."),
  paidOn: Day,
});

/**
 * Admin checked the bank: the amount that arrived becomes payments, on the invoices the customer named first, then the
 * oldest. Once only (a second Confirm finds it already decided).
 */
export const confirmProof = safe(async function confirmProof(input: unknown): Promise<Result<{ paid: string[] }>> {
  const { user } = await requireSuperAdmin();
  const p = ConfirmIn.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  const pr = await B.proofById(d.id);
  if (!pr) return { ok: false, error: "Payment not found." };
  if (pr.status !== "review") return { ok: false, error: "This payment is already checked." };
  if (!whole(d.received, pr.currency)) return { ok: false, error: "Rupees are whole numbers." };
  const due = await B.customerDue(pr.customerId, pr.currency);
  if (d.received > due) return { ok: false, error: `The customer owes ${money(due, pr.currency)} in all. The amount can't be more.` };
  // staff-ring: none. Payments show only on Billing (Admin, online only), never on an offline page.
  const parts = await withTx(async (tx) => {
    const [mark] = await tx.update(schema.paymentProof).set({ status: "received", received: d.received, decidedBy: user.id, decidedAt: new Date() })
      .where(and(eq(schema.paymentProof.id, d.id), eq(schema.paymentProof.status, "review"))).returning({ id: schema.paymentProof.id });
    if (!mark) return "taken" as const;
    const out = await applyPayment(tx, {
      customerId: pr.customerId, currency: pr.currency, amount: d.received, paidOn: d.paidOn, method: pr.method,
      reference: pr.reference, proofId: pr.id, userId: user.id, first: pr.invoices,
    });
    if (!out) throw new Error("BALANCE_CHANGED");
    return out;
  }).catch((e) => (e instanceof Error && e.message === "BALANCE_CHANGED" ? null : Promise.reject(e)));
  if (parts === "taken") return { ok: false, error: "This payment is already checked." };
  if (!parts) return { ok: false, error: "The balance changed just now. Open the payment again." };
  const ref = pr.reference ? ` · Ref ${pr.reference}` : "";
  for (const x of parts) {
    const split = parts.length > 1 ? ` · part of ${money(d.received, pr.currency)}` : "";
    await logAdmin(user.id, "invoice", x.id, `Payment ${money(x.amount, pr.currency)} · customer's payment slip${ref}${split}`);
  }
  after(() => signal(customerSignalId(pr.customerId)));
  refresh();
  return { ok: true, data: { paid: parts.map((x) => `${x.code} ${money(x.amount, pr.currency)}`) } };
});

const RejectIn = z.object({ id: z.string().uuid(), reason: z.string().trim().min(3, "Write why, so the customer knows.").max(300) });

/** Admin: the money did not arrive (or the proof is wrong); the customer sees the reason. Their balance stays. */
export const rejectProof = safe(async function rejectProof(input: unknown): Promise<Result> {
  const { user } = await requireSuperAdmin();
  const p = RejectIn.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  // staff-ring: none. Proofs show only on Billing (Admin, online only).
  const [r] = await db().update(schema.paymentProof).set({ status: "rejected", reason: p.data.reason, decidedBy: user.id, decidedAt: new Date() })
    .where(and(eq(schema.paymentProof.id, p.data.id), eq(schema.paymentProof.status, "review"))).returning({ customerId: schema.paymentProof.customerId });
  if (!r) return { ok: false, error: "This payment is already checked." };
  after(() => signal(customerSignalId(r.customerId)));
  refresh();
  return { ok: true };
});
