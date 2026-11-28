import { getActiveRole, getUser } from "@/lib/auth/guards";
import { pickPlan } from "@/lib/domain/shipment-plan";
import { reportError } from "@/lib/reports/route-error";
import { shipmentPlan } from "@/lib/reports/shipment-plan";
import { shipmentPlanPdf } from "@/lib/reports/shipment-plan-pdf";
import { shipmentPlanWorkbook } from "@/lib/reports/shipment-plan-excel";

const CODE = /^[A-Z0-9][A-Z0-9-]{0,40}$/i;
const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/**
 * Shipment plan (owner 2026-11-28) of the picked order parts (`orders`, their codes comma-separated: short enough for a long plan), as they are now:
 * `format=pdf` opens in the report viewer, `format=xlsx` downloads. Admin only.
 */
export async function GET(req: Request) {
  try {
    return await build(req);
  } catch (e) {
    return reportError("shipment-plan", e);
  }
}

async function build(req: Request) {
  const u = await getUser();
  if (!u || u === "disabled" || u.kind !== "staff" || (await getActiveRole(u)) !== "admin") return text("Not allowed", 403);
  const sp = new URL(req.url).searchParams;
  const codes = new Set((sp.get("orders") ?? "").split(",").filter((x) => CODE.test(x)));
  if (!codes.size) return text("Pick the orders.", 400);
  if (codes.size > 1000) return text("Too many orders.", 400);

  const data = await shipmentPlan();
  const r = pickPlan(data.customers, new Set(data.customers.flatMap((c) => c.orders.filter((o) => codes.has(o.code)).map((o) => o.id))));
  const pdf = sp.get("format") !== "xlsx";
  const name = `shipment-plan-${data.today}`;
  const body = pdf ? await shipmentPlanPdf(r, data.generatedAt) : await shipmentPlanWorkbook(r, data.generatedAt);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": pdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `${pdf && sp.get("download") !== "1" ? "inline" : "attachment"}; filename="${name}.${pdf ? "pdf" : "xlsx"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
