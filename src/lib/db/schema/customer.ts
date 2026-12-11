import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth.ts";

/** One club/company per customer user. */
export const customer = pgTable("customer", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().unique().references(() => user.id, { onDelete: "cascade" }),
  clubName: text("club_name").notNull(),
  /**
   * The person using the account (owner 2026-11-17): shown only in their own account, under the club / company name;
   * everywhere else the customer is the club / company. Empty for accounts made before.
   */
  contactName: text("contact_name").notNull().default(""),
  phone: text("phone").notNull(),
  /** Windows-safe folder name used by storage paths. */
  folderSlug: text("folder_slug").notNull().unique(),
  /** The currency last used in this customer's price list, offered first next time (owner 2026-12-09). */
  currency: text("currency").$type<"USD" | "PKR">().notNull().default("USD"),
  /**
   * Rush charge, per piece (owner 2026-12-09): "flat" = `rushValue` cents in `rushCurrency`; "percent" = `rushValue`
   * hundredths of a percent of the item's price (10% = 1000). Null = no rush charge.
   */
  rushKind: text("rush_kind").$type<"flat" | "percent">(),
  rushValue: integer("rush_value"),
  rushCurrency: text("rush_currency").$type<"USD" | "PKR">().notNull().default("USD"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  check("customer_currency", sql`${t.currency} in ('USD', 'PKR')`),
  check("customer_rush_currency", sql`${t.rushCurrency} in ('USD', 'PKR')`),
  check("customer_rush", sql`(${t.rushKind} is null and ${t.rushValue} is null) or (${t.rushKind} in ('flat', 'percent') and ${t.rushValue} > 0)`),
  // Search boxes (owner 2026-12-11): trigram indexes keep "contains" searches fast on big tables (pg_trgm).
  index("customer_club_name_trgm").using("gin", t.clubName.op("gin_trgm_ops")),
]);
