import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { after } from "next/server";
import { db, schema, withTx } from "@/lib/db/client";
import { customerSignalId, signal } from "@/lib/realtime/signal";
import { docUrl } from "@/lib/admin/queries";
import { withKinds } from "@/lib/domain/history-kind";

const { request, requestHistory, customer, courier, shipment, shipmentItem } = schema;

/** Orders Shipment can send (owner 2026-11-17): what reached Packed, and the old Shipment stage. */
export const SHIPPABLE_AT = ["packing", "shipment"] as const;

/** An order part's pieces: the sizes of its articles added up. */
export const totalSql = sql<number>`(select coalesce(sum(case when e.value ~ '^[0-9]+$' then e.value::int else 0 end), 0)::int
  from request_item i cross join lateral jsonb_each_text(i.sizes) e where i.request_id = "request"."id")`;
/** Pieces already in a shipment. */
export const shippedSql = sql<number>`(select coalesce(sum(si.qty), 0)::int from shipment_item si where si.request_id = "request"."id")`;
/** Pieces in an open shortfall. A child takes its pieces out of its parent (reportShortfall), so each open one counts. */
const shortfallSql = sql<number>`(select coalesce(sum(s.qty), 0)::int from shortfall s where s.request_id = "request"."id" and s.status = 'open')`;

export type ShippablePart = { id: string; code: string; title: string; total: number; shipped: number; shortfall: number; ready: number };

/** Ready pieces: not shipped yet and not in an open shortfall (owner 2026-11-17: shortfall pieces go later). */
const readyOf = (x: { total: number; shipped: number; shortfall: number }) => Math.max(0, x.total - x.shipped - x.shortfall);

/**
 * Ready pieces of one order part, its row locked (inside a transaction) so a shipment or shortfall made at the same
 * time waits: a shortfall at Packing (owner 2026-11-18) may take only these.
 */
export async function readyPiecesLocked(tx: Parameters<Parameters<typeof withTx>[0]>[0], requestId: string) {
  await tx.select({ id: request.id }).from(request).where(eq(request.id, requestId)).for("update");
  const [p] = await tx.select({ total: totalSql, shipped: shippedSql, shortfall: shortfallSql }).from(request).where(eq(request.id, requestId));
  return p ? readyOf(p) : 0;
}

/** Ready pieces of one order part now (the Packing shortfall form shows it). */
export async function readyPieces(requestId: string) {
  const [p] = await db().select({ total: totalSql, shipped: shippedSql, shortfall: shortfallSql }).from(request).where(eq(request.id, requestId));
  return p ? readyOf(p) : 0;
}

/** Customers with orders to ship, each with those order parts and their ready pieces. */
export async function shippableByCustomer() {
  const rows = await db().select({
    id: request.id, code: request.code, title: request.title, customerId: request.customerId, customerName: customer.clubName,
    total: totalSql, shipped: shippedSql, shortfall: shortfallSql,
  }).from(request).innerJoin(customer, eq(customer.id, request.customerId))
    .where(and(eq(request.type, "order"), inArray(request.at, [...SHIPPABLE_AT])))
    .orderBy(asc(customer.clubName), asc(request.code));
  const out = new Map<string, { id: string; name: string; parts: ShippablePart[] }>();
  for (const r of rows) {
    const ready = readyOf(r);
    if (!ready) continue;
    const c = out.get(r.customerId) ?? { id: r.customerId, name: r.customerName, parts: [] };
    c.parts.push({ id: r.id, code: r.code, title: r.title, total: r.total, shipped: r.shipped, shortfall: r.shortfall, ready });
    out.set(r.customerId, c);
  }
  return [...out.values()];
}
export type ShippableCustomer = Awaited<ReturnType<typeof shippableByCustomer>>[number];

/**
 * The number the next shipment will get, shown on the form (owner 2026-11-17). Not reserved: if someone saves one first,
 * the save takes the next free number from the sequence (it never repeats).
 */
export async function nextShipmentCode() {
  const r = await db().execute<{ n: string }>(sql`select (case when is_called then last_value + 1 else last_value end)::text as n from shipment_code_seq`);
  return `SH-${r.rows[0].n}`;
}

export const activeCouriers = async () => (await db().select({ name: courier.name }).from(courier)
  .where(eq(courier.active, true)).orderBy(asc(courier.sortOrder), asc(courier.name))).map((c) => c.name);

/** Every shipment, newest first, with its orders. */
export async function listShipments() {
  const rows = await db().select({
    id: shipment.id, code: shipment.code, date: shipment.date, courier: shipment.courier, trackingNo: shipment.trackingNo,
    boxNo: shipment.boxNo, weight: shipment.weight, customerName: customer.clubName, createdAt: shipment.createdAt,
    photo: shipment.photo, boxImage: shipment.boxImage,
  }).from(shipment).innerJoin(customer, eq(customer.id, shipment.customerId)).orderBy(desc(shipment.createdAt));
  const items = rows.length ? await db().select({ shipmentId: shipmentItem.shipmentId, code: request.code, title: request.title, qty: shipmentItem.qty, partial: shipmentItem.partial })
    .from(shipmentItem).innerJoin(request, eq(request.id, shipmentItem.requestId))
    .where(inArray(shipmentItem.shipmentId, rows.map((r) => r.id))).orderBy(asc(request.code)) : [];
  const url = (f: { provider: string; key: string } | null) => (f ? docUrl({ provider: f.provider, fileKey: f.key }) : null);
  return Promise.all(rows.map(async ({ photo, boxImage, ...r }) => {
    const its = items.filter((i) => i.shipmentId === r.id);
    // Links to the pictures (added later by another user, owner 2026-11-17); null until then.
    return { ...r, items: its, qty: its.reduce((a, i) => a + i.qty, 0), photoUrl: await url(photo), boxImageUrl: await url(boxImage) };
  }));
}
export type ShipmentRow = Awaited<ReturnType<typeof listShipments>>[number];

