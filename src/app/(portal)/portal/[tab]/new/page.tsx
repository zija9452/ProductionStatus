import { Suspense } from "react";
import { and, asc, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { MockupWizardClient } from "@/components/requests/MockupWizardClient";
import { OrderWizardClient } from "@/components/requests/OrderWizardClient";
import { requireCustomer } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { byOrder, latestTerms } from "@/lib/admin/queries";
import { customerCatalog } from "@/lib/requests/products";
import { approvedMockups, lastOrderFabric } from "@/lib/requests/queries";

/** New request wizard: mockup or order. `?from=MR-…` starts an order from that approved mockup. */
async function NewRequestBody({ params, searchParams }: { params: PageProps<"/portal/[tab]/new">["params"]; searchParams: PageProps<"/portal/[tab]/new">["searchParams"] }) {
  const { tab } = await params;
  if (tab !== "mockup" && tab !== "order") redirect(`/portal/${tab}`);
  const { customer } = await requireCustomer();
  const terms = { n: (await latestTerms(customer.id)) ? 1 : 0 };
  if (tab === "order") {
    const from = (await searchParams).from;
    const [mockups, fabrics, catalog, last] = await Promise.all([
      approvedMockups(customer.id),
      db().select({ name: schema.fabric.name }).from(schema.fabric).where(eq(schema.fabric.active, true)).orderBy(...byOrder(schema.fabric.sortOrder), asc(schema.fabric.name)),
      customerCatalog(customer.id),
      lastOrderFabric(customer.id),
    ]);
    return <OrderWizardClient customerId={customer.id} mockups={mockups} fabrics={fabrics.map((f) => f.name)} hasTerms={terms.n > 0}
      lastFabric={last && fabrics.some((f) => f.name === last) ? last : undefined}
      preselect={typeof from === "string" ? from : undefined} products={catalog.map((x) => ({ id: x.id, label: x.label }))} />;
  }
  // "+ Add article" (owner 2026-11-06): ?to=MR-… adds articles to the customer's own article-wise mockup.
  const to = (await searchParams).to;
  let addTo: { code: string; title: string; existing: number } | undefined;
  if (typeof to === "string") {
    const r = await db().query.request.findFirst({ where: and(eq(schema.request.code, to), eq(schema.request.type, "mockup"), eq(schema.request.customerId, customer.id)) });
    if (!r) redirect("/portal/mockup");
    if (!r.articleWise) redirect(`/portal/mockup/${r.code}`);
    // The new articles are numbered after the MR's own (Article 3 when it has 2).
    const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(schema.requestItem).where(eq(schema.requestItem.requestId, r.id));
    addTo = { code: r.code, title: r.title, existing: n };
  }
  // Keyed so a new MR and "+ Add article" never share one wizard state (Next keeps the page alive in the background).
  return <MockupWizardClient key={addTo?.code ?? "new"} customerId={customer.id} catalog={await customerCatalog(customer.id)} hasTerms={terms.n > 0} addTo={addTo} />;
}

/** Wizard data is read per request behind Suspense (Cache Components). */
export default function NewRequestPage({ params, searchParams }: PageProps<"/portal/[tab]/new">) {
  return (
    <Suspense fallback={<p className="m-0 text-xs text-muted">Loading…</p>}>
      <NewRequestBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}
