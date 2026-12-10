import { and, asc, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { cacheMaster } from "@/lib/cache/master";
import { after } from "next/server";
import { db, schema, withTx } from "@/lib/db/client";
import { customerSignalId, signal } from "@/lib/realtime/signal";
import { docUrl } from "@/lib/admin/queries";
import { withKinds } from "@/lib/domain/history-kind";
import { padCodeNumber } from "@/lib/domain/request";
import { storageFor } from "@/lib/storage";
import type { ProviderName } from "@/lib/storage/provider";
import type { ShipmentFile } from "@/lib/db/schema/shipment";
import { ringAdmin } from "./ring";
import { ringStaff } from "@/lib/realtime/staff-ring";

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
  return `SH-${padCodeNumber(r.rows[0].n)}`;
}

export async function activeCouriers() {
  "use cache: remote";
  cacheMaster();
  return (await db().select({ name: courier.name }).from(courier)
    .where(eq(courier.active, true)).orderBy(asc(courier.sortOrder), asc(courier.name))).map((c) => c.name);
}

/**
 * Which shipments a list shows (owner 2026-11-23): every one, the ones still without pictures (Shipment Pictures' To
 * photograph, oldest first), or the ones with pictures (its Saved pictures, last saved first).
 */
export type ShipmentListOf = "all" | "to_photograph" | "photographed";

/** Every shipment, newest first, with its orders and picture links. */
export async function listShipments(of: ShipmentListOf = "all") {
  const where = of === "to_photograph" ? isNull(shipment.photosAt) : of === "photographed" ? isNotNull(shipment.photosAt) : undefined;
  const order = of === "to_photograph" ? [asc(shipment.createdAt)] : of === "photographed" ? [desc(shipment.photosAt)] : [desc(shipment.createdAt)];
  const rows = await db().select({
    id: shipment.id, code: shipment.code, date: shipment.date, courier: shipment.courier, trackingNo: shipment.trackingNo,
    boxNo: shipment.boxNo, weight: shipment.weight, customerName: customer.clubName, createdAt: shipment.createdAt,
    photos: shipment.photos, boxImages: shipment.boxImages, photosAt: shipment.photosAt,
  }).from(shipment).innerJoin(customer, eq(customer.id, shipment.customerId)).where(where).orderBy(...order);
  const items = rows.length ? await db().select({ shipmentId: shipmentItem.shipmentId, code: request.code, title: request.title, qty: shipmentItem.qty, partial: shipmentItem.partial })
    .from(shipmentItem).innerJoin(request, eq(request.id, shipmentItem.requestId))
    .where(inArray(shipmentItem.shipmentId, rows.map((r) => r.id))).orderBy(asc(request.code)) : [];
  const withUrls = (fs: ShipmentFile[] | null) => Promise.all((fs ?? []).map(async (f) => ({ ...f, url: await docUrl({ provider: f.provider, fileKey: f.key }) })));
  return Promise.all(rows.map(async ({ photos, boxImages, ...r }) => {
    const its = items.filter((i) => i.shipmentId === r.id);
    // The pictures with their links (added by Shipment Pictures, owner 2026-11-23); empty until then.
    return { ...r, items: its, qty: its.reduce((a, i) => a + i.qty, 0), photos: await withUrls(photos), boxImages: await withUrls(boxImages) };
  }));
}

/** Shipments still waiting for their pictures (the To photograph count). */
export async function countToPhotograph() {
  const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(shipment).where(isNull(shipment.photosAt));
  return n;
}

/** Where a shipment's pictures are stored: shipments/<code>/<time>-<file>. */
export const shipmentPhotoPrefix = (code: string) => `shipments/${code}/`;

/**
 * Saves a shipment's pictures (owner 2026-11-23): Shipment Pictures once (then only Admin changes them), Admin any time.
 * Both kinds are needed. Pictures taken off are deleted from storage.
 */
export async function saveShipmentPictures(id: string, photos: ShipmentFile[], boxImages: ShipmentFile[], actorId: string, admin: boolean)
  : Promise<{ ok: true } | { ok: false; error: string }> {
  ringStaff(id); // The shipment's orders: their offline copies are saved again (after the response).
  if (!photos.length) return { ok: false, error: "Add the shipment picture." };
  if (!boxImages.length) return { ok: false, error: "Add the box image." };
  const [sh] = await db().select({ code: shipment.code, photos: shipment.photos, boxImages: shipment.boxImages, photosAt: shipment.photosAt })
    .from(shipment).where(eq(shipment.id, id));
  if (!sh) return { ok: false, error: "Shipment not found." };
  if (sh.photosAt && !admin) return { ok: false, error: "The pictures are already saved. Only Admin can change them." };
  const prefix = shipmentPhotoPrefix(sh.code);
  if ([...photos, ...boxImages].some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A picture does not belong to this shipment. Upload it again." };
  const res = await db().update(shipment).set({ photos, boxImages, ...(sh.photosAt ? {} : { photosAt: new Date(), photosBy: actorId }) })
    .where(admin ? eq(shipment.id, id) : and(eq(shipment.id, id), isNull(shipment.photosAt))).returning({ id: shipment.id });
  if (!res.length) return { ok: false, error: "The pictures were just saved by someone else. Refresh to see them." };
  const kept = new Set([...photos, ...boxImages].map((f) => f.key));
  const gone = [...(sh.photos ?? []), ...(sh.boxImages ?? [])].filter((f) => !kept.has(f.key));
  after(() => Promise.all(gone.map((f) => storageFor(f.provider as ProviderName).delete(f.key).catch(() => {}))));
  return { ok: true };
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
  ringStaff(s.items.map((i) => i.requestId)); // Offline copies of the accounts this order shows to are saved again (after the response).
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
    const code = `SH-${padCodeNumber(n)}`;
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
  if (res.ok) { after(() => signal(customerSignalId(s.customerId))); ringAdmin(); }
  return res;
}
