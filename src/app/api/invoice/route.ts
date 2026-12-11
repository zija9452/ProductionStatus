import { eq } from "drizzle-orm";
import { z } from "zod";
import { getActiveRole, getUser } from "@/lib/auth/guards";
import { invoiceByCode } from "@/lib/billing/queries";
import { db, schema } from "@/lib/db/client";
import { invoicePdf } from "@/lib/reports/invoice-pdf";
import { reportError } from "@/lib/reports/route-error";

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/**
 * An invoice as a PDF (owner 2026-12-10): `code=INV-00001`, inline; `download=1` downloads. A customer: only their own
 * invoices. Admin: any.
 */
export async function GET(req: Request) {
  try {
    const u = await getUser();
    if (!u || u === "disabled") return text("Not allowed", 403);
    const sp = new URL(req.url).searchParams;
    const code = z.string().regex(/^INV-\d+$/).safeParse(sp.get("code"));
    if (!code.success) return text("Not found.", 404);
    let mine: string | undefined;
    if (u.kind === "customer") {
      mine = (await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) }))?.id;
      if (!mine) return text("Not allowed", 403);
    } else if ((await getActiveRole(u)) !== "admin" || !u.superAdmin) return text("Not allowed", 403); // Billing: Super Admin only (owner 2026-12-11)
    const inv = await invoiceByCode(code.data, mine);
    if (!inv) return text("Not found.", 404);
    const logo = await fetch(new URL("/jns_logo.png", req.url)).then(async (r) => (r.ok ? `data:image/png;base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}` : null)).catch(() => null);
    const pdf = await invoicePdf(inv, logo);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${sp.get("download") === "1" ? "attachment" : "inline"}; filename="invoice-${inv.code}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return reportError("invoice", e);
  }
}
