import { and, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { listPriceRows, rushCharge } from "@/lib/admin/queries";
import { db, schema } from "@/lib/db/client";
import { buildEstimate, type Estimate, type EstimateInput, type PiecePrice } from "@/lib/domain/estimate";
import { categorySizes, OLD_DESIGN, type OrderDraft, type Pick, type PickCategory } from "@/lib/domain/order";
import { CURRENCIES, money, type Currency } from "@/lib/domain/prices";

/** The customer's single-piece prices, as the estimate uses them (owner 2026-12-09: per piece, never a kit's). */
async function piecePrices(customerId: string): Promise<PiecePrice[]> {
  return (await listPriceRows(customerId)).filter((r) => r.kind === "single").map((r) => ({
    productId: r.pieces[0].productId, style: r.pieces[0].style, fabric: r.pieces[0].fabric, currency: r.currency, price: r.price, sizePrices: r.sizePrices,
  }));
}

/** One ordered article (a pick's category, with its part code once made) to price. */
export type EstimateLineIn = { part: string | null; pk: Pick; c: PickCategory };

/**
 * An order's estimate from the customer's price list and rush charge (owner 2026-12-09). An article from a mockup takes
 * its product and style from the mockup's article; an old design has its own.
 */
export async function estimateOrder(customerId: string, lines: EstimateLineIn[], rushOrder: boolean): Promise<Estimate> {
  const fromMockup = lines.filter((l) => l.pk.code !== OLD_DESIGN).map((l) => l.c.itemId);
  const [prices, rush, src] = await Promise.all([
    piecePrices(customerId),
    rushCharge(customerId),
    fromMockup.length
      ? db().select({ id: schema.requestItem.id, productId: schema.requestItem.categoryId, style: schema.requestItem.neckStyle })
        .from(schema.requestItem).where(inArray(schema.requestItem.id, fromMockup))
      : Promise.resolve([]),
  ]);
  const S = new Map(src.map((x) => [x.id, x]));
  // Each product's category (owner 2026-12-09): "Baseball · Jersey · Round Neck", two products may share a name.
  const productIds = [...new Set(lines.map((l) => (l.pk.code === OLD_DESIGN ? l.c.categoryId : S.get(l.c.itemId)?.productId)).filter((x): x is string => !!x))];
  const groups = productIds.length
    ? await db().select({ id: schema.category.id, group: schema.articleGroup.name }).from(schema.category)
      .leftJoin(schema.articleGroup, eq(schema.articleGroup.id, schema.category.groupId)).where(inArray(schema.category.id, productIds))
    : [];
  const G = new Map(groups.map((x) => [x.id, x.group]));
  const items: EstimateInput[] = lines.map(({ part, pk, c }) => {
    const m = pk.code === OLD_DESIGN ? null : S.get(c.itemId);
    const style = m ? m.style : c.style ?? null;
    const productId = m ? m.productId : c.categoryId ?? null;
    return {
      part, label: [productId ? G.get(productId) : null, c.categoryName, style].filter(Boolean).join(" · "),
      productId, style, fabric: c.fabric, sizes: categorySizes(pk, c),
    };
  });
  return buildEstimate(items, prices, rush, rushOrder);
}

/** A draft's estimate, before it is sent (the wizard's Review step). */
export const estimateDraft = (customerId: string, d: OrderDraft) =>
  estimateOrder(customerId, d.picks.flatMap((pk) => pk.categories.map((c) => ({ part: null, pk, c }))), d.rush);

/** One order part (an article) as the kit pairing and re-pricing read it. */
export type PartPiece = {
  id: string; code: string; groupCode: string | null; customerId: string; at: string; kitWith: string | null;
  productId: string | null; product: string; style: string | null; fabric: string; group: string | null; groupId: string | null; sizes: Record<string, number>;
};

/** Order parts with their article: product and style from the item, else from the mockup article it was made from. */
export async function partPieces(where: { ids?: string[]; codes?: string[] }): Promise<PartPiece[]> {
  const { request, requestItem, category, articleGroup } = schema;
  const conds = [eq(request.type, "order")];
  if (where.ids) conds.push(inArray(request.id, where.ids.length ? where.ids : ["00000000-0000-0000-0000-000000000000"]));
  if (where.codes) conds.push(inArray(request.code, where.codes.length ? where.codes : ["-"]));
  const rows = await db().select({
    id: request.id, code: request.code, groupCode: request.groupCode, customerId: request.customerId, at: request.at, kitWith: request.kitWith,
    itemProduct: requestItem.categoryId, itemStyle: requestItem.neckStyle, source: requestItem.sourceItemId, product: requestItem.categoryName,
    fabric: requestItem.fabric, sizes: requestItem.sizes,
  }).from(request).innerJoin(requestItem, eq(requestItem.requestId, request.id)).where(and(...conds));
  const srcIds = rows.filter((r) => !r.itemProduct && r.source).map((r) => r.source!);
  const src = srcIds.length ? await db().select({ id: requestItem.id, productId: requestItem.categoryId, style: requestItem.neckStyle }).from(requestItem).where(inArray(requestItem.id, srcIds)) : [];
  const S = new Map(src.map((x) => [x.id, x]));
  const withProduct = rows.map((r) => {
    const m = !r.itemProduct && r.source ? S.get(r.source) : undefined;
    return { ...r, productId: r.itemProduct ?? m?.productId ?? null, style: r.itemProduct ? r.itemStyle : m?.style ?? r.itemStyle };
  });
  const pids = [...new Set(withProduct.map((r) => r.productId).filter((x): x is string => !!x))];
  const groups = pids.length ? await db().select({ id: category.id, groupId: category.groupId, group: articleGroup.name }).from(category)
    .leftJoin(articleGroup, eq(articleGroup.id, category.groupId)).where(inArray(category.id, pids)) : [];
  const G = new Map(groups.map((g) => [g.id, g]));
  return withProduct.map((r) => ({
    id: r.id, code: r.code, groupCode: r.groupCode, customerId: r.customerId, at: r.at, kitWith: r.kitWith,
    productId: r.productId, product: r.product, style: r.style, fabric: r.fabric ?? "", group: r.productId ? G.get(r.productId)?.group ?? null : null,
    groupId: r.productId ? G.get(r.productId)?.groupId ?? null : null, sizes: r.sizes,
  }));
}

/**
 * Prices the "Price on request" lines of a customer's not-invoiced orders from their price list now (owner 2026-12-10:
 * a price added later lets those orders be billed). Only the lines without a price change; priced lines stay as they
 * were when ordered. A rush order's percent charge grows with the newly priced pieces (a flat one counted every piece).
 * Returns the orders that got a price.
 */
export async function priceWaitingOrders(customerId: string): Promise<string[]> {
  const { orderEstimate, request } = schema;
  const waiting = await db().select().from(orderEstimate)
    .where(and(eq(orderEstimate.customerId, customerId), isNull(orderEstimate.invoiceId), gt(orderEstimate.unpriced, 0)));
  if (!waiting.length) return [];
  const [prices, rush] = await Promise.all([piecePrices(customerId), rushCharge(customerId)]);
  const parts = await partPieces({ codes: waiting.flatMap((e) => e.lines.map((l) => l.part).filter((x): x is string => !!x)) });
  const P = new Map(parts.map((p) => [p.code, p]));
  const rushed = new Set((await db().select({ code: sql<string>`coalesce(${request.groupCode}, ${request.code})` }).from(request)
    .where(and(eq(request.customerId, customerId), eq(request.rush, true)))).map((r) => r.code));
  const done: string[] = [];
  for (const e of waiting) {
    let changed = false;
    const added: Partial<Record<Currency, number>> = {};
    const lines = e.lines.map((l) => {
      const p = l.currency === null && l.part ? P.get(l.part) : undefined;
      if (!p) return l;
      const [fresh] = buildEstimate([{ part: l.part, label: l.label, productId: p.productId, style: p.style, fabric: l.fabric,
        sizes: Object.fromEntries(l.sizes.map((s) => [s.size, s.qty])) }], prices, null, false).lines;
      if (!fresh.currency || fresh.amount == null) return l;
      changed = true;
      added[fresh.currency] = (added[fresh.currency] ?? 0) + fresh.amount;
      return fresh;
    });
    if (!changed) continue;
    const totals = { ...e.totals };
    for (const c of CURRENCIES) if (added[c]) totals[c] = (totals[c] ?? 0) + added[c]!;
    const rushLines = [...e.rush];
    if (rush && rush.kind !== "flat" && rushed.has(e.orderCode)) {
      for (const c of CURRENCIES) {
        if (!added[c]) continue;
        const extra = c === "PKR" ? Math.round((added[c]! * rush.value) / 10_000 / 100) * 100 : Math.round((added[c]! * rush.value) / 10_000);
        rushLines.push({ label: `Rush charge · ${rush.value / 100}% of ${money(added[c]!, c)}`, currency: c, amount: extra });
        totals[c] = (totals[c] ?? 0) + extra;
      }
    }
    // staff-ring: none. Price summaries show only on Billing and the customer's Invoices (online only).
    await db().update(orderEstimate).set({ lines, rush: rushLines, totals, unpriced: lines.filter((l) => l.currency === null).length })
      .where(and(eq(orderEstimate.id, e.id), isNull(orderEstimate.invoiceId)));
    done.push(e.orderCode);
  }
  return done;
}
