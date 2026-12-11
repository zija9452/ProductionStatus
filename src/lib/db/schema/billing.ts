import { check, date, index, integer, jsonb, bigint, pgSequence, pgTable, timestamp, uuid, text, type AnyPgColumn } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { InvoiceLineKind } from "../../domain/invoice.ts";
import { user } from "./auth.ts";
import type { EstimateLine, EstimateRush } from "../../domain/estimate.ts";
import type { Currency } from "../../domain/prices.ts";
import { customer } from "./customer.ts";

/**
 * An order's estimate (owner 2026-12-09): priced from the customer's price list when the order is made, per piece,
 * kept as it was then (a later price change does not touch it). Not a bill and has no number: Admin makes the invoice
 * later, often for several orders at once, and the estimate then leaves the "not billed" list (`invoiceId`, next step).
 */
export const orderEstimate = pgTable("order_estimate", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  /** The whole order's code (OR-00001); its parts are on the lines. */
  orderCode: text("order_code").notNull().unique(),
  lines: jsonb("lines").$type<EstimateLine[]>().notNull(),
  rush: jsonb("rush").$type<EstimateRush[]>().notNull().default([]),
  /** Cents per currency, rush included. */
  totals: jsonb("totals").$type<Partial<Record<Currency, number>>>().notNull(),
  /** Articles with no price yet ("Price on request"). */
  unpriced: integer("unpriced").notNull().default(0),
  /** The invoice that billed it; null = not billed yet. */
  invoiceId: uuid("invoice_id").references((): AnyPgColumn => invoice.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("order_estimate_customer").on(t.customerId, t.createdAt), index("order_estimate_invoice").on(t.invoiceId),
  index("order_estimate_order_code_trgm").using("gin", t.orderCode.op("gin_trgm_ops"))]);

export const invoiceCodeSeq = pgSequence("invoice_code_seq", { startWith: 1, minValue: 1 });

/**
 * An invoice (owner 2026-12-09): one customer, one currency, several orders (or an opening balance). Its lines are
 * kept as saved; `total` is their sum. No due date (owner 2026-12-10). `advance` (paid before) is taken off; payments may be partial.
 */
export const invoice = pgTable("invoice", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** INV-00001 */
  code: text("code").notNull().unique(),
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "restrict" }),
  currency: text("currency").$type<Currency>().notNull(),
  issuedOn: date("issued_on").notNull(),
  /** Cents. */
  total: integer("total").notNull(),
  /** Cents the customer paid before this invoice (an advance), taken off the total. */
  advance: integer("advance").notNull().default(0),
  /** Cents, the payments' sum (kept with them). */
  paid: integer("paid").notNull().default(0),
  note: text("note"),
  createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check("invoice_currency", sql`${t.currency} in ('USD', 'PKR')`),
  check("invoice_advance", sql`${t.advance} >= 0`),
  index("invoice_customer_idx").on(t.customerId, t.issuedOn),
  index("invoice_issued_idx").on(t.issuedOn),
  // Search boxes (owner 2026-12-11): trigram indexes keep "contains" searches fast on big tables (pg_trgm).
  index("invoice_code_trgm").using("gin", t.code.op("gin_trgm_ops")),
]);

export const invoiceLine = pgTable("invoice_line", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceId: uuid("invoice_id").notNull().references(() => invoice.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  kind: text("kind").$type<InvoiceLineKind>().notNull(),
  description: text("description").notNull(),
  orderCode: text("order_code"),
  qty: integer("qty").notNull(),
  /** Cents a piece; negative for a discount. */
  unit: integer("unit").notNull(),
}, (t) => [index("invoice_line_invoice_idx").on(t.invoiceId, t.position)]);

/** A payment against an invoice; several make a part payment. */
export const payment = pgTable("payment", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceId: uuid("invoice_id").notNull().references(() => invoice.id, { onDelete: "cascade" }),
  /** Cents, more than 0. */
  amount: integer("amount").notNull(),
  paidOn: date("paid_on").notNull(),
  method: text("method"),
  note: text("note"),
  /** The bank's transaction / reference no. */
  reference: text("reference"),
  /** The customer's proof it came from (owner 2026-12-10), if any. */
  proofId: uuid("proof_id").references((): AnyPgColumn => paymentProof.id, { onDelete: "set null" }),
  createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [check("payment_amount", sql`${t.amount} > 0`), index("payment_invoice_idx").on(t.invoiceId), index("payment_paid_idx").on(t.paidOn)]);

/**
 * A customer's payment proof (owner 2026-12-10): they pay outside the app (bank, wire), then send the amount, date,
 * reference and a slip or screenshot. Nothing is paid until Admin checks the bank and confirms the amount that arrived
 * (it becomes payments, oldest invoice first, or the invoices the customer named first); or rejects it with a reason.
 */
export const paymentProof = pgTable("payment_proof", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  currency: text("currency").$type<Currency>().notNull(),
  /** Cents the customer says they sent. */
  amount: integer("amount").notNull(),
  paidOn: date("paid_on").notNull(),
  /** Optional (owner 2026-12-10: keep it easy, amount + date + proof only). */
  method: text("method"),
  reference: text("reference"),
  /** The invoices the customer says it is for (codes); empty = J&S applies it, oldest first. */
  invoices: jsonb("invoices").$type<string[]>().notNull().default([]),
  note: text("note"),
  fileProvider: text("file_provider").notNull(),
  fileKey: text("file_key").notNull(),
  fileName: text("file_name").notNull(),
  fileMime: text("file_mime"),
  fileSize: bigint("file_size", { mode: "number" }),
  /** review: waiting for Admin; received: confirmed (payments made); rejected: with `reason`. */
  status: text("status").$type<ProofStatus>().notNull().default("review"),
  /** Cents Admin confirmed as received (may be less than sent: bank fees). */
  received: integer("received"),
  reason: text("reason"),
  sentBy: text("sent_by").references(() => user.id, { onDelete: "set null" }),
  decidedBy: text("decided_by").references(() => user.id, { onDelete: "set null" }),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check("payment_proof_currency", sql`${t.currency} in ('USD', 'PKR')`),
  check("payment_proof_amount", sql`${t.amount} > 0`),
  check("payment_proof_status", sql`${t.status} in ('review', 'received', 'rejected')`),
  index("payment_proof_customer_idx").on(t.customerId, t.createdAt),
  index("payment_proof_status_idx").on(t.status, t.createdAt),
  // Search boxes (owner 2026-12-11): trigram indexes keep "contains" searches fast on big tables (pg_trgm).
  index("payment_proof_reference_trgm").using("gin", t.reference.op("gin_trgm_ops")),
]);

export type ProofStatus = "review" | "received" | "rejected";
