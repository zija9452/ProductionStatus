import {
  boolean, check, date, index, integer, jsonb, numeric, pgEnum, pgSequence, pgTable, primaryKey, real, text, timestamp, unique, uuid, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "./auth.ts";
import { category, customerDoc, routeEnum } from "./catalog.ts";
import { customer } from "./customer.ts";
import { shortfall } from "./shortfall.ts";
import { confirmation } from "./confirmation.ts";
import type { HistoryData, HistoryKind } from "../../domain/history-kind.ts";
import type { FabricSaved, LockedLine, PaperSaved, RedoSaved } from "../../domain/material-lock.ts";

export const requestTypeEnum = pgEnum("request_type", ["mockup", "order"]);
export const orderKindEnum = pgEnum("order_kind", ["new", "addon"]);
export { holderEnum } from "./holder.ts";
import { holderEnum } from "./holder.ts";
export const sheetModeEnum = pgEnum("sheet_mode", ["sheet", "sizes"]);
/** Order test print stage (spec 012); "none" for mockups and orders without a test print. */
export const testPrintEnum = pgEnum("test_print", ["none", "needed", "printing", "ready", "customer", "approved"]);
/** "internal" = a staff-only note on the request; customers never see it. */
export const messageFromEnum = pgEnum("message_from", ["admin", "customer", "system", "internal"]);
/** Which chat a message is in (spec: one box per pair). Staff chats use from = "internal" and never reach customers. */
export const messageChannelEnum = pgEnum("message_channel", ["customer", "admin_incharge", "incharge_designer", "admin_designer", "checker_incharge", "checker_designer"]);
/** `mockup_draft`: a designer's uploaded picture not submitted yet (kept over a refresh, owner 2026-10-28). */
/** `print_draft`: an order's print files copied to the office folder, not submitted yet (owner 2026-11-20). */
// "tp_photo": photos of a printed test print sample, one set per TP Rev (owner 2026-11-06).
// "artwork_part": the designer's picture of one part of an order article (Front, Back…), `part` names it; one per part,
// a new one replaces it (owner 2026-11-16: the job sheet's artwork is built from them).
export const fileScopeEnum = pgEnum("request_file_scope", ["design", "item", "mockup_rev", "print_rev", "reply", "mockup_draft", "tp_photo", "artwork_part", "print_draft"]);
/** Which part of a mockup product card a customer file belongs to (spec 011). */
export const fileSideEnum = pgEnum("request_file_side", ["ideal", "front", "back", "right", "left", "other"]);

export const mockupCodeSeq = pgSequence("mockup_code_seq", { startWith: 1001 });
export const orderCodeSeq = pgSequence("order_code_seq", { startWith: 1001 });
/** Spec 020: sample requests SR-00001, counted on their own. */
export const sampleCodeSeq = pgSequence("sample_code_seq", { startWith: 1 });

const created = { createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow() };

/** A customer's mockup or order request; locked after submit. `id` is the wizard's draft id. */
export const request = pgTable("request", {
  id: uuid("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: requestTypeEnum("type").notNull(),
  kind: orderKindEnum("kind"),
  customerId: uuid("customer_id").notNull().references(() => customer.id),
  title: text("title").notNull(),
  notes: text("notes").notNull().default(""),
  /** Before 2026-11-10 an order's deadline date; new orders say Rush or Normal instead (`rush`). */
  neededBy: date("needed_by"),
  /**
   * Orders (owner 2026-11-11): the print machine, chosen by the designer with the files; only the Checker can change
   * it (not Admin). One of Admin's machines (table machine, owner 2026-11-12).
   */
  machine: text("machine"),
  /** Order priority (owner 2026-11-10: Rush or Normal); the date (`neededBy`) is picked by Admin on Assign (2026-11-11). */
  rush: boolean("rush").notNull().default(false),
  /**
   * Orders Admin adds (owner 2026-11-14): None, Redo, Missing or Discounted. Discounted has a Percentage or Flat Amount
   * discount. Customers' own orders are always None.
   */
  compensation: text("compensation").notNull().default("none"),
  discountType: text("discount_type"),
  discount: numeric("discount", { precision: 12, scale: 2 }),
  at: holderEnum("at").notNull().default("admin"),
  designerId: text("designer_id").references(() => user.id, { onDelete: "set null" }),
  /**
   * Who checks the designer's order files (owner 2026-11-07): null = any Filing Checker; else that person (e.g. another
   * Filing Designer when the Checker is off). Only while the order is with the checker.
   */
  checkerId: text("checker_id").references(() => user.id, { onDelete: "set null" }),
  rev: integer("rev").notNull().default(0),
  backs: integer("backs").notNull().default(0),
  customerChanges: integer("customer_changes").notNull().default(0),
  started: boolean("started").notNull().default(false),
  locked: boolean("locked").notNull().default(true),
  parentCodes: text("parent_codes").array().notNull().default([]),
  termsVersion: integer("terms_version"),
  /** The accepted `termsVersion` is the company's (true) or the customer's own (false). */
  termsCompany: boolean("terms_company").notNull().default(false),
  /** Designer revision waiting for review (Incharge/Admin), null when none. */
  pendingRev: integer("pending_rev"),
  /** Revision Admin sent to the customer. */
  sentRev: integer("sent_rev"),
  /** Customer wrote a message that Admin has not answered yet. */
  openMessage: boolean("open_message").notNull().default(false),
  /** The Incharge wrote to Admin (message or forward) and Admin has not answered or marked it handled: in Admin's Inbox. */
  inchargeMessage: boolean("incharge_message").notNull().default(false),
  /**
   * Who wrote to the Incharge and is not answered or marked handled yet (owner 2026-10-28): designer ids from their
   * chats, and "admin" for the Admin ↔ Incharge chat. The request is in the Incharge's Inbox while one is waiting.
   */
  designerWaiting: text("designer_waiting").array().notNull().default([]),
  /**
   * Designers who wrote to Admin in their Admin ↔ designer chat and are not answered or marked handled yet (owner
   * 2026-11-05): the request is in Admin's Inbox while one is waiting.
   */
  adminWaiting: text("admin_waiting").array().notNull().default([]),
  testPrint: testPrintEnum("test_print").notNull().default("none"),
  /**
   * Mockups submitted after feature 013: each article is revised and approved on its own (revision pictures carry
   * their article). False for older requests, which keep the whole-request flow.
   */
  articleWise: boolean("article_wise").notNull().default(false),
  /** Article-wise mockups: every stage one of its open articles is at (it shows in each of those people's lists). */
  stages: text("stages").array().notNull().default([]),
  /**
   * 014 order parts (owner 2026-11-06): one request row per article, OR-n-k. `orderGroup` is the customer's order (the
   * wizard's draft id) shared by its parts, `groupCode` its number OR-n, `partNo` k. Null on orders placed before 014.
   */
  orderGroup: uuid("order_group"),
  groupCode: text("group_code"),
  partNo: integer("part_no"),
  /** A part `at = 'hold'`: the mockup article whose design approval it waits for. */
  holdItemId: uuid("hold_item_id").references((): AnyPgColumn => requestItem.id, { onDelete: "set null" }),
  /**
   * Old design (owner 2026-11-11): a design from before the portal. Its mockup is made, already approved, when the
   * customer orders it with "+ Old design"; the order parts made from it carry the flag too ("Old design" tag).
   */
  oldDesign: boolean("old_design").notNull().default(false),
  /**
   * Spec 020 (owner 2026-12-12): a sample, SR-n. Its request (pictures + note) and design are the mockup row (type
   * mockup, code SR-n); its made pieces are order parts SR-n-k. Samples have their own lists and never a test print.
   */
  sample: boolean("sample").notNull().default(false),
  /** Packing finished; the part waits for its order's other parts to be dispatched together. */
  packedAt: timestamp("packed_at", { withTimezone: true }),
  /**
   * Kit pairing (owner 2026-12-09): Admin pairs two order parts of one customer in a kit category (Basketball, American
   * Football, Soccer), maybe from two orders, before dispatch; both point at each other. Not paired = a single piece.
   * The customer's prices don't change; the invoice uses the kit price.
   */
  kitWith: uuid("kit_with").references((): AnyPgColumn => request.id, { onDelete: "set null" }),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("request_order_group_idx").on(t.orderGroup),
  // Owner 2026-12-09 (1,000,000+ orders): lists (newest first, by type / stage / customer), parts of an order, kits.
  index("request_type_submitted_idx").on(t.type, t.submittedAt),
  index("request_at_submitted_idx").on(t.at, t.submittedAt),
  index("request_customer_submitted_idx").on(t.customerId, t.submittedAt),
  index("request_group_code_idx").on(t.groupCode),
  index("request_kit_with_idx").on(t.kitWith),
  // No "where at = 'hold'": a new enum value can't be used in the migration that adds it.
  index("request_hold_item_idx").on(t.holdItemId),
  // Search boxes (owner 2026-12-11): trigram indexes keep "contains" searches fast on big tables (pg_trgm).
  index("request_code_trgm").using("gin", t.code.op("gin_trgm_ops")),
  index("request_title_trgm").using("gin", t.title.op("gin_trgm_ops")),
]);

/** Design 1, 2, … of a request. */
export const requestDesign = pgTable("request_design", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  key: integer("key").notNull(),
  label: text("label").notNull().default(""),
}, (t) => [unique("request_design_key").on(t.requestId, t.key)]);

/** One category line of a request (category name kept as it was when submitted). */
export const requestItem = pgTable("request_item", {
  id: uuid("id").primaryKey(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  categoryId: uuid("article_id").references(() => category.id, { onDelete: "set null" }),
  categoryName: text("article_name").notNull(),
  designKey: integer("design_key").notNull(),
  notes: text("notes").notNull().default(""),
  /** Mockup product card (spec 011): style (column neck_style), front/back descriptions, the card it copies, docs shown. */
  neckStyle: text("neck_style"),
  /** The customer's name for this card ("Home", "Away"; owner 2026-10-27), so two Jerseys can be told apart. */
  itemName: text("item_name").notNull().default(""),
  frontDesc: text("front_desc").notNull().default(""),
  backDesc: text("back_desc").notNull().default(""),
  /** Right sleeve, left sleeve and anything else (owner 2026-10-28). */
  rightDesc: text("right_desc").notNull().default(""),
  leftDesc: text("left_desc").notNull().default(""),
  otherDesc: text("other_desc").notNull().default(""),
  /** Admin-defined parts (owner 2026-10-29) with the customer's description; requests before that use the columns above. */
  parts: jsonb("parts").$type<{ name: string; desc: string }[]>().notNull().default([]),
  sameAs: uuid("same_as").references((): AnyPgColumn => requestItem.id, { onDelete: "set null" }),
  /** Every size chart shown for the product when the request was sent (a product can have several). */
  sizeChartDocIds: uuid("size_chart_doc_ids").array().notNull().default([]),
  patternDocId: uuid("pattern_doc_id").references(() => customerDoc.id, { onDelete: "set null" }),
  fabric: text("fabric"),
  /** Orders (owner 2026-11-11): the print colours, normal or neon (asked after the fabric; normal by default). */
  colorType: text("color_type").$type<"normal" | "neon">().notNull().default("normal"),
  /** Mockup articles (013): the revision it was approved in (null = still open) and who recorded it. */
  approvedRev: integer("approved_rev"),
  approvedBy: text("approved_by").$type<"customer" | "admin">(),
  /** The sent revision the customer asked changes on, with what to change. */
  decisionRev: integer("decision_rev"),
  changeNote: text("change_note").notNull().default(""),
  /**
   * The earlier revision (its picture rev) the customer's changes are on, when not the latest (owner 2026-11-04: tag
   * any old Rev as the base; the last tag wins). Cleared when the designer sends new pictures.
   */
  baseRev: integer("base_rev"),
  /**
   * A change request on an approved article (owner 2026-11-05): the customer asks to approve another Rev
   * ("approve") or for changes on a Rev ("changes"). The approval stays until Admin accepts or declines it.
   */
  changeReqRev: integer("change_req_rev"),
  changeReqKind: text("change_req_kind").$type<"approve" | "changes">(),
  changeReqNote: text("change_req_note").notNull().default(""),
  /**
   * Article-wise flow (owner 2026-10-28): who has this article now (designer, incharge, admin, client, approved), and
   * the note it came with when sent back ("what to change") and who wrote it.
   */
  stage: text("stage").$type<"designer" | "incharge" | "admin" | "client" | "approved">(),
  stageNote: text("stage_note").notNull().default(""),
  stageNoteBy: text("stage_note_by"),
  /**
   * With the Incharge for review: "filing" when the designer sent it to the Filing Incharge (owner 2026-11-03: the
   * Mockup Incharge may be away); null = the Mockup Incharge, as usual.
   */
  reviewDept: text("review_dept"),
  /** Article-wise flow: the designer making this article (owner 2026-10-28: articles of one request can go to different designers). */
  designerId: text("designer_id").references(() => user.id, { onDelete: "set null" }),
  /** Orders: the mockup this line comes from and the sheet (1, 2…) that gives its pieces. */
  mockupCode: text("mockup_code"),
  /** Orders (013): the approved mockup article this line makes, for its approved picture. */
  sourceItemId: uuid("source_item_id").references((): AnyPgColumn => requestItem.id, { onDelete: "set null" }),
  sheetNo: integer("sheet_no"),
  route: routeEnum("route"),
  sizes: jsonb("sizes").$type<Record<string, number>>().notNull().default({}),
}, (t) => [
  // Owner 2026-12-09 (1,000,000+ orders): an order's items and the items made from a mockup article are found by index.
  index("request_item_request_idx").on(t.requestId),
  index("request_item_source_idx").on(t.sourceItemId),
  // Search boxes (owner 2026-12-11): trigram indexes keep "contains" searches fast on big tables (pg_trgm).
  index("request_item_category_name_trgm").using("gin", t.categoryName.op("gin_trgm_ops")),
]);

/** Files attached to a request: customer designs and category files now; designer revisions and replies later. */
export const requestFile = pgTable("request_file", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  scope: fileScopeEnum("scope").notNull(),
  designKey: integer("design_key"),
  itemId: uuid("item_id").references(() => requestItem.id, { onDelete: "cascade" }),
  /** Product card files: ideal image, front or back (spec 011). */
  side: fileSideEnum("side"),
  /** Admin-defined part the file belongs to (side "other"); null for the fixed sides. */
  part: text("part"),
  /** Files sent with a conversation message (shown inside that message). */
  messageId: uuid("message_id").references((): AnyPgColumn => requestMessage.id, { onDelete: "set null" }),
  rev: integer("rev"),
  /** The designer's main picture of an article in a revision (owner 2026-11-03): shown first in every review. */
  isMain: boolean("is_main").notNull().default(false),
  /** An order print file the designer unticked (owner 2026-11-16): kept on the server, not downloaded by Printing. */
  noPrint: boolean("no_print").notNull().default(false),
  /**
   * An office folder file: where that PC's folder was when it was saved (owner 2026-11-16: "E:\" for a USB), so Copy
   * path gives that place on every PC. Null = the server.
   */
  shareRoot: text("share_root"),
  provider: text("provider").notNull(),
  key: text("key").notNull(),
  name: text("name").notNull(),
  mime: text("mime").notNull().default(""),
  size: integer("size").notNull(),
  uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
  ...created,
}, (t) => [index("request_file_request_idx").on(t.requestId)]);

/** Every move of a request (spec §9 history). */
export const requestHistory = pgTable("request_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  fromLabel: text("from_label").notNull(),
  toLabel: text("to_label").notNull(),
  action: text("action").notNull(),
  note: text("note").notNull().default(""),
  rev: integer("rev").notNull().default(0),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  /** A move written as a reply in a chat (e.g. a send-back answering an article's pictures): the message it answers. */
  replyTo: text("reply_to"),
  /** Article-wise flow: the article this move is about (its pictures show with it in the chat). */
  itemId: uuid("item_id").references(() => requestItem.id, { onDelete: "set null" }),
  /** Incharge ↔ designer moves: the designer whose chat they show in (each designer has their own chat). */
  peerId: text("peer_id").references(() => user.id, { onDelete: "set null" }),
  /** A customer's changes / approval on an earlier revision (picture rev) than `rev` (owner 2026-11-05). */
  baseRev: integer("base_rev"),
  /**
   * Typed history (owner 2026-11-17, best practice): a fixed code for what happened, and its facts. Code reads these,
   * never the `action` text (lib/domain/history-kind). Written with `withKind` on every insert.
   */
  kind: text("kind").$type<HistoryKind>().notNull(),
  data: jsonb("data").$type<HistoryData>().notNull().default({}),
}, (t) => [
  index("request_history_to_at_idx").on(t.toLabel, t.at),
  index("request_history_request_kind_idx").on(t.requestId, t.kind),
]);

