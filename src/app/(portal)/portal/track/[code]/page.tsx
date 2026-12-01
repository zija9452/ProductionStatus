import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TrackingPage } from "@/components/requests/TrackingBox";
import { Spinner } from "@/components/ui/Loaders";
import { requireCustomer } from "@/lib/auth/guards";
import { trackingPage } from "@/lib/tracking";

/** A customer's shipment tracking (owner 2026-12-01: a page, not a pop-up). Other customers' shipments are "not found". */
async function Body({ params }: { params: PageProps<"/portal/track/[code]">["params"] }) {
  const { code } = await params;
  const { customer } = await requireCustomer();
  const t = await trackingPage(decodeURIComponent(code), customer.id);
  if (!t) notFound();
  return <TrackingPage info={t.info} d={t.detail} fallback="/portal/order" />;
}

export default function TrackPage({ params }: PageProps<"/portal/track/[code]">) {
  return (
    <Suspense fallback={<div className="grid place-items-center gap-3 py-16 text-sm text-muted"><Spinner className="size-8" />Getting the latest from the courier…</div>}>
      <Body params={params} />
    </Suspense>
  );
}
