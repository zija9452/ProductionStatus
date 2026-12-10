import { ListSkeleton } from "@/components/ui/Loaders";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomerDetails, CustomerTabs } from "@/components/admin/CustomersAdmin";
import { CustomerCatalogAdmin, CustomerFabricsAdmin } from "@/components/admin/CustomerCatalogAdmin";
import { PriceAdmin } from "@/components/admin/PriceAdmin";
import { RushAdmin } from "@/components/admin/RushAdmin";
import { TermsAdmin } from "@/components/admin/TermsAdmin";
import { BillingView } from "@/components/billing/BillingView";
import { OpeningBalanceButton } from "@/components/billing/OpeningBalanceButton";
import * as B from "@/lib/billing/queries";
import { todayPk } from "@/lib/domain/report-range";
import { rushOf } from "@/lib/domain/prices";
import * as Q from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/guards";
import { CUSTOMER_TABS, type CustomerTab } from "@/lib/domain/nav";

type Props = PageProps<"/app/administration/[section]/[customerId]/[tab]">;

async function Body({ c, tab }: { c: Q.CustomerDetail; tab: CustomerTab }) {
  switch (tab) {
    case "details": return <CustomerDetails c={c} />;
    // Spec 017 (owner 2026-12-08): every global style and fabric, each switched on for this customer.
    case "catalog": return <CustomerCatalogAdmin rows={await Q.listCustomerStyles(c.id)} customerId={c.id} />;
    case "fabrics": return <CustomerFabricsAdmin rows={await Q.listCustomerFabrics(c.id)} customerId={c.id} />;
    case "price-list": {
      // Owner 2026-12-09: Category → Product → Style from the styles switched on for this customer (Catalog tab), and
      // the fabrics switched on (Fabrics tab). A row's own older choices stay editable.
      const [styles, fabrics, rows] = await Promise.all([Q.listCustomerStyles(c.id), Q.listCustomerFabrics(c.id), Q.listPriceRows(c.id)]);
      return <PriceAdmin customerId={c.id} customerName={c.clubName} lastCurrency={c.currency} rush={rushOf(c)} rows={rows} styles={styles} fabrics={fabrics} />;
    }
    // Owner 2026-12-09: the customer's rush charge, per piece.
    case "rush": return <RushAdmin customerId={c.id} rush={rushOf(c)} />;
    case "terms": return <TermsAdmin customerId={c.id} versions={await Q.listTerms(c.id)} />;
    // Owner 2026-12-10: this customer's billing; the opening balance is entered here, once.
    case "billing": {
      const q = { customerId: c.id, range: "month" as const };
      const [cards, invoices, orders, payments, opening, proofs] = await Promise.all([B.billingCards(c.id), B.invoicePage(q), B.notInvoicedPage(q), B.paymentPage(q), B.hasOpening(c.id), B.proofPage({ customerId: c.id, status: "review" })]);
      return <BillingView customerId={c.id} cards={cards} first={{ invoices, orders, payments, proofs }}
        extra={opening ? undefined : <OpeningBalanceButton customerId={c.id} currency={c.currency} today={todayPk()} />} />;
    }
  }
}

async function CustomerPage({ params }: Pick<Props, "params">) {
  const { section, customerId, tab } = await params;
  if (section !== "customers" || !CUSTOMER_TABS.some((t) => t.tab === tab)) notFound();
  await requireAdmin(`/app/administration/customers/${customerId}/${tab}`);
  const c = await Q.customerById(customerId);
  if (!c) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <Link href="/app/administration/customers" className="text-[13px] font-semibold text-accent">‹ All customers</Link>
        <span className="font-display text-[22px] font-bold uppercase tracking-[.02em]">{c.clubName}</span>
        <span className="text-xs text-muted">{c.email}</span>
      </div>
      <CustomerTabs customerId={c.id} active={tab as CustomerTab} />
      <Body c={c} tab={tab as CustomerTab} />
    </>
  );
}

/** One customer in Administration: Details · Catalog · Fabrics · Price list · Rush Charges · Terms · Billing. */
export default function AdministrationCustomer({ params }: Props) {
  return (
    <>
      <Suspense fallback={<ListSkeleton />}>
        <CustomerPage params={params} />
      </Suspense>
    </>
  );
}
