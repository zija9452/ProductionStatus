import { getActiveRole, getUser } from "@/lib/auth/guards";
import { reportError } from "@/lib/reports/route-error";
import { pendingReport } from "@/lib/reports/pending-report";
import { pendingReportPdf } from "@/lib/reports/pending-pdf";
import { pendingReportWorkbook } from "@/lib/reports/pending-excel";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/**
 * Pending order list (owner 2026-11-21) as it is now, for `customers=all` or picked customer ids (comma-separated):
 * `format=pdf` opens in the report viewer, `format=xlsx` downloads. Admin only.
 */
export async function GET(req: Request) {
  try {
    return await build(req);
  } catch (e) {
    return reportError("pending", e);
  }
}

async function build(req: Request) {
  const u = await getUser();
  if (!u || u === "disabled" || u.kind !== "staff" || (await getActiveRole(u)) !== "admin") return text("Not allowed", 403);
  const sp = new URL(req.url).searchParams;
  const raw = sp.get("customers") ?? "";
  const ids = raw === "all" ? null : [...new Set(raw.split(",").filter((x) => UUID.test(x)))];
  if (ids && !ids.length) return text("Choose the customers.", 400);
  if (ids && ids.length > 500) return text("Too many customers.", 400);

  const r = await pendingReport(ids);
  const pdf = sp.get("format") !== "xlsx";
  const stamp = r.generatedAt.slice(0, 10);
  const name = ids?.length === 1 && r.customers[0] ? `pending-orders-${r.customers[0].name.replace(/[^\w-]+/g, "-")}-${stamp}` : `pending-orders-${stamp}`;
  const body = pdf ? await pendingReportPdf(r) : await pendingReportWorkbook(r);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": pdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `${pdf && sp.get("download") !== "1" ? "inline" : "attachment"}; filename="${name}.${pdf ? "pdf" : "xlsx"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
