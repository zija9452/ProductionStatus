import { ListSkeleton } from "@/components/ui/Loaders";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomerDetails, CustomerTabs } from "@/components/admin/CustomersAdmin";
import { CustomerCatalogAdmin, CustomerFabricsAdmin } from "@/components/admin/CustomerCatalogAdmin";
import { PriceAdmin } from "@/components/admin/PriceAdmin";
import { TermsAdmin } from "@/components/admin/TermsAdmin";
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
      // Global products with a style switched on for this customer, and the fabrics switched on. Older rows on another
      // product stay listed and editable.
      const [styles, products, fabrics, rows] = await Promise.all([Q.listCustomerStyles(c.id), Q.listCategories(), Q.listCustomerFabrics(c.id), Q.listPriceRows(c.id)]);
      const offered = products.filter((p) => styles.some((s) => s.on && s.categoryId === p.id) || rows.some((r) => r.categoryId === p.id));
      return <PriceAdmin customerId={c.id} rows={rows} categories={offered} fabrics={fabrics.filter((f) => f.on)} />;
    }
    case "terms": return <TermsAdmin customerId={c.id} versions={await Q.listTerms(c.id)} />;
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

/** One customer in Administration: Details · Catalog · Fabrics · Price list · Terms. */
export default function AdministrationCustomer({ params }: Props) {
  return (
    <>
      <Suspense fallback={<ListSkeleton />}>
        <CustomerPage params={params} />
      </Suspense>
    </>
  );
}
