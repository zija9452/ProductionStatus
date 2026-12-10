import { eq, sql } from "drizzle-orm";
import { schema, type withTx } from "@/lib/db/client";
import type { Currency } from "@/lib/domain/prices";

type Tx = Parameters<Parameters<typeof withTx>[0]>[0];
const { invoice, payment } = schema;

/**
 * Puts a payment on a customer's unpaid invoices (owner 2026-12-10, as B2B billing does): the invoices the customer
 * named first, then the oldest; each invoice gets its own payment row. Locks the invoices, so two payments at once
 * can't pay one twice. Returns null when it is more than they owe (the caller rolls back).
 */
export async function applyPayment(tx: Tx, p: {
  customerId: string; currency: Currency; amount: number; paidOn: string; method?: string | null; note?: string | null;
  reference?: string | null; proofId?: string | null; userId: string; first?: string[];
}): Promise<{ id: string; code: string; amount: number }[] | null> {
  const open = (await tx.execute<{ id: string; code: string; left: number }>(sql`
    select id, code, (total - advance - paid)::int as left from invoice
    where customer_id = ${p.customerId} and currency = ${p.currency} and total - advance - paid > 0
    order by issued_on, code for update`)).rows;
  const named = new Set(p.first ?? []);
  const order = [...open.filter((o) => named.has(o.code)), ...open.filter((o) => !named.has(o.code))];
  // staff-ring: none. Payments show only on Billing (Admin, online only), never on an offline page.
  let rest = p.amount;
  const out: { id: string; code: string; amount: number }[] = [];
  for (const o of order) {
    if (!rest) break;
    const amount = Math.min(rest, Number(o.left));
    await tx.update(invoice).set({ paid: sql`${invoice.paid} + ${amount}` }).where(eq(invoice.id, o.id));
    await tx.insert(payment).values({
      invoiceId: o.id, amount, paidOn: p.paidOn, method: p.method || null, note: p.note || null,
      reference: p.reference || null, proofId: p.proofId ?? null, createdBy: p.userId,
    });
    out.push({ id: o.id, code: o.code, amount });
    rest -= amount;
  }
  return rest ? null : out;
}
