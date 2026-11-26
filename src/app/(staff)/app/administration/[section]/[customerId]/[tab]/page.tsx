import { ListSkeleton } from "@/components/ui/Loaders";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomerDetails, CustomerTabs } from "@/components/admin/CustomersAdmin";
import { FabricsAdmin } from "@/components/admin/FabricsAdmin";
import { PanelSizesAdmin } from "@/components/admin/PanelSizesAdmin";
import { GarmentWeightsAdmin } from "@/components/admin/GarmentWeightsAdmin";
import { StylesAdmin } from "@/components/admin/StylesAdmin";
import { PriceAdmin } from "@/components/admin/PriceAdmin";
import { TermsAdmin } from "@/components/admin/TermsAdmin";
import * as Q from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/guards";
import { CUSTOMER_TABS, type CustomerTab } from "@/lib/domain/nav";

type Props = PageProps<"/app/administration/[section]/[customerId]/[tab]">;

async function Body({ c, tab }: { c: Q.CustomerDetail; tab: CustomerTab }) {
  switch (tab) {
    case "details": return <CustomerDetails c={c} />;
    // Spec 017: the customer's own catalog, fabrics and widths & heights (the same as Administration's).
    case "catalog": {
      const [rows, groups, products] = await Promise.all([Q.listStyles(c.id), Q.listGroups(c.id), Q.listCategories(c.id)]);
      return <StylesAdmin rows={rows} groups={groups} products={products} customerId={c.id} />;
    }
    case "fabrics": return <FabricsAdmin rows={await Q.listFabrics(c.id)} customerId={c.id} />;
    case "width-height": return <PanelSizesAdmin rows={await Q.listPanelSizes(c.id)} customer />;
    case "garment-weight": return <GarmentWeightsAdmin rows={await Q.listGarmentWeights(c.id)} customer />;
    case "price-list": {
      // Spec 017 (owner 2026-11-24): the customer's own products and fabrics only. Older rows on a global product stay
      // listed and editable, so that product is still offered for them.
      const [ownP, globalP, fabrics, rows] = await Promise.all([Q.listCategories(c.id), Q.listCategories(), Q.listFabrics(c.id), Q.listPriceRows(c.id)]);
      const used = globalP.filter((p) => rows.some((r) => r.categoryId === p.id)).map((p) => ({ ...p, label: `${p.label} (Global)` }));
      return <PriceAdmin customerId={c.id} rows={rows} categories={[...ownP, ...used]} fabrics={fabrics} />;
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

/** One customer in Administration: Details · Catalog · Fabrics · Width & Height · Price list · Terms. */
export default function AdministrationCustomer({ params }: Props) {
  return (
    <>
      <Suspense fallback={<ListSkeleton />}>
        <CustomerPage params={params} />
      </Suspense>
    </>
  );
}
