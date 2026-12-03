import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/guards";
import { SYNC_VERSION } from "@/lib/offline/schema";

/** Spec 019: connectivity probe for staff devices (GET or HEAD) and the server's time. */
async function state() {
  const u = await getUser();
  if (!u || u === "disabled") return NextResponse.json({ error: "Signed out" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ now: new Date().toISOString(), v: SYNC_VERSION }, { headers: { "Cache-Control": "no-store" } });
}

export const GET = state;
export const HEAD = state;
