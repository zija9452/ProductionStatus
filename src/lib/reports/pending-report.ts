import { and, asc, eq, inArray, notInArray } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import { shippedSql, totalSql } from "@/lib/requests/shipments";
import { orderTypeLabel } from "@/lib/domain/order-type-label";
import { buildPendingList, NOT_PENDING, type OpenEntry, type PendingPart, type WholeConfirmation } from "@/lib/domain/pending-report";
import type { Holder } from "@/lib/domain/request";
import { categoriesSql, itemFieldSql } from "./order-sql";

const { request, customer, shortfall, confirmation, user } = schema;

const pendingWhere = (customerIds: string[] | null) => and(
  eq(request.type, "order"), notInArray(request.at, NOT_PENDING),
  customerIds ? inArray(request.customerId, customerIds) : undefined,
);

/** The Generate dialog's customer list: those with a pending order, by name. */
export async function pendingCustomers() {
  return db().selectDistinct({ id: customer.id, name: customer.clubName }).from(request)
    .innerJoin(customer, eq(customer.id, request.customerId)).where(pendingWhere(null)).orderBy(asc(customer.clubName));
}

/** Pending order list (owner 2026-11-21) for all customers (`null`) or the picked ones, as it is right now. */
export async function pendingReport(customerIds: string[] | null) {
  const rows = await db().select({
    id: request.id, code: request.code, customerId: request.customerId, customerName: customer.clubName,
    orderDate: request.submittedAt, rush: request.rush, deadline: request.neededBy,
    kind: request.kind, compensation: request.compensation, discountType: request.discountType, discount: request.discount,
    name: request.title, categories: categoriesSql, products: itemFieldSql.product, style: itemFieldSql.style, fabric: itemFieldSql.fabric,
    at: request.at, designer: user.name, total: totalSql, shipped: shippedSql,
  }).from(request).innerJoin(customer, eq(customer.id, request.customerId)).leftJoin(user, eq(user.id, request.designerId))
    .where(pendingWhere(customerIds));
  const ids = rows.map((r) => r.id);
  const [entries, confs] = ids.length ? await Promise.all([
    db().select({ requestId: shortfall.requestId, code: shortfall.code, kind: shortfall.kind, qty: shortfall.qty, at: shortfall.at, confirmHolder: confirmation.holder })
      .from(shortfall).leftJoin(confirmation, and(eq(confirmation.shortfallId, shortfall.id), eq(confirmation.status, "open")))
      .where(and(inArray(shortfall.requestId, ids), eq(shortfall.status, "open"))),
    db().select({ requestId: confirmation.requestId, holder: confirmation.holder }).from(confirmation)
      .where(and(inArray(confirmation.requestId, ids), eq(confirmation.status, "open"), eq(confirmation.scope, "whole"))),
  ]) : [[], []];
  const parts: PendingPart[] = rows.map(({ kind, compensation, discountType, discount, orderDate, ...r }) => ({
    ...r, orderDate: orderDate.toISOString(), at: r.at as Holder, type: orderTypeLabel({ kind, compensation, discountType, discount }),
  }));
  return { ...buildPendingList(parts, entries as OpenEntry[], confs as WholeConfirmation[]), generatedAt: new Date().toISOString() };
}
export type PendingReportData = Awaited<ReturnType<typeof pendingReport>>;
