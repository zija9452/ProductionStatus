import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MarkSeen } from "@/components/portal/MarkSeen";
import { CustomerRequestPage } from "@/components/requests/CustomerRequests";
import { requireCustomer } from "@/lib/auth/guards";
import { itemDocs } from "@/lib/requests/products";
import { forCustomer } from "@/lib/requests/customer-view";
import { getRequest, orderGroup } from "@/lib/requests/queries";
import { OrderGroup } from "@/components/requests/OrderGroup";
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
  return (
    <>
      <MarkSeen code={full.code} stamp={`${full.history.length}:${full.at}`} />
      <CustomerRequestPage r={r} docs={r.type === "mockup" ? await itemDocs(r.items) : {}} dispatches={r.type === "order" ? await dispatchesOf([r.code]) : []} />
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
