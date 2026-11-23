import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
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
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});
