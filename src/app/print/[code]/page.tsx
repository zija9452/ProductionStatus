import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { JobSheet } from "@/components/work/JobSheet";
import { loadArtwork } from "@/app/(staff)/app/artwork-actions";
import { orderSizeCharts } from "@/lib/requests/products";
import { requireStaff } from "@/lib/auth/guards";
import { mayPrintJobSheet } from "@/lib/domain/order";
import { getRequest } from "@/lib/requests/queries";

/**
 * An order's job sheet to print for production (owner 2026-11-13): page 1 the artwork on top and the approved mockup
 * under it (owner 2026-11-16), page 2
 * the size sheet. Its own page without the app's menu, so the browser prints only the sheet.
 */
async function JobSheetBody({ params }: { params: PageProps<"/print/[code]">["params"] }) {
  const { user, activeRole } = await requireStaff();
  if (!mayPrintJobSheet(activeRole, user.department)) redirect("/app");
  const r = await getRequest(decodeURIComponent((await params).code));
  if (!r || r.type !== "order") notFound();
  // The generated artwork (owner 2026-11-16), or the one built from the order until it is saved.
  // Each line's size chart under the size sheet (owner 2026-11-16).
  return <JobSheet r={r} art={await loadArtwork(r.code)} charts={await orderSizeCharts(r.customerId, r.items)} />;
}

export default function JobSheetPage({ params }: PageProps<"/print/[code]">) {
  return (
    <Suspense fallback={<p className="m-6 text-sm text-muted">Loading…</p>}>
      <JobSheetBody params={params} />
    </Suspense>
  );
}