/** Which Admin notifications (history rows to Admin, spec 009) a user has read. */
export const notificationRead = pgTable("notification_read", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  historyId: uuid("history_id").notNull().references(() => requestHistory.id, { onDelete: "cascade" }),
  readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.historyId] })]);

/** Messages between the customer and Admin on a request. */
export const requestMessage = pgTable("request_message", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  from: messageFromEnum("from").notNull(),
  channel: messageChannelEnum("channel").notNull().default("customer"),
  text: text("text").notNull(),
  authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
  /** The message this one replies to (WhatsApp-style reply): a message id, or a move's chat id ("move:…"). */
  replyTo: text("reply_to"),
  /** Incharge ↔ designer chat: which designer's chat (null = the request's one designer, before per-article designers). */
  peerId: text("peer_id").references(() => user.id, { onDelete: "set null" }),
  /** A step of a confirmation (spec 016): the message shows as its card (question or answer). */
  confirmationId: uuid("confirmation_id").references((): AnyPgColumn => confirmation.id, { onDelete: "set null" }),
  ...created,
}, (t) => [index("request_message_request_idx").on(t.requestId)]);

/** An order's sheet for one mockup: uploaded Excel rows (names & numbers) or typed sizes only. */
export const orderSheet = pgTable("order_sheet", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  mockupCode: text("mockup_code").notNull(),
  sheetNo: integer("sheet_no").notNull(),
  mode: sheetModeEnum("mode").notNull(),
  fileName: text("file_name"),
  headers: jsonb("headers").$type<string[]>().notNull().default([]),
  sizes: jsonb("sizes").$type<Record<string, number>>().notNull().default({}),
  /**
   * The sheet as the customer gave it, with its Qty column (owner 2026-11-06), for showing. The rows below are one per
   * piece for production, Excel download and shortfalls. Null on sheets saved before.
   */
  given: jsonb("given").$type<{ headers: string[]; rows: Record<string, string>[]; colors?: string[][]; exact?: { headers: string[]; rows: string[][] } }>(),
  /** The uploaded Excel file itself, as the customer sent it (owner 2026-11-06); null for a sheet filled in the form. */
  original: jsonb("original").$type<{ provider: string; key: string; name: string; mime: string; size: number }>(),
}, (t) => [unique("order_sheet_no").on(t.requestId, t.mockupCode, t.sheetNo)]);

