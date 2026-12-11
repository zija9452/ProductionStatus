import { eq } from "drizzle-orm";
import { z } from "zod";
import { getActiveRole, getUser } from "@/lib/auth/guards";
import { proofById } from "@/lib/billing/queries";
import { db, schema } from "@/lib/db/client";
import { reportError } from "@/lib/reports/route-error";
import { storageFor } from "@/lib/storage";
import type { ProviderName } from "@/lib/storage/provider";

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/** A payment proof's file (owner 2026-12-10): `id=…`; a customer only their own, Admin any. Opens a short-lived link. */
export async function GET(req: Request) {
  try {
    const u = await getUser();
    if (!u || u === "disabled") return text("Not allowed", 403);
    const id = z.uuid().safeParse(new URL(req.url).searchParams.get("id"));
    if (!id.success) return text("Not found.", 404);
    let mine: string | undefined;
    if (u.kind === "customer") {
      mine = (await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) }))?.id;
      if (!mine) return text("Not allowed", 403);
    } else if ((await getActiveRole(u)) !== "admin" || !u.superAdmin) return text("Not allowed", 403); // Billing: Super Admin only (owner 2026-12-11)
    const p = await proofById(id.data, mine);
    if (!p) return text("Not found.", 404);
    const url = await storageFor(p.fileProvider as ProviderName).getDownloadUrl(p.fileKey, 600);
    return Response.redirect(new URL(url, req.url), 302);
  } catch (e) {
    return reportError("payment-proof", e);
  }
}
