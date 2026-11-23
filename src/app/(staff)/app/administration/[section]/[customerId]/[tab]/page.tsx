import { ListSkeleton } from "@/components/ui/Loaders";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomerDetails, CustomerTabs } from "@/components/admin/CustomersAdmin";
import { CustomerSizeSpecs } from "@/components/admin/CustomerSizeSpecs";
import { PriceAdmin } from "@/components/admin/PriceAdmin";
import { TermsAdmin } from "@/components/admin/TermsAdmin";
import * as Q from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/guards";
import type { CustomerTab } from "@/lib/domain/nav";

type Params = PageProps<"/app/administration/[section]/[customerId]/[tab]">["params"];

async function Body({ c, tab }: { c: Q.CustomerDetail; tab: CustomerTab }) {
  switch (tab) {
    case "details": return <CustomerDetails c={c} />;
    case "size-specs": return <CustomerSizeSpecs customerId={c.id} rows={await Q.listCustomerSpecs(c.id)} />;
    case "price-list": return <PriceAdmin customerId={c.id} rows={await Q.listPriceRows(c.id)} categories={await Q.listCategories()} fabrics={await Q.listFabrics()} />;
    case "terms": return <TermsAdmin customerId={c.id} versions={await Q.listTerms(c.id)} />;
  }
}

async function CustomerPage({ params }: { params: Params }) {
  const { section, customerId, tab } = await params;
  if (section !== "customers") notFound();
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

/** One customer in Administration: Details · Size charts · Specs · Price list · Terms. */
export default function AdministrationCustomer({ params }: PageProps<"/app/administration/[section]/[customerId]/[tab]">) {
  return (
    <>
      <Suspense fallback={<ListSkeleton />}>
        <CustomerPage params={params} />
      </Suspense>
    </>
  );
}
