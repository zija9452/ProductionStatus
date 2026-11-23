import { getActiveRole, getUser } from "@/lib/auth/guards";
import { reportError } from "@/lib/reports/route-error";
import { daysIn, PDF_MAX_DAYS } from "@/lib/domain/report-range";
import { parseShipmentQuery, shipmentReport } from "@/lib/reports/shipment-report";
import { shipmentReportWorkbook } from "@/lib/reports/shipment-excel";
import { shipmentReportPdf } from "@/lib/reports/shipment-pdf";

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/**
 * The Shipment report (owner 2026-11-21) for a customer's picked boxes in a From–To range: `format=pdf` opens in the
 * report viewer (inline), `format=xlsx` downloads. Admin only. No PDF over PDF_MAX_DAYS (take the Excel).
 */
export async function GET(req: Request) {
  try {
    return await build(req);
  } catch (e) {
    return reportError("shipments", e);
  }
}

async function build(req: Request) {
  const u = await getUser();
  if (!u || u === "disabled" || u.kind !== "staff" || (await getActiveRole(u)) !== "admin") return text("Not allowed", 403);
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const p = parseShipmentQuery(sp);
  if (!p.ok) return text(p.error, 400);
  const pdf = sp.format !== "xlsx";
  if (pdf && daysIn(p.q.from, p.q.to) > PDF_MAX_DAYS) return text(`More than ${PDF_MAX_DAYS} days: download the Excel instead.`, 400);

  const r = await shipmentReport(p.q);
  if (!r.boxes.length) return text("No shipments for this choice.", 404);
  const safe = r.customerName.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "customer";
  const name = `shipment-report-${safe}-${p.q.from === p.q.to ? p.q.from : `${p.q.from}-to-${p.q.to}`}`;
  const body = pdf ? await shipmentReportPdf(p.q, r) : await shipmentReportWorkbook(p.q, r);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": pdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `${pdf && sp.download !== "1" ? "inline" : "attachment"}; filename="${name}.${pdf ? "pdf" : "xlsx"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
