import { desc, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getActiveRole, getUser } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";

/**
 * Spec 019 (FR-004a, T041a): a short summary of every order for Admin's offline search. `since` = only the ones changed
 * after it; `codes` lists every order still there, so the device drops removed ones. No prices, no phone numbers.
 */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u || u === "disabled") return NextResponse.json({ error: "Signed out" }, { status: 401 });
  if (u.kind !== "staff" || (await getActiveRole(u)) !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const since = new URL(req.url).searchParams.get("since");
  const after = since && !Number.isNaN(Date.parse(since)) ? new Date(since) : null;
  const { request, customer } = schema;
  const now = new Date();
  const [rows, codes] = await Promise.all([
    db().select({ code: request.code, customer: customer.clubName, title: request.title, at: request.at, type: request.type, updatedAt: request.updatedAt })
      .from(request).innerJoin(customer, eq(customer.id, request.customerId))
      .where(after ? gt(request.updatedAt, after) : undefined).orderBy(desc(request.updatedAt)),
    db().select({ code: request.code }).from(request),
  ]);
  return NextResponse.json({
    now: now.toISOString(),
    rows: rows.map((r) => ({ code: r.code, customer: r.customer, article: r.title, at: r.at, type: r.type, updatedAt: r.updatedAt.toISOString() })),
    codes: codes.map((c) => c.code),
  }, { headers: { "Cache-Control": "no-store" } });
}
