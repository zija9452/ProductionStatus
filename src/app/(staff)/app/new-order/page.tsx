import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { OrderWizardClient } from "@/components/requests/OrderWizardClient";
import { ListSkeleton } from "@/components/ui/Loaders";
import { requireAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { byOrder, latestTerms } from "@/lib/admin/queries";
import { customerCatalog } from "@/lib/requests/products";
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
    db().select({ name: schema.fabric.name }).from(schema.fabric).where(eq(schema.fabric.active, true)).orderBy(...byOrder(schema.fabric.sortOrder), asc(schema.fabric.name)),
    customerCatalog(c.id),
    lastOrderFabric(c.id),
    latestTerms(c.id),
  ]);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-2.5">
        <span className="text-xs text-muted">Customer</span>
        <b>{c.name}</b>
        <Link href="/app/new-order" className="text-[13px] font-semibold text-accent">Change</Link>
      </div>
      <OrderWizardClient key={c.id} admin customerId={c.id} mockups={mockups} fabrics={fabrics.map((f) => f.name)} hasTerms={!!terms}
        lastFabric={last && fabrics.some((f) => f.name === last) ? last : undefined} products={catalog.map((x) => ({ id: x.id, label: x.label }))} />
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
