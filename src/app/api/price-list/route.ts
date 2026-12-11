import { eq } from "drizzle-orm";
import { z } from "zod";
import { listPriceRows, rushCharge } from "@/lib/admin/queries";
import { getActiveRole, getUser } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { priceListPdf } from "@/lib/reports/price-pdf";
import { reportError } from "@/lib/reports/route-error";

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/**
 * A customer's price list as a PDF sheet (owner 2026-12-09): opens in the PDF viewer (inline); `download=1` downloads.
 * Admin: any customer (`customer=<id>`). A customer: only their own (the parameter is ignored).
 */
export async function GET(req: Request) {
  try {
    const u = await getUser();
    if (!u || u === "disabled") return text("Not allowed", 403);
    const sp = new URL(req.url).searchParams;
    let customerId: string | null = null;
    if (u.kind === "customer") {
      const c = await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) });
      customerId = c?.id ?? null;
    } else if ((await getActiveRole(u)) === "admin" && u.superAdmin && z.uuid().safeParse(sp.get("customer")).success) {
      customerId = sp.get("customer");
    }
    if (!customerId) return text("Not allowed", 403);
    const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, customerId) });
    if (!c) return text("Customer not found.", 404);
    const [rows, rush] = await Promise.all([listPriceRows(c.id), rushCharge(c.id)]);
    if (!rows.length) return text("No prices yet.", 404);
    // The J&S logo (public/jns_logo.png, a PNG copy of the SVG for the PDF), read from this site like a browser would.
    const logo = await fetch(new URL("/jns_logo.png", req.url)).then(async (r) => (r.ok ? `data:image/png;base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}` : null)).catch(() => null);
    const pdf = await priceListPdf(c.clubName, rows, logo, rush);
    const safe = c.clubName.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "customer";
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${sp.get("download") === "1" ? "attachment" : "inline"}; filename="price-list-${safe}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return reportError("price-list", e);
  }
}