/** One piece (row) of an uploaded order sheet; every value kept as text. */
export const orderSheetRow = pgTable("order_sheet_row", {
  id: uuid("id").primaryKey().defaultRandom(),
  sheetId: uuid("sheet_id").notNull().references(() => orderSheet.id, { onDelete: "cascade" }),
  rowNo: integer("row_no").notNull(),
  data: jsonb("data").$type<Record<string, string>>().notNull(),
});

/**
 * An order part's generated artwork (owner 2026-11-16): printed on the top half of the job sheet. Saved once it is
 * generated and edited; until then the job sheet builds it from the order and the part pictures. Its parts are in
 * order_artwork_part (owner 2026-11-17).
 */
export const orderArtwork = pgTable("order_artwork", {
  requestId: uuid("request_id").primaryKey().references(() => request.id, { onDelete: "cascade" }),
  /** The header lines (owner 2026-11-16: all editable). */
  date: text("date").notNull().default(""),
  customer: text("customer").notNull().default(""),
  fabric: text("fabric").notNull().default(""),
  orderNo: text("order_no").notNull().default(""),
  orderName: text("order_name").notNull().default(""),
  style: text("style").notNull().default(""),
  machine: text("machine").notNull().default(""),
  /** Printed on the artwork; "finishing" ones are checked (Y) by Finishing before Packing. */
  instructions: jsonb("instructions").$type<ArtworkInstruction[]>().notNull().default([]),
  /** Where each instruction block sits and its text size (owner 2026-11-17); empty = the bottom line. */
  notesLayout: jsonb("notes_layout").$type<ArtworkNotesLayout>().notNull().default({}),
  updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type ArtworkInstruction = { dept: "general" | "finishing"; text: string };
export type ArtworkNotesLayout = Partial<Record<ArtworkInstruction["dept"], { x?: number; y?: number; size?: number; w?: number }>>;

/**
 * One part on an order's artwork (owner 2026-11-17), in print order. `fileId` is its picture (a test print file or one
 * set in the editor, on the office server); it goes null when that file is deleted. `scale`: its size as a share of
 * its row's height (null = 1; no size limit, owner 2026-11-20, only above 0); `x`, `y`: moved by the designer that many page pixels (null = not moved).
 */
export const orderArtworkPart = pgTable("order_artwork_part", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => orderArtwork.requestId, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  name: text("name").notNull(),
  fileId: uuid("file_id").references(() => requestFile.id, { onDelete: "set null" }),
  scale: real("scale"),
  /** Turned clockwise this many degrees, 0 to 359 (owner 2026-11-20); null = not turned. */
  rotate: real("rotate"),
  x: integer("x"),
  y: integer("y"),
}, (t) => [
  unique("order_artwork_part_position").on(t.requestId, t.position),
  check("order_artwork_part_scale", sql`${t.scale} is null or ${t.scale} > 0`),
  check("order_artwork_part_rotate", sql`${t.rotate} is null or (${t.rotate} >= 0 and ${t.rotate} < 360)`),
]);

/**
 * What Printing filled in when it sent an order on to Transfer (owner 2026-11-12): one row per print run (a test print
 * and the full order each get one). Names are kept as text, so a renamed or hidden list entry does not change them.
 */
export const printRun = pgTable("print_run", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  /** A shortfall's redo run (owner 2026-11-18); null = the order's own run. */
  shortfallId: uuid("shortfall_id").references((): AnyPgColumn => shortfall.id, { onDelete: "cascade" }),
  machine: text("machine").notNull(),
  /** The machine's numbers it ran on (owner 2026-11-17: a big order on #1 and #2); empty for a machine without numbers. */
  machineNos: integer("machine_nos").array().notNull().default(sql`'{}'::integer[]`),
  operator: text("operator").notNull(),
  /** "12.5" with its unit, or both null. */
  printSize: text("print_size"),
  sizeUnit: text("size_unit"),
  ink: text("ink").notNull(),
  paperBrand: text("paper_brand").notNull(),
  paperSize: text("paper_size").notNull(),
  paperGsm: text("paper_gsm").notNull(),
  testPrint: boolean("test_print").notNull().default(false),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * What Transfer filled in when it sent an order on to Cutting (owner 2026-11-12): one row per transfer run (a test
 * print and the full order each get one). Values are kept as text, so a renamed or deleted list entry does not change them.
 */
export const transferRun = pgTable("transfer_run", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
  /** A shortfall's redo run (owner 2026-11-18); null = the order's own run. */
  shortfallId: uuid("shortfall_id").references((): AnyPgColumn => shortfall.id, { onDelete: "cascade" }),
  shrinked: boolean("shrinked").notNull(),
  tpChecked: boolean("tp_checked").notNull(),
  temperature: text("temperature").notNull(),
  speed: text("speed").notNull(),
  machine: text("machine").notNull(),
  testPrint: boolean("test_print").notNull().default(false),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * An order part's material lock (spec 018, owner 2026-11-28): its style's panels and W × H per size, copied the first
 * time it went through Printing (or Transfer / Cutting), and its paper / fabric figures saved then, the order's and each
 * shortfall redo's (by its code). Written by lib/requests/fabric-use (settleMaterial); never by hand.
 */
export const orderMaterial = pgTable("order_material", {
  requestId: uuid("request_id").primaryKey().references(() => request.id, { onDelete: "cascade" }),
  lines: jsonb("lines").$type<LockedLine[]>().notNull(),
  paper: jsonb("paper").$type<PaperSaved>(),
  fabric: jsonb("fabric").$type<FabricSaved>(),
  redo: jsonb("redo").$type<Record<string, RedoSaved>>().notNull().default({}),
  lockedAt: timestamp("locked_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
