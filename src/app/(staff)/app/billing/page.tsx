import { Suspense } from "react";
import { BillingView } from "@/components/billing/BillingView";
import { ListSkeleton } from "@/components/ui/Loaders";
import { requireSuperAdmin } from "@/lib/auth/guards";
import * as B from "@/lib/billing/queries";

async function Body() {
  await requireSuperAdmin("/app/billing");
  const month = { range: "month" as const };
  const [cards, invoices, orders, payments, proofs] = await Promise.all([B.billingCards(), B.invoicePage(month), B.notInvoicedPage(month), B.paymentPage(month), B.proofPage({ status: "review" })]);
  return <BillingView cards={cards} first={{ invoices, orders, payments, proofs }} />;
}

/** Admin → Billing (owner 2026-12-10): invoices, orders not invoiced yet and payments, for every customer. */
export default function BillingPage() {
  return <Suspense fallback={<ListSkeleton />}><Body /></Suspense>;
}
