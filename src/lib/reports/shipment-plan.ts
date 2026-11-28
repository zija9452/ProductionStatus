import { and, eq, inArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, schema } from "@/lib/db/client";
import { fabricLabel } from "@/lib/domain/products";
import { todayPk } from "@/lib/domain/report-range";
import { approvedBy, pendingKg, planSection, type PlanCustomer, type PlanOrder, type WeightLine } from "@/lib/domain/shipment-plan";
import { pendingReport } from "./pending-report";

const { request, requestItem, requestHistory, confirmation, style, garmentWeight, fabric } = schema;
const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

/**
 * Shipment plan (owner 2026-11-28): every pending order (as on the Pending order list) with its section, how it was
 * approved, and its pending weight from Ready Garment Weight (its style × fabric × size). Customers as on that list.
 */
export async function shipmentPlan(): Promise<{ customers: PlanCustomer[]; today: string; generatedAt: string }> {
  const pending = await pendingReport(null);
  const today = todayPk();
  const ids = pending.customers.flatMap((c) => c.orders.map((o) => o.id));
  if (!ids.length) return { customers: [], today, generatedAt: pending.generatedAt };

  const src = alias(requestItem, "src");
  const [parts, tps, confs, items] = await Promise.all([
    db().select({ id: request.id, testPrint: request.testPrint }).from(request).where(inArray(request.id, ids)),
    db().select({ id: requestHistory.requestId, at: sql<Date>`max(${requestHistory.at})` }).from(requestHistory)
      .where(and(inArray(requestHistory.requestId, ids), eq(requestHistory.kind, "tp_approved"))).groupBy(requestHistory.requestId),
    db().select({ id: confirmation.requestId, at: sql<Date | null>`max(coalesce(${confirmation.answeredAt}, ${confirmation.closedAt}))` }).from(confirmation)
      .where(and(inArray(confirmation.requestId, ids), eq(confirmation.status, "confirmed"))).groupBy(confirmation.requestId),
    db().select({
      requestId: requestItem.requestId, sizes: requestItem.sizes, fabric: sql<string | null>`coalesce(nullif(${requestItem.fabric}, ''), ${src.fabric})`,
      categoryId: sql<string | null>`coalesce(${requestItem.categoryId}, ${src.categoryId})`,
      styleName: sql<string | null>`coalesce(nullif(${requestItem.neckStyle}, ''), ${src.neckStyle})`,
    }).from(requestItem).leftJoin(src, eq(src.id, requestItem.sourceItemId)).where(inArray(requestItem.requestId, ids)),
  ]);
  const tpOf = new Map(parts.map((p) => [p.id, p.testPrint]));
  const day = (d: Date | string | null) => (d ? todayPk(new Date(d)) : null);
  const tpOn = new Map(tps.map((x) => [x.id, day(x.at)]));
  const confOn = new Map(confs.map((x) => [x.id, day(x.at)]));

  // Each line's style (by product + name) and its weights in the order's fabric (by "Name 160 GSM", else the name).
  const cats = [...new Set(items.map((i) => i.categoryId).filter((x): x is string => !!x))];
  const styles = cats.length ? await db().select({ id: style.id, articleId: style.articleId, name: style.name }).from(style).where(inArray(style.articleId, cats)) : [];
  const weights = styles.length ? await db().select({ styleId: garmentWeight.styleId, size: garmentWeight.size, kg: garmentWeight.kg, name: fabric.name, gsm: fabric.gsm })
    .from(garmentWeight).innerJoin(fabric, eq(fabric.id, garmentWeight.fabricId)).where(inArray(garmentWeight.styleId, styles.map((s) => s.id))) : [];
  const kgOf = (categoryId: string | null, styleName: string | null, fabricText: string | null): WeightLine["kg"] => {
    const s = styles.find((x) => x.articleId === categoryId && norm(x.name) === norm(styleName));
    if (!s || !fabricText) return null;
    const own = weights.filter((w) => w.styleId === s.id);
    const byLabel = own.filter((w) => norm(fabricLabel(w)) === norm(fabricText));
    const hits = byLabel.length ? byLabel : own.filter((w) => norm(w.name) === norm(fabricText));
    if (!hits.length) return null;
    return Object.fromEntries(hits.map((w) => [w.size, Number(w.kg)]));
  };
  const linesOf = new Map<string, WeightLine[]>();
  for (const i of items) {
    const l = linesOf.get(i.requestId) ?? [];
    l.push({ sizes: i.sizes ?? {}, kg: kgOf(i.categoryId, i.styleName, i.fabric) });
    linesOf.set(i.requestId, l);
  }

  const customers: PlanCustomer[] = pending.customers.map((c) => ({
    customerId: c.customerId, name: c.name,
    orders: c.orders.map((o): PlanOrder => {
      const tp = tpOf.get(o.id) ?? "none";
      const onConfirmation = o.dept.startsWith("Conf.") || o.children.some((x) => x.type === "Confirmation");
      const approved = approvedBy({
        testPrint: tp === "none" ? "none" : tp === "approved" ? "approved" : "waiting",
        tpOn: tpOn.get(o.id) ?? null, confirmedOn: confOn.get(o.id) ?? null, openConfirmation: onConfirmation,
      }, todayPk(new Date(o.orderDate)));
      return { ...o, section: planSection(o, approved, today), approved, onConfirmation, ...pendingKg(linesOf.get(o.id) ?? [], o.qty, o.total) };
    }),
  }));
  return { customers, today, generatedAt: pending.generatedAt };
}
export type ShipmentPlanData = Awaited<ReturnType<typeof shipmentPlan>>;
