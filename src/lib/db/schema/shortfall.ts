import { boolean, index, integer, jsonb, pgEnum, pgSequence, pgTable, text, timestamp, unique, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { holderEnum } from "./holder.ts";
import { request, requestItem } from "./request.ts";
import type { SfHistoryData, SfHistoryKind } from "../../domain/history-kind.ts";
import type { Dept } from "../../domain/shortfall.ts";
import type { DraftFile } from "../../domain/request.ts";

/** open → merged (back in the order or its parent), cancelled (Admin, with note) or moved (all pieces went to a child). */
export const shortfallStatusEnum = pgEnum("shortfall_status", ["open", "merged", "cancelled", "moved"]);

/**
 * Ready reasons for a shortfall (owner 2026-11-18), kept by Admin for each mistake department; the report form shows
 * the department's active ones, plus "Other" to write one.
 */
export const shortfallReason = pgTable("shortfall_reason", {
  id: uuid("id").primaryKey().defaultRandom(),
  dept: text("dept").$type<Dept>().notNull(),
  text: text("text").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [unique("shortfall_reason_dept_text_unique").on(t.dept, t.text)]);

export const shortfallCodeSeq = pgSequence("shortfall_code_seq", { startWith: 1 });

/** Rework of some pieces of one article · size · part (spec 008). A child is reported on a shortfall (parentId). */
export const shortfall = pgTable("shortfall", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  /**
   * "confirmation" (spec 016): pieces held for a Filing Designer's confirmation (OR-1-2-C1); they move like a designing
   * shortfall once confirmed, but are not a mistake (kept out of the shortfall lists and fault counts).
   */
  kind: text("kind").$type<"shortfall" | "confirmation">().notNull().default("shortfall"),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id").references((): AnyPgColumn => shortfall.id, { onDelete: "set null" }),
  itemId: uuid("item_id").references(() => requestItem.id, { onDelete: "set null" }),
  article: text("article").notNull(),
  size: text("size").notNull(),
  part: text("part").notNull(),
  qty: integer("qty").notNull(),
  /** Stage (or Filing Incharge/Designer) where the mistake was found and where the shortfall is now. */
  foundAt: holderEnum("found_at").notNull(),
  at: holderEnum("at").notNull(),
  mistakeDept: text("mistake_dept").notNull(),
  mistakeUserId: text("mistake_user_id").references(() => user.id, { onDelete: "set null" }),
  mistakeName: text("mistake_name"),
  designerId: text("designer_id").references(() => user.id, { onDelete: "set null" }),
  /** Filing Designer pressed "File fixed"; the Incharge now approves or sends back. */
  fixed: boolean("fixed").notNull().default(false),
  /**
   * Who checks the fix (owner 2026-11-21: as on an order's submit), while it is at "checker": a Filing Designer picked
   * to check, or null = any Filing Checker may take it.
   */
  checkerId: text("checker_id").references(() => user.id, { onDelete: "set null" }),
  /** The Filing Designer's fixed files on the office server (owner 2026-11-18), for Printing to download and redo; a new fix replaces them. */
  fixFiles: jsonb("fix_files").$type<DraftFile[]>().notNull().default([]),
  /** Before reasons (owner 2026-11-18) a free note; new shortfalls leave it empty. */
  note: text("note").notNull().default(""),
  /** The reason as picked or written (kept as text, so renaming a ready reason does not change past shortfalls). */
  reason: text("reason").notNull().default(""),
  /** The ready reason it was picked from; null for "Other" or an old shortfall. */
  reasonId: uuid("reason_id").references(() => shortfallReason.id, { onDelete: "set null" }),
  status: shortfallStatusEnum("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
}, (t) => [
  // Lists come 50 at a time from the server (owner 2026-11-18): where it is and its status, newest first; an order's
  // shortfalls; a parent's children ("Moved to …").
  index("shortfall_status_at_idx").on(t.status, t.at),
  index("shortfall_created_idx").on(t.createdAt),
  index("shortfall_request_idx").on(t.requestId),
  index("shortfall_parent_idx").on(t.parentId),
  // Search boxes (owner 2026-12-11): trigram indexes keep "contains" searches fast on big tables (pg_trgm).
  index("shortfall_code_trgm").using("gin", t.code.op("gin_trgm_ops")),
  index("shortfall_article_trgm").using("gin", t.article.op("gin_trgm_ops")),
]);

/** The selected pieces (label from the sheet, or the plain piece) and their quantity. */
export const shortfallPiece = pgTable("shortfall_piece", {
  id: uuid("id").primaryKey().defaultRandom(),
  shortfallId: uuid("shortfall_id").notNull().references(() => shortfall.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  qty: integer("qty").notNull(),
  /** The piece's row in its order sheet (one row per piece, 1-based; owner 2026-11-06), for marking it in the preview. */
  rowNo: integer("row_no"),
  /** The bad part of this piece (Front, Back…); a report can name a different part per piece. */
  part: text("part"),
}, (t) => [index("shortfall_piece_shortfall_idx").on(t.shortfallId)]);

/** Every move of a shortfall. */
export const shortfallHistory = pgTable("shortfall_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  shortfallId: uuid("shortfall_id").notNull().references(() => shortfall.id, { onDelete: "cascade" }),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  fromLabel: text("from_label").notNull(),
  toLabel: text("to_label").notNull(),
  action: text("action").notNull(),
  note: text("note").notNull().default(""),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  /** Typed history (owner 2026-11-17): what happened as a fixed code, and its facts; `action` is only the text shown. */
  kind: text("kind").$type<SfHistoryKind>().notNull(),
  data: jsonb("data").$type<SfHistoryData>().notNull().default({}),
}, (t) => [
  // A shortfall's history, and a stage's Completed list (kind "stage_completed").
  index("shortfall_history_shortfall_kind_idx").on(t.shortfallId, t.kind),
]);
