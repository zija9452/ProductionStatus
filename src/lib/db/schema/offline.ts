import { index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth.ts";

/** What the device is told for one action (spec 019 contract). */
export type OfflineOpResult = { ok: boolean; outcome: "applied" | "already_done" | "refused"; message?: string; reason?: string };

/**
 * Spec 019: one row per action a staff device sent from its pending list (the exactly-once ledger). `id` is made on
 * the device; a repeat of the same id gets the stored result and never acts twice. Written in the same transaction as
 * the change itself (research R5).
 */
export const offlineOp = pgTable("offline_op", {
  id: uuid("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"complete_stage" | "complete_shortfall" | "report_shortfall" | "staff_action">().notNull(),
  /** The order (or shortfall) code. */
  code: text("code").notNull(),
  expectAt: text("expect_at").notNull(),
  outcome: text("outcome").$type<OfflineOpResult["outcome"]>().notNull(),
  result: jsonb("result").$type<OfflineOpResult>().notNull(),
  /** When the worker pressed it on the device (shown in history, never used for ordering). */
  doneAt: timestamp("done_at", { withTimezone: true }).notNull(),
  syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("offline_op_user_synced_idx").on(t.userId, t.syncedAt)]);
