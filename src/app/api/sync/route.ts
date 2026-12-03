import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/guards";
import { applyBatch } from "@/lib/offline/apply";
import { MAX_SYNC_ITEMS, SyncRequest, type SyncResponse } from "@/lib/offline/schema";

/**
 * Spec 019: a staff device sends the actions it saved while offline (contract: specs/019-offline-sync/contracts).
 * A fixed URL, not a Server Action, so actions saved before a deploy are still accepted after it (research R6).
 */
export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u === "disabled") return NextResponse.json({ error: "Signed out" }, { status: 401 });
  if (u.kind !== "staff") return NextResponse.json({ error: "Staff only" }, { status: 403 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid body" }, { status: 400 }); }
  if (Array.isArray((body as { items?: unknown })?.items) && (body as { items: unknown[] }).items.length > MAX_SYNC_ITEMS) {
    return NextResponse.json({ error: `At most ${MAX_SYNC_ITEMS} actions at a time` }, { status: 413 });
  }
  const p = SyncRequest.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  // Never act for another account: the device keeps these until that account signs in again (FR-021).
  if (p.data.items.some((it) => it.userId !== u.id)) return NextResponse.json({ error: "Signed in as someone else" }, { status: 409 });
  const results = await applyBatch(u, p.data.items);
  return NextResponse.json({ results } satisfies SyncResponse, { headers: { "Cache-Control": "no-store" } });
}