/** The shipments an order part went in, oldest first (the customer sees each with its tracking number). */
export async function dispatchesOf(orderCodes: string[]) {
  if (!orderCodes.length) return [];
  return db().select({
    orderCode: request.code, code: shipment.code, date: shipment.date, courier: shipment.courier, trackingNo: shipment.trackingNo, qty: shipmentItem.qty,
  }).from(shipmentItem).innerJoin(shipment, eq(shipment.id, shipmentItem.shipmentId)).innerJoin(request, eq(request.id, shipmentItem.requestId))
    .where(inArray(request.code, orderCodes)).orderBy(asc(shipment.createdAt));
}
export type Dispatch = Awaited<ReturnType<typeof dispatchesOf>>[number];

export type NewShipment = {
  customerId: string; date: string; courier: string; trackingNo: string; boxNo: number; weight: number;
  items: { requestId: string; qty: number; partial: boolean }[];
};

/**
 * Saves a shipment = dispatched (owner 2026-11-17). The order parts are locked and their ready pieces counted again, so
 * two people cannot send the same pieces. An order part whose every piece is shipped is dispatched (done); the rest
 * stays at Packed with what is left (shortfall pieces, or a partial).
 */
export async function createShipment(s: NewShipment, actorId: string): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  // The same order twice in one shipment is one line (owner 2026-11-17).
  const merged = new Map<string, { qty: number; partial: boolean }>();
  for (const i of s.items) {
    const m = merged.get(i.requestId);
    merged.set(i.requestId, { qty: (m?.qty ?? 0) + i.qty, partial: (m?.partial ?? false) || i.partial });
  }
  if (!merged.size) return { ok: false, error: "Add at least one order." };
  const ids = [...merged.keys()];
  const res = await withTx(async (tx) => {
    const locked = await tx.select({ id: request.id }).from(request).where(inArray(request.id, ids)).for("update");
    if (locked.length !== ids.length) return { ok: false, error: "An order was not found. Refresh and try again." } as const;
    const parts = await tx.select({
      id: request.id, code: request.code, rev: request.rev, at: request.at, type: request.type, customerId: request.customerId,
      total: totalSql, shipped: shippedSql, shortfall: shortfallSql,
    }).from(request).where(inArray(request.id, ids));
    for (const p of parts) {
      const want = merged.get(p.id)!;
      if (p.type !== "order" || p.customerId !== s.customerId) return { ok: false, error: `${p.code} is not this customer's order.` } as const;
      if (!(SHIPPABLE_AT as readonly string[]).includes(p.at)) return { ok: false, error: `${p.code} is not packed.` } as const;
      const ready = readyOf(p);
      if (want.qty > ready) {
        return { ok: false, error: ready ? `${p.code} has only ${ready} pieces ready. Enter ${ready} or less.` : `${p.code} has no pieces ready now.` } as const;
      }
    }
    const [{ n }] = await tx.execute<{ n: string }>(sql`select nextval('shipment_code_seq')::text as n`).then((r) => r.rows);
    const code = `SH-${n}`;
    const [sh] = await tx.insert(shipment).values({
      code, customerId: s.customerId, date: s.date, courier: s.courier, trackingNo: s.trackingNo, boxNo: s.boxNo,
      weight: s.weight.toFixed(2), createdBy: actorId,
    }).returning({ id: shipment.id });
    await tx.insert(shipmentItem).values(ids.map((id) => ({ shipmentId: sh.id, requestId: id, qty: merged.get(id)!.qty, partial: merged.get(id)!.partial })));
    const done = parts.filter((p) => p.shipped + merged.get(p.id)!.qty >= p.total).map((p) => p.id);
    if (done.length) await tx.update(request).set({ at: "done", packedAt: null }).where(inArray(request.id, done));
    await tx.insert(requestHistory).values(withKinds(parts.map((p) => {
      const qty = merged.get(p.id)!.qty;
      const all = done.includes(p.id);
      return {
        requestId: p.id, fromLabel: "Shipment", toLabel: "Dispatched", kind: all ? "dispatched" as const : "partially_dispatched" as const, data: { qty },
        action: all ? "Dispatched" : "Partially dispatched",
        note: `${qty} of ${p.total} pieces · ${s.courier} · Tracking ${s.trackingNo} · ${code}`, rev: p.rev, actorId,
      };
    })));
    return { ok: true, code } as const;
  });
  if (res.ok) after(() => signal(customerSignalId(s.customerId)));
  return res;
}
