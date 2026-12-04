"use server";

import { refresh, updateTag } from "next/cache";
import { MASTER_TAG } from "@/lib/cache/master";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guards";
import { createShipment, dispatchesOf, saveShipmentPictures, shipmentPhotoPrefix } from "@/lib/requests/shipments";
import { cloudStorage } from "@/lib/storage";
import { safeSegment } from "@/lib/storage/keys";
import type { UploadTarget } from "@/lib/storage/provider";
import { createMasterOrder, MASTER_STEPS, type MasterStep } from "@/lib/requests/master-order";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import { safe } from "@/lib/safe-action";
import { trackingPage } from "@/lib/tracking";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

const NewShipment = z.object({
  customerId: z.uuid("Choose the client."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date."),
  courier: z.string().trim().min(1, "Choose the courier company.").max(60),
  trackingNo: z.string().trim().min(1, "Write the tracking number.").max(80),
  boxNo: z.number({ error: "Write the box #." }).int().min(1, "Box #: 1 or more.").max(9999),
  weight: z.number({ error: "Write the box weight." }).positive("Write the box weight.").max(100000),
  items: z.array(z.object({ requestId: z.uuid(), qty: z.number().int().min(1, "Qty must be 1 or more."), partial: z.boolean() }))
    .min(1, "Add at least one order.").max(200),
});

/** Shipment (or Admin) saves a shipment: the box is dispatched (owner 2026-11-17). */
export const saveShipment = safe(async function saveShipment(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "shipment" && s.activeRole !== "admin") return { ok: false, error: "Only Shipment can add shipments." };
  const p = NewShipment.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await createShipment(p.data, s.user.id);
  if (!res.ok) return res;
  refresh();
  return { ok: true, data: res.code };
});

