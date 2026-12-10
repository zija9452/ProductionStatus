"use server";

import { eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { isKitCategory, KIT_MSG } from "@/lib/domain/kit";
import { partPieces, type PartPiece } from "@/lib/requests/estimate";
import { invoiced, kitOptionsOf, kitStateOf, openPart, pieceByCode, type KitOptions, type KitState } from "@/lib/requests/kit";
import { ringStaff } from "@/lib/realtime/staff-ring";
import { safe } from "@/lib/safe-action";

/**
 * Kit pairing (owner 2026-12-09): Admin pairs two order parts of one customer in a kit category (Basketball, American
 * Football, Soccer), maybe from two orders, any time before dispatch. The customer's prices don't change; the invoice
 * uses the kit price.
 */
type Res = { ok: true } | { ok: false; error: string };
const Code = z.string().regex(/^OR-\d+(-\d+)?$/);

async function admin() {
  const s = await requireStaff();
  return s.activeRole === "admin";
}

const order = (p: PartPiece) => p.groupCode ?? p.code;

export type { KitState } from "@/lib/requests/kit";

/** The open article's kit state again (after a change in the side panel). */
export async function kitState(code: unknown): Promise<KitState | null> {
  if (!(await admin())) return null;
  const c = Code.safeParse(code);
  return c.success ? kitStateOf(c.data) : null;
}

const More = z.object({ code: Code, q: z.string().max(60).optional(), offset: z.number().int().min(0).max(100000).default(0) });

/** The "Pair with" list again: a search, or the next 50 as Admin scrolls. */
export async function kitOptions(input: unknown): Promise<KitOptions | null> {
  if (!(await admin())) return null;
  const p = More.safeParse(input);
  const me = p.success ? await pieceByCode(p.data.code) : null;
  return me && p.success ? kitOptionsOf(me, p.data) : null;
}

const Pair = z.object({ code: Code, withCode: Code });

export const pairKit = safe(async function pairKit(input: unknown): Promise<Res> {
  if (!(await admin())) return { ok: false, error: "Only Admin can pair a kit." };
  const p = Pair.safeParse(input);
  if (!p.success) return { ok: false, error: "Choose the article to pair with." };
  const [a, b] = await Promise.all([pieceByCode(p.data.code), pieceByCode(p.data.withCode)]);
  if (!a || !b || a.id === b.id) return { ok: false, error: "Article not found." };
  if (!isKitCategory(a.group) || !isKitCategory(b.group)) return { ok: false, error: KIT_MSG.notKitCategory };
  if (a.customerId !== b.customerId) return { ok: false, error: KIT_MSG.sameCustomer };
  if (a.group !== b.group) return { ok: false, error: KIT_MSG.sameCategory };
  if (a.productId === b.productId) return { ok: false, error: KIT_MSG.sameProduct };
  if (!openPart(a) || !openPart(b)) return { ok: false, error: KIT_MSG.dispatched };
  if (a.kitWith || b.kitWith) return { ok: false, error: KIT_MSG.taken };
  if (await invoiced(a.customerId, [order(a), order(b)])) return { ok: false, error: KIT_MSG.invoiced };
  ringStaff(a.code); ringStaff(b.code); // Offline copies of the accounts these show to are saved again.
  await db().update(schema.request).set({ kitWith: b.id }).where(eq(schema.request.id, a.id));
  await db().update(schema.request).set({ kitWith: a.id }).where(eq(schema.request.id, b.id));
  // The customer's prices stay as ordered (owner 2026-12-09); the kit price goes on the invoice.
  refresh();
  return { ok: true };
});

/** Unpair: both articles are single pieces again. */
export const unpairKit = safe(async function unpairKit(code: unknown): Promise<Res> {
  if (!(await admin())) return { ok: false, error: "Only Admin can unpair a kit." };
  const c = Code.safeParse(code);
  const a = c.success ? await pieceByCode(c.data) : null;
  if (!a?.kitWith) return { ok: false, error: "This article is not in a kit." };
  const [b] = await partPieces({ ids: [a.kitWith] });
  if (!openPart(a) || (b && !openPart(b))) return { ok: false, error: KIT_MSG.dispatched };
  if (await invoiced(a.customerId, [order(a), ...(b ? [order(b)] : [])])) return { ok: false, error: KIT_MSG.invoiced };
  ringStaff(a.code); if (b) ringStaff(b.code);
  await db().update(schema.request).set({ kitWith: null }).where(inArray(schema.request.id, [a.id, ...(b ? [b.id] : [])]));
  refresh();
  return { ok: true };
});
