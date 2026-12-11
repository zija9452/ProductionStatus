import { and, desc, eq, inArray, isNotNull, isNull, ne, notInArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { searchWhere } from "@/lib/search-where";
import { db, schema } from "@/lib/db/client";
import { isKitCategory } from "@/lib/domain/kit";
import { NOT_PENDING } from "@/lib/domain/pending-report";
import type { Holder } from "@/lib/domain/request";
import { partPieces, type PartPiece } from "@/lib/requests/estimate";

/** Kit pairing (owner 2026-12-09): an order part's kit state, read on the server (Admin only: callers check). */

export const openPart = (p: PartPiece) => !NOT_PENDING.includes(p.at as Holder);

/** An order part (article) by its code. */
export async function pieceByCode(code: string) {
  return (await partPieces({ codes: [code] }))[0] ?? null;
}

/** True when one of these orders is already invoiced. */
export async function invoiced(customerId: string, codes: string[]) {
  const e = await db().select({ id: schema.orderEstimate.id }).from(schema.orderEstimate)
    .where(and(eq(schema.orderEstimate.customerId, customerId), inArray(schema.orderEstimate.orderCode, codes), isNotNull(schema.orderEstimate.invoiceId))).limit(1);
  return e.length > 0;
}

/** One article the open one can pair with. */
export type KitOption = { code: string; label: string; fabric: string; pieces: number };
export type KitOptions = { rows: KitOption[]; total: number };
/** `me` and `pairedWith` are shown like the options (owner 2026-12-09: name left, order no. right). */
/** `locked` (owner 2026-12-09): dispatched or invoiced, so the kit can no longer be paired or changed. */
export type KitState = { group: string; me: KitOption; pairedWith: KitOption | null; options: KitOptions; locked: boolean };

const label = (p: { product: string; style: string | null }) => [p.product, p.style].filter(Boolean).join(" · ");
const count = (sizes: Record<string, number>) => Object.values(sizes).reduce((n, q) => n + q, 0);
const option = (p: PartPiece): KitOption => ({ code: p.code, label: label(p), fabric: p.fabric, pieces: count(p.sizes) });

/** The "Pair with" list, 50 at a time (owner 2026-12-09: 10,000+ orders): filtered in the database, newest first. */
export const KIT_PAGE = 50;

/**
 * Articles this one can pair with: the same customer's, not dispatched yet, not in a kit, in the same category, another
 * product. `q` searches the order number and the product name.
 */
export async function kitOptionsOf(me: PartPiece, { q, offset = 0 }: { q?: string; offset?: number } = {}): Promise<KitOptions> {
  const { request, requestItem, category } = schema;
  if (!me.productId || !me.groupId) return { rows: [], total: 0 };
  const src = alias(requestItem, "src");
  const pid = sql<string>`coalesce(${requestItem.categoryId}, ${src.categoryId})`;
  const style = sql<string | null>`case when ${requestItem.categoryId} is not null then ${requestItem.neckStyle} else coalesce(${src.neckStyle}, ${requestItem.neckStyle}) end`;
  const term = q?.trim().replace(/[%_\\]/g, (c) => `\\${c}`);
  const where = and(
    eq(request.type, "order"), eq(request.customerId, me.customerId), ne(request.id, me.id), isNull(request.kitWith),
    notInArray(request.at, [...NOT_PENDING]), eq(category.groupId, me.groupId), ne(category.id, me.productId),
    searchWhere(term, { codes: [request.code], prefixes: ["OR"], text: [requestItem.categoryName] }),
  );
  const base = () => db().select({
    code: request.code, product: requestItem.categoryName, style, fabric: requestItem.fabric, sizes: requestItem.sizes, n: sql<number>`count(*) over ()`.mapWith(Number),
  }).from(request).innerJoin(requestItem, eq(requestItem.requestId, request.id)).leftJoin(src, eq(src.id, requestItem.sourceItemId))
    .innerJoin(category, sql`${category.id} = ${pid}`).where(where);
  const rows = await base().orderBy(desc(request.submittedAt), desc(request.code)).limit(KIT_PAGE).offset(offset);
  return {
    rows: rows.map((r) => ({ code: r.code, label: label(r), fabric: r.fabric ?? "", pieces: count(r.sizes) })),
    total: rows[0]?.n ?? (offset ? offset : 0),
  };
}

/** The open article's kit state and the first page of its "Pair with" list. Null when it can't be a kit. */
export async function kitStateOf(code: string): Promise<KitState | null> {
  const me = await pieceByCode(code);
  if (!me || !isKitCategory(me.group)) return null;
  // One more trip: the partner when paired, else the first 50 to pair with.
  const [partner, options] = me.kitWith
    ? [(await partPieces({ ids: [me.kitWith] }))[0], { rows: [], total: 0 }]
    : [undefined, await kitOptionsOf(me)];
  const orders = [me.groupCode ?? me.code, ...(partner ? [partner.groupCode ?? partner.code] : [])];
  const locked = !openPart(me) || (!!partner && !openPart(partner)) || await invoiced(me.customerId, orders);
  return {
    group: me.group ?? "", me: option(me),
    pairedWith: partner ? option(partner) : null,
    options, locked,
  };
}
