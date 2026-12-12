import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MarkSeen } from "@/components/portal/MarkSeen";
import { CustomerRequestPage } from "@/components/requests/CustomerRequests";
import { requireCustomer } from "@/lib/auth/guards";
import { itemDocs } from "@/lib/requests/products";
import { forCustomer } from "@/lib/requests/customer-view";
import { getRequest, orderGroup } from "@/lib/requests/queries";
import { OrderGroup, OrderParts } from "@/components/requests/OrderGroup";
import { groupStatus } from "@/lib/domain/sub-orders";
import { dispatchesOf } from "@/lib/requests/shipments";
import { PageSpinner } from "@/components/ui/Loaders";

/** A customer's own submitted request. Other customers' codes are "not found". */
async function RequestPageBody({ params }: { params: PageProps<"/portal/[tab]/[code]">["params"] }) {
  const { tab, code } = await params;
  const { customer } = await requireCustomer();
  const full = await getRequest(decodeURIComponent(code), customer.id);
  // An order's own number OR-n (014): the order with its parts.
  if (!full && tab === "order") {
    const g = await orderGroup(decodeURIComponent(code), customer.id);
    if (g) return <OrderGroup g={g} dispatches={await dispatchesOf(g.parts.map((p) => p.code))} />;
  }
  // A sample (spec 020) opens only under Sample request, and nothing else does.
  if (!full || (tab === "sample" ? !full.sample : full.sample || full.type !== tab)) notFound();
  const r = forCustomer(full);
  // A sample's order parts (SR-n-1, -2…): where the sample is now, above its design (owner 2026-12-12).
  const g = full.sample && full.type === "mockup" ? await orderGroup(full.code, customer.id) : null;
  const status = g ? groupStatus(g.parts.map((p) => ({ at: p.at, packedAt: null, started: p.started, testPrint: p.testPrint }))) : undefined;
  const production = g && (
    <section className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0">Your sample order</h3>
      </div>
      <OrderParts g={g} base="sample" dispatches={await dispatchesOf(g.parts.map((p) => p.code))} />
      <h3 className="m-0 mt-2">Design</h3>
    </section>
  );
  return (
    <>
      <MarkSeen code={full.code} stamp={`${full.history.length}:${full.at}`} />
      <CustomerRequestPage r={r} docs={r.type === "mockup" ? await itemDocs(r.items) : {}} dispatches={r.type === "order" ? await dispatchesOf([r.code]) : []} production={production} status={status} />
    </>
  );
}

/** Customer data is read per request behind Suspense (Cache Components). */
export default function RequestPage({ params }: PageProps<"/portal/[tab]/[code]">) {
  return (
    <Suspense fallback={<PageSpinner />}>
      <RequestPageBody params={params} />
    </Suspense>
  );
}