/** Shipment adds a courier company from the form ("+ Create", owner 2026-11-17); Admin manages them under Couriers. */
export const addCourier = safe(async function addCourier(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "shipment" && s.activeRole !== "admin") return { ok: false, error: "Only Shipment can add couriers." };
  const p = z.object({ name: z.string().trim().min(1, "Write the courier name.").max(60), active: z.boolean(), sortOrder: z.number().int().min(0).max(9999) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const { courier } = schema;
  const [taken] = await db().select({ id: courier.id }).from(courier).where(sql`lower(${courier.name}) = lower(${p.data.name})`);
  if (taken) return { ok: false, error: "A courier with this name already exists." };
  await db().insert(courier).values(p.data);
  ringAllStaff(); // Shown on many pages: every staff account saves its offline copies again (rare, after the response).
  updateTag(MASTER_TAG); // the cached courier list (lib/cache/master.ts)
  refresh();
  return { ok: true, data: p.data.name };
});

/** Pictures up to 20 MB each (like every other upload). */
const PHOTO_MAX = 20 * 1024 * 1024;
const PhotoFile = z.object({
  provider: z.enum(["cloudinary", "r2", "dev-local"]), key: z.string().min(1).max(400), name: z.string().min(1).max(200),
  mime: z.string().max(120), size: z.number().int().positive().max(PHOTO_MAX, "Pictures must be 20 MB or smaller."),
});

/** Who may add a shipment's pictures (owner 2026-11-23): Shipment Pictures, and Admin (who also changes them later). */
async function photoUser() {
  const s = await requireStaff();
  return s.activeRole === "shipment_photos" || s.activeRole === "admin" ? s : null;
}

/** Signed direct-upload target for one shipment picture or box image. */
export const createShipmentPhotoUpload = safe(async function createShipmentPhotoUpload(input: unknown): Promise<{ ok: true; data: UploadTarget } | { ok: false; error: string }> {
  if (!(await photoUser())) return { ok: false, error: "Only Shipment Pictures can add shipment pictures." };
  const p = z.object({
    shipmentId: z.uuid(), fileName: z.string().min(1).max(200), mime: z.string().max(120),
    size: z.number().int().positive().max(PHOTO_MAX, "Pictures must be 20 MB or smaller."),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (!p.data.mime.startsWith("image/")) return { ok: false, error: "Pictures only." };
  const [sh] = await db().select({ code: schema.shipment.code }).from(schema.shipment).where(eq(schema.shipment.id, p.data.shipmentId));
  if (!sh) return { ok: false, error: "Shipment not found." };
  const key = `${shipmentPhotoPrefix(sh.code)}${Date.now()}-${safeSegment(p.data.fileName)}`;
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

/** Saves a shipment's pictures and box images: off the To photograph list (owner 2026-11-23). */
export const saveShipmentPhotos = safe(async function saveShipmentPhotos(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await photoUser();
  if (!s) return { ok: false, error: "Only Shipment Pictures can add shipment pictures." };
  const p = z.object({ id: z.uuid(), photos: z.array(PhotoFile).max(20), boxImages: z.array(PhotoFile).max(20) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await saveShipmentPictures(p.data.id, p.data.photos, p.data.boxImages, s.user.id, s.activeRole === "admin");
  if (!res.ok) return res;
  refresh();
  return { ok: true };
});

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date.");
const pick = (what: string) => z.string().trim().min(1, `Choose the ${what}.`).max(80);
const MasterOrder = z.object({
  customerId: z.uuid("Choose the client."),
  title: z.string().trim().min(1, "Write the order name.").max(120),
  rush: z.boolean(),
  neededBy: day.nullable(),
  compensation: z.enum(["none", "redo", "missing", "discounted"]),
  discountType: z.enum(["percentage", "flat"]).nullable(),
  discount: z.number().positive("Write the discount.").max(10000000).nullable(),
  notes: z.string().max(2000),
  categoryId: z.uuid("Choose the product."),
  itemName: z.string().trim().max(80),
  fabric: pick("fabric"),
  colorType: z.enum(["normal", "neon"]),
  sizes: z.record(z.string().trim().min(1, "Write the size.").max(30), z.number().int().min(1, "Qty must be 1 or more.").max(100000)),
  designerId: z.string().min(1).max(80).nullable(),
  machine: z.string().trim().max(80).nullable(),
  print: z.object({
    machineNos: z.array(z.number().int().min(1).max(50)).max(50), operator: pick("operator"), printSize: z.string().trim().max(20),
    sizeUnit: z.enum(["m", "sqft"]).nullable(), ink: pick("ink"), paperBrand: pick("paper brand"), paperSize: pick("paper size"), paperGsm: pick("paper GSM"),
  }).nullable(),
  transfer: z.object({ shrinked: z.boolean(), tpChecked: z.boolean(), temperature: pick("temperature"), speed: pick("speed"), machine: pick("transfer machine") }).nullable(),
  dates: z.object(Object.fromEntries(MASTER_STEPS.map((s) => [s, z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/)])) as Record<MasterStep, z.ZodString>),
}).refine((m) => m.compensation !== "discounted" || (m.discountType && m.discount !== null), { message: "Write the discount." })
  .refine((m) => !m.print || !!m.machine, { message: "Choose the print machine (Designing) for the printing details." });

/** Admin enters an order made before, with its steps to Packed (owner 2026-11-17); it lands at Packed. */
export const createMasterOrderAction = safe(async function createMasterOrderAction(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "admin") return { ok: false, error: "Only Admin can create an order here." };
  const p = MasterOrder.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await createMasterOrder(p.data, s.user.id);
  if (!res.ok) return res;
  refresh();
  return { ok: true, data: res.id };
});

/**
 * An order's details from a shipment (owner 2026-11-17: click Order ref): its articles, sizes and every shipment it
 * went in. Shipment and Admin only.
 */
export const shipmentOrder = safe(async function shipmentOrder(code: string): Promise<{ ok: true; data?: ShipmentOrderInfo } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "shipment" && s.activeRole !== "admin") return { ok: false, error: "Not allowed." };
  if (typeof code !== "string" || code.length > 40) return { ok: false, error: "Order not found." };
  const { request, requestItem, customer } = schema;
  const [r] = await db().select({ id: request.id, code: request.code, title: request.title, at: request.at, rush: request.rush, customer: customer.clubName, notes: request.notes })
    .from(request).innerJoin(customer, eq(customer.id, request.customerId)).where(and(eq(request.code, code), eq(request.type, "order")));
  if (!r) return { ok: false, error: "Order not found." };
  const items = await db().select({ product: requestItem.categoryName, itemName: requestItem.itemName, fabric: requestItem.fabric, colorType: requestItem.colorType, sizes: requestItem.sizes })
    .from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(requestItem.position);
  const total = items.reduce((a, i) => a + Object.values(i.sizes).reduce((x, y) => x + (Number(y) || 0), 0), 0);
  const { id: _id, ...rest } = r;
  void _id;
  return { ok: true, data: { ...rest, items, total, shipments: await dispatchesOf([code]) } };
});
export type ShipmentOrderInfo = {
  code: string; title: string; at: string; rush: boolean; customer: string; notes: string; total: number;
  items: { product: string; itemName: string; fabric: string | null; colorType: string; sizes: Record<string, number> }[];
  shipments: Awaited<ReturnType<typeof dispatchesOf>>;
};

/**
 * A shipment's live tracking in its side panel (owner 2026-12-01: same as the customer sees, plus every detail FedEx
 * sends). Shipment and Admin only.
 */
export const shipmentTracking = safe(async function shipmentTracking(code: string): Promise<{ ok: true; data: NonNullable<Awaited<ReturnType<typeof trackingPage>>> } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "shipment" && s.activeRole !== "admin") return { ok: false, error: "Not allowed." };
  if (typeof code !== "string" || code.length > 40) return { ok: false, error: "Shipment not found." };
  const t = await trackingPage(code);
  return t ? { ok: true, data: t } : { ok: false, error: "Shipment not found." };
});
