import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getActiveRole, getUser } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { estimatePdf } from "@/lib/reports/estimate-pdf";
import { reportError } from "@/lib/reports/route-error";

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
const DAY = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Karachi" });

/**
 * An order's price summary as a PDF (owner 2026-12-09: "Not invoiced yet", viewed and downloaded like an invoice):
 * `code=OR-00001`, inline; `download=1` downloads. A customer: only their own orders. Admin: any.
 */
export async function GET(req: Request) {
  try {
    const u = await getUser();
    if (!u || u === "disabled") return text("Not allowed", 403);
    const sp = new URL(req.url).searchParams;
    // An order, or a sample's order part (spec 020).
    const code = z.string().regex(/^(OR-\d+|SR-\d+-\d+)$/).safeParse(sp.get("code"));
    if (!code.success) return text("Not found.", 404);
    let mine: string | null = null;
    if (u.kind === "customer") {
      mine = (await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) }))?.id ?? null;
      if (!mine) return text("Not allowed", 403);
    } else if ((await getActiveRole(u)) !== "admin") return text("Not allowed", 403);
    const e = await db().query.orderEstimate.findFirst({
      where: mine ? and(eq(schema.orderEstimate.orderCode, code.data), eq(schema.orderEstimate.customerId, mine)) : eq(schema.orderEstimate.orderCode, code.data),
    });
    if (!e) return text("Not found.", 404);
    const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, e.customerId) });
    const logo = await fetch(new URL("/jns_logo.png", req.url)).then(async (r) => (r.ok ? `data:image/png;base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}` : null)).catch(() => null);
    const pdf = await estimatePdf({ customerName: c?.clubName ?? "", orderCode: e.orderCode, date: DAY.format(e.createdAt), estimate: e }, logo);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${sp.get("download") === "1" ? "attachment" : "inline"}; filename="price-summary-${e.orderCode}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return reportError("price-summary", e);
  }
}
