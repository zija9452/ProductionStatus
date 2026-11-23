import { getActiveRole, getUser } from "@/lib/auth/guards";
import { orderWorkbook } from "@/lib/requests/excel";
import { getRequest } from "@/lib/requests/queries";

/** ⬇ Download Excel for an order: Admin, Filing Incharge, or the order's Filing Designer (spec 006 US4). */
export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[code]/excel">) {
  const u = await getUser();
  if (!u || u === "disabled" || u.kind !== "staff") return new Response("Not allowed", { status: 403 });
  const role = await getActiveRole(u);
  const { code } = await ctx.params;
  const r = await getRequest(decodeURIComponent(code));
  if (!r || r.type !== "order") return new Response("Not found", { status: 404 });
  const allowed = role === "admin"
    || (u.department === "filing" && (role === "incharge" || (role === "designer" && r.designerId === u.id)));
  if (!allowed) return new Response("Not allowed", { status: 403 });

  const body = await orderWorkbook(r);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${r.code}-order-sheet.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
