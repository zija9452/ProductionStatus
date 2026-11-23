import { Suspense } from "react";
import { ReportGenerator } from "@/components/reports/ReportGenerator";
import { requireAdmin } from "@/lib/auth/guards";

async function Body() {
  await requireAdmin("/app/reports");
  return (
    <>
      <p className="m-0 text-xs text-muted"><span className="font-mono uppercase tracking-[.1em]">Admin</span> · Shipment and pending orders reports, as a PDF or Excel</p>
      <ReportGenerator />
    </>
  );
}

/** Admin → Reports (owner 2026-11-21): Generate report asks what to show, then opens the PDF or downloads the Excel. */
export default function ReportsPage() {
  return <Suspense><Body /></Suspense>;
}
