import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { OrderWizardClient } from "@/components/requests/OrderWizardClient";
import { ListSkeleton } from "@/components/ui/Loaders";
import { requireAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { activeSizeNames, latestTerms, orderFabrics } from "@/lib/admin/queries";
import { customerCatalog } from "@/lib/requests/products";
import { fabricLabel } from "@/lib/domain/products";
import { approvedMockups, lastOrderFabric } from "@/lib/requests/queries";
import { CustomerPick } from "./customer-pick";

/**
 * Admin's "+ Add Order" (owner 2026-11-14): choose the customer, then the customer's own order form for them (their
 * approved designs or an old design, Excel or filled in by hand), with Admin's priority, deadline and compensation.
 */
async function NewOrderBody({ searchParams }: { searchParams: PageProps<"/app/new-order">["searchParams"] }) {
  await requireAdmin("/app/new-order");
  const id = (await searchParams).customer;
  const customers = await db().select({ id: schema.customer.id, name: schema.customer.clubName }).from(schema.customer)
    .innerJoin(schema.user, eq(schema.user.id, schema.customer.userId)).orderBy(asc(schema.customer.clubName));
  const c = typeof id === "string" ? customers.find((x) => x.id === id) : undefined;
  if (!c) return <CustomerPick customers={customers} />;
  const [mockups, fabrics, catalog, last, terms] = await Promise.all([
    approvedMockups(c.id),
    // Spec 017 (owner 2026-12-08): every active global product and fabric (only here, never in the portal); products
    // with no style switched on for this customer are marked.
    orderFabrics(c.id, true),
    customerCatalog(c.id, { withGlobal: true }),
    lastOrderFabric(c.id),
    latestTerms(c.id),
  ]);
  const sizes = await activeSizeNames();
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-2.5">
        <span className="text-xs text-muted">Customer</span>
        <b>{c.name}</b>
        <Link href="/app/new-order" className="text-[13px] font-semibold text-accent">Change</Link>
      </div>
      <OrderWizardClient key={c.id} admin customerId={c.id} mockups={mockups} fabrics={fabrics} hasTerms={!!terms} sizes={sizes}
        lastFabric={((f) => (f ? fabricLabel(f) : undefined))(fabrics.find((f) => fabricLabel(f) === last) ?? fabrics.find((f) => f.name === last))} products={catalog.map((x) => ({ id: x.id, label: x.label, group: `${x.groups[0]?.name ?? "Other"}${x.global ? " (not active for this customer)" : ""}`, styles: x.styles }))} />
    </>
  );
}

export default function NewOrderPage({ searchParams }: PageProps<"/app/new-order">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <NewOrderBody searchParams={searchParams} />
    </Suspense>
  );
}
