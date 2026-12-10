import { check, index, integer, jsonb, numeric, pgSequence, pgTable, text, timestamp, unique, uuid, boolean, date } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "./auth.ts";
import { customer } from "./customer.ts";
import { request } from "./request.ts";

/** Courier companies (owner 2026-11-17): Admin adds them; a shipment keeps the name as text. */
export const courier = pgTable("courier", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type ShipmentFile = { provider: string; key: string; name: string; mime: string; size: number };

/** Shipment IDs count from 1 with at least 5 digits, like MR/OR (owner 2026-12-09): SH-00001 … SH-99999, then SH-100000. */
export const shipmentCodeSeq = pgSequence("shipment_code_seq", { startWith: 1, minValue: 1 });

/**
 * One box sent to one customer (owner 2026-11-17): its own tracking number. Saved = dispatched (the courier is booked
 * before it is made). Shipment Pictures adds its pictures afterwards (owner 2026-11-23).
 */
export const shipment = pgTable("shipment", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  customerId: uuid("customer_id").notNull().references(() => customer.id),
  date: date("date").notNull(),
  courier: text("courier").notNull(),
  trackingNo: text("tracking_no").notNull(),
  /** The box's number (Box 1, Box 2 of a customer's boxes), not a count. */
  boxNo: integer("box_no").notNull(),
  /** Box weight in kg. */
  weight: numeric("weight", { precision: 10, scale: 2 }).notNull(),
  /**
   * Shipment pictures and box images (owner 2026-11-17): added later by Shipment Pictures; shown when a shipment is
   * opened. One or more of each (owner 2026-11-23), so lists (the columns keep their first names).
   */
  photos: jsonb("photo").$type<ShipmentFile[]>(),
  boxImages: jsonb("box_image").$type<ShipmentFile[]>(),
  /** When the pictures were saved and by whom (owner 2026-11-23): set = off the To photograph list. */
  photosAt: timestamp("photos_at", { withTimezone: true }),
  photosBy: text("photos_by").references(() => user.id, { onDelete: "set null" }),
  createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("shipment_customer_idx").on(t.customerId)]);

/** Pieces of one order part in a shipment; the same part added twice in one shipment is one row (qty added up). */
export const shipmentItem = pgTable("shipment_item", {
  id: uuid("id").primaryKey().defaultRandom(),
  shipmentId: uuid("shipment_id").notNull().references(() => shipment.id, { onDelete: "cascade" }),
  requestId: uuid("request_id").notNull().references(() => request.id),
  qty: integer("qty").notNull(),
  /** "Is partial?" as chosen (Y = only some of the ready pieces went). */
  partial: boolean("partial").notNull().default(false),
}, (t) => [
  unique("shipment_item_part").on(t.shipmentId, t.requestId),
  index("shipment_item_request_idx").on(t.requestId),
  check("shipment_item_qty_pos", sql`${t.qty} > 0`),
]);
