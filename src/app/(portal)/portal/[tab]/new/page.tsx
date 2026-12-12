import { Suspense } from "react";
import { and, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { MockupWizardClient } from "@/components/requests/MockupWizardClient";
import { OrderWizardClient } from "@/components/requests/OrderWizardClient";
import { requireCustomer } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { activeSizeNames, latestTerms, orderFabrics } from "@/lib/admin/queries";
import { customerCatalog } from "@/lib/requests/products";
import { fabricLabel } from "@/lib/domain/products";
import { approvedMockups, lastOrderFabric } from "@/lib/requests/queries";
import { PageSpinner } from "@/components/ui/Loaders";
import { SampleForm } from "@/components/requests/SampleForm";

/** New request wizard: mockup or order. `?from=MR-…` starts an order from that approved mockup. */
async function NewRequestBody({ params, searchParams }: { params: PageProps<"/portal/[tab]/new">["params"]; searchParams: PageProps<"/portal/[tab]/new">["searchParams"] }) {
  const { tab } = await params;
  if (tab !== "mockup" && tab !== "order" && tab !== "sample") redirect(`/portal/${tab}`);
  const { customer } = await requireCustomer();
  // Spec 020: pictures and one text box.
  if (tab === "sample") return <SampleForm customerId={customer.id} />;
  const terms = { n: (await latestTerms(customer.id)) ? 1 : 0 };
  if (tab === "order") {
    const from = (await searchParams).from;
    const [mockups, fabrics, catalog, last, sizes] = await Promise.all([
      approvedMockups(customer.id),
      orderFabrics(customer.id),
      customerCatalog(customer.id),
      lastOrderFabric(customer.id),
      activeSizeNames(),
    ]);
    return <OrderWizardClient customerId={customer.id} mockups={mockups} fabrics={fabrics} hasTerms={terms.n > 0} sizes={sizes}
      lastFabric={((f) => (f ? fabricLabel(f) : undefined))(fabrics.find((f) => fabricLabel(f) === last) ?? fabrics.find((f) => f.name === last))}
      preselect={typeof from === "string" ? from : undefined} products={catalog.map((x) => ({ id: x.id, label: x.label, group: x.groups[0]?.name ?? "Other", styles: x.styles }))} />;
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
    <Suspense fallback={<PageSpinner />}>
      <NewRequestBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}
