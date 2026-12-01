import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import { fedex, fedexEnabled } from "./fedex";
import type { TrackDetail, TrackResult, Tracker } from "./types";

/**
 * Which courier names have live tracking (owner 2026-12-01: each courier connected separately, FedEx first).
 * The Couriers list keeps free names, so "FedEx", "Fedex" and "Fed Ex" all match. UPS and DHL come next here.
 */
const TRACKERS: { key: string; on: () => boolean; tracker: Tracker }[] = [
  { key: "fedex", on: fedexEnabled, tracker: fedex },
];
const keyOf = (courier: string) => courier.toLowerCase().replace(/[^a-z]/g, "");
/** The number as typed in the Shipment form, without spaces or dashes ("7712 3456 7890" = "771234567890"). */
const clean = (n: string) => n.replace(/[\s-]/g, "");

/**
 * Answers kept for a while, so reloading or opening the same tracking again doesn't ask the courier again (rate
 * limits; a status changes a few times a day). Per server instance; failures are not kept.
 */
const CACHE_MS = 10 * 60 * 1000;
const CACHE_MAX = 500;
const cache = new Map<string, { until: number; result: TrackResult | null }>();

/** Empties the cache (tests). */
export const clearTrackingCache = () => cache.clear();

/** The live status of one tracking number. Never throws: a courier that is down gives `result: null`, logged. */
export async function trackDetail(s: { courier: string; trackingNo: string }): Promise<TrackDetail> {
  const out: TrackDetail = { trackingNo: s.trackingNo, courier: s.courier, result: null };
  const key = keyOf(s.courier);
  const t = TRACKERS.find((x) => x.key === key && x.on())?.tracker;
  if (!t) return out;
  const no = clean(s.trackingNo);
  const id = `${key}:${no}`;
  const hit = cache.get(id);
  if (hit && hit.until > Date.now()) return { ...out, result: hit.result };
  try {
    const [x] = await t.track([no]);
    out.result = x ?? null;
    cache.delete(id);
    cache.set(id, { until: Date.now() + CACHE_MS, result: out.result });
    if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!); // oldest first
  } catch (e) {
    console.error("[tracking]", e);
  }
  return out;
}

const { shipment } = schema;

/**
 * The tracking of one shipment (owner 2026-12-01: customer page with Back, staff side panel). `customerId` = only that
 * customer's shipment (a customer); undefined = any (staff). null = not found / not theirs.
 */
export async function trackingPage(code: string, customerId?: string) {
  const [s] = await db().select({
    code: shipment.code, customerId: shipment.customerId, courier: shipment.courier, trackingNo: shipment.trackingNo, date: shipment.date,
    // Qualified: a bare "id" inside the subquery would be shipment_item.id.
    pieces: sql<number>`(select coalesce(sum(si.qty), 0)::int from shipment_item si where si.shipment_id = "shipment"."id")`,
  }).from(shipment).where(eq(shipment.code, code));
  if (!s || (customerId !== undefined && s.customerId !== customerId)) return null;
  return { info: { code: s.code, trackingNo: s.trackingNo, courier: s.courier, date: s.date, pieces: s.pieces }, detail: await trackDetail(s) };
}
