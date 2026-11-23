import { sql } from "drizzle-orm";
import { boolean, index, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { holderEnum } from "./holder.ts";
import { request } from "./request.ts";
import { shortfall } from "./shortfall.ts";
import type { DraftFile } from "../../domain/request.ts";

/** Spec 016: the whole order part stops, or only picked pieces wait (they get a -C entry). */
export const confirmationScopeEnum = pgEnum("confirmation_scope", ["whole", "pieces"]);
export const confirmationStatusEnum = pgEnum("confirmation_status", ["open", "confirmed", "cancelled"]);
/** Going up (the question) or coming back down (the answer), step by step (owner 2026-11-19). */
export const confirmationDirEnum = pgEnum("confirmation_dir", ["ask", "answer"]);

/**
 * A Filing Designer's question on an order part (spec 016): Designer → Filing Incharge → Admin, and the answer back the
 * same way. `holder` is who must act now (designer, incharge or admin only); it is confirmed when the answer reaches
 * the designer. A pieces confirmation also has its -C entry (`shortfallId`, a shortfall of kind "confirmation").
 */
export const confirmation = pgTable("confirmation", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  scope: confirmationScopeEnum("scope").notNull(),
  shortfallId: uuid("shortfall_id").references(() => shortfall.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  /** Pictures with the question (cloud, uploaded like chat files). */
  files: jsonb("files").$type<DraftFile[]>().notNull().default([]),
  holder: holderEnum("holder").notNull(),
  dir: confirmationDirEnum("dir").notNull().default("ask"),
  /** The answer as written by whoever answered (each hand-over's own note is in its chat card). */
  answer: text("answer").notNull().default(""),
  answeredBy: text("answered_by").references(() => user.id, { onDelete: "set null" }),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
  /** Sent straight to Admin by the designer (owner 2026-11-19): the answer then comes straight back to them. */
  direct: boolean("direct").notNull().default(false),
  askedBy: text("asked_by").references(() => user.id, { onDelete: "set null" }),
  status: confirmationStatusEnum("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
}, (t) => [
  index("confirmation_request_status_idx").on(t.requestId, t.status),
  // The "On confirmation" chips: the open ones each person holds.
  index("confirmation_status_holder_idx").on(t.status, t.holder),
  // One open whole-part confirmation per part at a time.
  uniqueIndex("confirmation_one_open_whole").on(t.requestId).where(sql`${t.scope} = 'whole' and ${t.status} = 'open'`),
]);
