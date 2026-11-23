"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guards";
import { createShipment, dispatchesOf } from "@/lib/requests/shipments";
import { createMasterOrder, MASTER_STEPS, type MasterStep } from "@/lib/requests/master-order";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";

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
export async function saveShipment(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "shipment" && s.activeRole !== "admin") return { ok: false, error: "Only Shipment can add shipments." };
  const p = NewShipment.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await createShipment(p.data, s.user.id);
  if (!res.ok) return res;
  refresh();
  return { ok: true, data: res.code };
}

/** Shipment adds a courier company from the form ("+ Create", owner 2026-11-17); Admin manages them under Couriers. */
export async function addCourier(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "shipment" && s.activeRole !== "admin") return { ok: false, error: "Only Shipment can add couriers." };
  const p = z.object({ name: z.string().trim().min(1, "Write the courier name.").max(60), active: z.boolean(), sortOrder: z.number().int().min(0).max(9999) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const { courier } = schema;
  const [taken] = await db().select({ id: courier.id }).from(courier).where(sql`lower(${courier.name}) = lower(${p.data.name})`);
  if (taken) return { ok: false, error: "A courier with this name already exists." };
  await db().insert(courier).values(p.data);
  refresh();
  return { ok: true, data: p.data.name };
}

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
export async function createMasterOrderAction(input: unknown): Promise<{ ok: true; data?: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (s.activeRole !== "admin") return { ok: false, error: "Only Admin can create an order here." };
  const p = MasterOrder.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await createMasterOrder(p.data, s.user.id);
  if (!res.ok) return res;
  refresh();
  return { ok: true, data: res.id };
}

/**
 * An order's details from a shipment (owner 2026-11-17: click Order ref): its articles, sizes and every shipment it
 * went in. Shipment and Admin only.
 */
export async function shipmentOrder(code: string): Promise<{ ok: true; data?: ShipmentOrderInfo } | { ok: false; error: string }> {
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
}
export type ShipmentOrderInfo = {
  code: string; title: string; at: string; rush: boolean; customer: string; notes: string; total: number;
  items: { product: string; itemName: string; fabric: string | null; colorType: string; sizes: Record<string, number> }[];
  shipments: Awaited<ReturnType<typeof dispatchesOf>>;
};
