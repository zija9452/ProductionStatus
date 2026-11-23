import { and, asc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import { totalSql } from "@/lib/requests/shipments";
import { checkRange } from "@/lib/domain/report-range";
import { orderTypeLabel } from "@/lib/domain/order-type-label";
import { categoriesSql, itemFieldSql } from "./order-sql";

const { shipment, shipmentItem, request, customer } = schema;

/**
 * Shipment report (owner 2026-11-21): the boxes one customer was sent in a From–To range (the shipment's own date),
 * all of them or the ones picked, each with the order parts in it. One article per order part, so Products /
 * Categories / Style are its article's.
 */
export type ShipmentReportQuery = { from: string; to: string; customerId: string; boxIds: string[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Boxes one report may hold. */
const MAX_BOXES = 500;

/** The download's query string → the report's query, or what is wrong with it. */
export function parseShipmentQuery(sp: Record<string, string | undefined>): { ok: true; q: ShipmentReportQuery } | { ok: false; error: string } {
  const range = checkRange(sp.from, sp.to);
  if (!range.ok) return range;
  if (!sp.customer || !UUID.test(sp.customer)) return { ok: false, error: "Choose the customer." };
  const boxIds = [...new Set((sp.boxes ?? "").split(",").filter((b) => UUID.test(b)))];
  if (!boxIds.length) return { ok: false, error: "Choose at least one box." };
  if (boxIds.length > MAX_BOXES) return { ok: false, error: `Up to ${MAX_BOXES} boxes in one report.` };
  return { ok: true, q: { from: range.from, to: range.to, customerId: sp.customer, boxIds } };
}

const inRange = (from: string, to: string) => and(gte(shipment.date, from), lte(shipment.date, to));

/** Step 3 of Generate: the customers who were sent a box in the range, by name. */
export async function reportCustomers(from: string, to: string) {
  return db().selectDistinct({ id: customer.id, name: customer.clubName }).from(shipment)
    .innerJoin(customer, eq(customer.id, shipment.customerId)).where(inRange(from, to)).orderBy(asc(customer.clubName));
}

/** Step 4: that customer's boxes in the range, oldest first ("SH-10001 · Box # 4", owner 2026-11-21). */
export async function reportBoxList(from: string, to: string, customerId: string) {
  return db().select({ id: shipment.id, code: shipment.code, boxNo: shipment.boxNo, date: shipment.date, courier: shipment.courier })
    .from(shipment).where(and(inRange(from, to), eq(shipment.customerId, customerId)))
    .orderBy(asc(shipment.date), asc(shipment.boxNo), asc(shipment.createdAt));
}
export type ReportBoxOption = Awaited<ReturnType<typeof reportBoxList>>[number];

/** Pieces of this part shipped up to and with this box: all of them = Shipped, else Partially shipped. */
const shippedToHere = sql<number>`(select coalesce(sum(si2.qty), 0)::int from shipment_item si2 join shipment s2 on s2.id = si2.shipment_id
  where si2.request_id = "request"."id" and (s2.created_at, s2.id) <= (${shipment.createdAt}, ${shipment.id}))`;

async function linesOf(ids: string[]) {
  if (!ids.length) return [];
  const rows = await db().select({
    shipmentId: shipmentItem.shipmentId, code: request.code, orderDate: request.submittedAt, rush: request.rush,
    kind: request.kind, compensation: request.compensation, discountType: request.discountType, discount: request.discount,
    name: request.title, qty: shipmentItem.qty, total: totalSql, toHere: shippedToHere,
    categories: categoriesSql, products: itemFieldSql.product, style: itemFieldSql.style, fabric: itemFieldSql.fabric,
  }).from(shipmentItem)
    .innerJoin(request, eq(request.id, shipmentItem.requestId))
    .innerJoin(shipment, eq(shipment.id, shipmentItem.shipmentId))
    .where(inArray(shipmentItem.shipmentId, ids)).orderBy(asc(request.code));
  return rows.map(({ kind, compensation, discountType, discount, total, toHere, orderDate, ...r }) => ({
    ...r, orderDate: orderDate.toISOString(), type: orderTypeLabel({ kind, compensation, discountType, discount }),
    status: toHere >= total ? "Shipped" as const : "Partially shipped" as const,
  }));
}
export type ReportLine = Awaited<ReturnType<typeof linesOf>>[number];

/**
 * The report: the picked boxes of the customer in the range (a box outside them is left out), oldest first, each
 * with its lines and qty, and the totals.
 */
export async function shipmentReport(q: ShipmentReportQuery) {
  const rows = await db().select({
    id: shipment.id, code: shipment.code, date: shipment.date, customerName: customer.clubName, boxNo: shipment.boxNo,
    courier: shipment.courier, trackingNo: shipment.trackingNo, weight: shipment.weight,
  }).from(shipment).innerJoin(customer, eq(customer.id, shipment.customerId))
    .where(and(inRange(q.from, q.to), eq(shipment.customerId, q.customerId), inArray(shipment.id, q.boxIds)))
    .orderBy(asc(shipment.date), asc(shipment.boxNo), asc(shipment.createdAt));
  const lines = await linesOf(rows.map((b) => b.id));
  const boxes = rows.map((b) => {
    const ls = lines.filter((l) => l.shipmentId === b.id);
    return { ...b, weight: Number(b.weight), qty: ls.reduce((a, l) => a + l.qty, 0), lines: ls };
  });
  const summary = {
    boxes: boxes.length, pieces: boxes.reduce((a, b) => a + b.qty, 0),
    orders: new Set(lines.map((l) => l.code)).size, weight: boxes.reduce((a, b) => a + b.weight, 0),
  };
  return { customerName: rows[0]?.customerName ?? "", boxes, summary };
}
export type ShipmentReportData = Awaited<ReturnType<typeof shipmentReport>>;
export type ReportBox = ShipmentReportData["boxes"][number];
