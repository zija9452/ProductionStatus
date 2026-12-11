import { boolean, check, date, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, text, timestamp, unique, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "./auth.ts";
import { customer } from "./customer.ts";

export const routeEnum = pgEnum("route", ["printing", "cutting"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

/**
 * Admin-managed Articles (Jersey, Shorts…). Table `article` (owner 2026-10-29: database names match the Admin tabs; the
 * code still calls it `category`). `default_route` is no longer used. Their styles (Round neck, V-neck…) are company mockup patterns with a
 * style name (`customerDoc.neckStyle`), each with its own picture and size chart.
 */
export const category = pgTable("article", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  defaultRoute: routeEnum("default_route").notNull().default("printing"),
  /** The Category it is shown under (owner 2026-10-29: one category per article, chosen first). */
  groupId: uuid("category_id").references((): AnyPgColumn => articleGroup.id, { onDelete: "set null" }),
  /** Spec 017: the customer whose own catalog it is; null = the global (company) catalog. */
  customerId: uuid("customer_id").references(() => customer.id, { onDelete: "cascade" }),
  ...timestamps,
}, (t) => [unique("article_category_name_unique").on(t.groupId, t.name).nullsNotDistinct()]);

/** Categories above articles (Baseball, Basketball…), added by the Admin (owner 2026-10-29). Table `category`. */
export const articleGroup = pgTable("category", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  /** Spec 017: the customer whose own catalog it is; null = global. Names are unique per owner. */
  customerId: uuid("customer_id").references(() => customer.id, { onDelete: "cascade" }),
  ...timestamps,
}, (t) => [unique("category_owner_name_unique").on(t.customerId, t.name).nullsNotDistinct()]);

/** No longer used (owner 2026-10-29: patterns are typed on each style, `style.patterns`); kept until the owner clears it. */
export const part = pgTable("part", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const fabric = pgTable("fabric", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  /** Spec 017: the fabric's GSM, required on save (older global rows may have none). */
  gsm: integer("gsm"),
  /**
   * Spec 017: the customer whose own fabric it is; null = global. Name + GSM is unique per owner (owner 2026-11-25:
   * "Polyzone" may be 130, 160 and 200 GSM, each its own fabric).
   */
  customerId: uuid("customer_id").references(() => customer.id, { onDelete: "cascade" }),
  ...timestamps,
}, (t) => [unique("fabric_owner_name_gsm_unique").on(t.customerId, t.name, t.gsm).nullsNotDistinct()]);

/** A print machine (owner 2026-11-12: Admin keeps the list); the designer picks one with an order's files. */
export const machine = pgTable("machine", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  /** How many of this machine there are (owner 2026-11-12): Printing picks Machine #1 … #units. */
  units: integer("units").notNull().default(4),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/**
 * Departments for Employees (owner 2026-11-14): Admin adds their own; the built-in ones (Designing and the production
 * stages) keep their key and name, since the production flow uses them. `key` is what `employee.stage` holds.
 */
export const department = pgTable("employee_department", {
  key: text("key").primaryKey(),
  name: text("name").notNull().unique(),
  builtIn: boolean("built_in").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/** A production worker without a login (owner 2026-11-12), by stage: e.g. Printing's operators. */
/** A stored file of an employee (owner 2026-11-14). */
export type EmployeeFile = { provider: string; key: string; name: string; mime: string; size: number };

export const employee = pgTable("employee", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Its department's key (table department): designing, printing, transfer… or one Admin added. */
  stage: text("stage").notNull(),
  /** Designing only (owner 2026-11-14): "mockup" or "filing" (lib/domain/roles DESIGN_TEAMS). */
  team: text("team"),
  /** A worker's details (owner 2026-11-14): everything the office keeps about them; only the name is required. */
  fatherName: text("father_name").notNull().default(""),
  /** 13 digits, kept as 12345-1234567-1; one person, one CNIC. */
  cnic: text("cnic").unique(),
  phone: text("phone").notNull().default(""),
  emergencyPhone: text("emergency_phone").notNull().default(""),
  address: text("address").notNull().default(""),
  joinedOn: date("joined_on"),
  notes: text("notes").notNull().default(""),
  /** Their picture, and other files (CNIC front/back, documents): storage keys under employees/, never URLs. */
  photo: jsonb("photo").$type<EmployeeFile | null>(),
  files: jsonb("files").$type<EmployeeFile[]>().notNull().default([]),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("employee_stage_name_unique").on(t.stage, t.name)]);

/** Printing's lists (owner 2026-11-12): ink brands and paper brands (lib/domain/printing); Transfer's lists too. */
export const printOption = pgTable("print_option", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").notNull(),
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("print_option_kind_name_unique").on(t.kind, t.name)]);

/**
 * A paper size one brand has (owner 2026-11-17: each brand its own sizes, each size its own GSM). `brandId` is a
 * print_option row of kind "paper_brand"; the size and its GSM go with the brand.
 */
export const paperSize = pgTable("paper_size", {
  id: uuid("id").primaryKey().defaultRandom(),
  brandId: uuid("brand_id").notNull().references(() => printOption.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("paper_size_brand_name_unique").on(t.brandId, t.name)]);

/** A GSM one paper size of a brand comes in (owner 2026-11-17). */
export const paperGsm = pgTable("paper_gsm", {
  id: uuid("id").primaryKey().defaultRandom(),
  sizeId: uuid("size_id").notNull().references(() => paperSize.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("paper_gsm_size_name_unique").on(t.sizeId, t.name)]);

/**
 * A style of a product (Round neck, V-neck…; owner 2026-10-29) with its own patterns the customer describes.
 * Its mockup patterns and size specs are company `customer_doc` rows with this `style_id` (one of each kind is main).
 */
export const style = pgTable("style", {
  id: uuid("id").primaryKey().defaultRandom(),
  articleId: uuid("article_id").notNull().references(() => category.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  /** Its own patterns the customer describes, in order (Front, Back, Neck…; owner 2026-10-29: each style its own). */
  patterns: text("patterns").array().notNull().default([]),
  /** Old (spec 017): its own sizes. Not used since 2026-12-11; every style uses `garmentSize` (kept for undo). */
  sizes: text("sizes").array().notNull().default([]),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("style_article_name_unique").on(t.articleId, t.name)]);

/**
 * The sizes (S, M, L…; owner 2026-12-11), one list for every style: Admin gives them once on the Sizes tab and the
 * Width & Height and Ready Garment Weight grids use the active ones, in order. A rename moves the saved figures along.
 */
export const garmentSize = pgTable("garment_size", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/**
 * Spec 017 (owner 2026-12-08): a global style switched on for one customer. No row = off (a new style is off for
 * everyone). It can be on only while the customer has a size spec for it (`customer_doc` with both ids).
 */
export const customerStyle = pgTable("customer_style", {
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  styleId: uuid("style_id").notNull().references(() => style.id, { onDelete: "cascade" }),
  active: boolean("active").notNull().default(false),
  ...timestamps,
}, (t) => [primaryKey({ columns: [t.customerId, t.styleId] })]);

/** Spec 017 (owner 2026-12-08): a global fabric switched on for one customer. No row = off. */
export const customerFabric = pgTable("customer_fabric", {
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  fabricId: uuid("fabric_id").notNull().references(() => fabric.id, { onDelete: "cascade" }),
  active: boolean("active").notNull().default(false),
  ...timestamps,
}, (t) => [primaryKey({ columns: [t.customerId, t.fabricId] })]);

/**
 * Spec 017: width and height in inches (owner 2026-11-24; meters before) of one panel (a style pattern) in one size, typed by Admin on the Width & Height
 * tab. Rows of panels or sizes the style no longer has are removed when the style is saved.
 */
export const panelSize = pgTable("panel_size", {
  id: uuid("id").primaryKey().defaultRandom(),
  styleId: uuid("style_id").notNull().references(() => style.id, { onDelete: "cascade" }),
  panel: text("panel").notNull(),
  size: text("size").notNull(),
  widthIn: numeric("width_in", { precision: 9, scale: 4 }),
  heightIn: numeric("height_in", { precision: 9, scale: 4 }),
  ...timestamps,
}, (t) => [unique("panel_size_style_panel_size_unique").on(t.styleId, t.panel, t.size)]);

/**
 * The ready garment's weight of a style in one size and one fabric, in kg (owner 2026-11-25: e.g. a Small Round Neck
 * Baseball; 2026-11-28: the weight changes with the fabric, so it is typed per fabric, exact, for the shipment plan),
 * typed by Admin on the Ready Garment Weight tab.
 */
export const garmentWeight = pgTable("garment_weight", {
  id: uuid("id").primaryKey().defaultRandom(),
  styleId: uuid("style_id").notNull().references(() => style.id, { onDelete: "cascade" }),
  /** The fabric it is made in (owner 2026-11-28); removing the fabric removes its weights. */
  fabricId: uuid("fabric_id").notNull().references(() => fabric.id, { onDelete: "cascade" }),
  size: text("size").notNull(),
  /** Kilograms (owner 2026-11-25: kg, not grams), e.g. 0.195. */
  kg: numeric("kg", { precision: 9, scale: 3 }).notNull(),
  ...timestamps,
}, (t) => [unique("garment_weight_style_fabric_size_unique").on(t.styleId, t.fabricId, t.size)]);

// piece_photo: photos of a real made piece of a style, on the customer Real piece tab; product_cover: the picture on a
// product tile (customer_doc with category_id, no style; owner 2026-11-03).
export const docKindEnum = pgEnum("customer_doc_kind", ["size_chart", "mockup_pattern", "pattern", "piece_photo", "product_cover"]);

/** Size chart table (spec 011): measurement columns and one row per size. */
export type SizeChartData = { unit: "in" | "cm"; columns: string[]; rows: { size: string; values: string[] }[] };

/**
 * Size charts, mockup patterns and patterns. With a customer: that customer's own; without: the company default.
 * Linked to a product (category) so the right one is shown; customers see only size charts.
 */
export const customerDoc = pgTable("customer_doc", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").references(() => customer.id, { onDelete: "cascade" }),
  categoryId: uuid("article_id").references(() => category.id, { onDelete: "set null" }),
  /** Mockup patterns and size charts: the style they belong to (null = the whole product). */
  neckStyle: text("neck_style"),
  /** Company mockup patterns and size specs of a style (owner 2026-10-29): which style, and whether it is the main one. */
  styleId: uuid("style_id").references(() => style.id, { onDelete: "cascade" }),
  isMain: boolean("is_main").notNull().default(false),
  chart: jsonb("chart").$type<SizeChartData>(),
  kind: docKindEnum("kind").notNull(),
  name: text("name").notNull(),
  note: text("note").notNull().default(""),
  provider: text("provider"),
  fileKey: text("file_key"),
  fileName: text("file_name"),
  mime: text("mime"),
  size: integer("size"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("customer_doc_name").on(t.customerId, t.kind, t.name).nullsNotDistinct()]);

/**
 * A customer's own price list (owner 2026-12-09). A row is a single piece (Product + Style + Fabric) or a kit, always a
 * pair (two pieces of one Category). One normal price and Oversize prices (2XL, 3XL…, in order), all in the
 * row's currency's cents (US cents or paisa: $12.50 = 1250, Rs 1,500 = 150000; owner 2026-12-09). The fabric
 * keeps its label, "Polyzone 160 GSM" (owner 2026-11-25: one name may have several GSMs).
 */
export const priceRow = pgTable("price_row", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"single" | "kit">().notNull().default("single"),
  product1Id: uuid("product_1_id").notNull().references(() => category.id),
  style1Id: uuid("style_1_id").notNull().references(() => style.id),
  fabric1: text("fabric_1").notNull(),
  /** The kit's second piece; null on a single piece. */
  product2Id: uuid("product_2_id").references(() => category.id),
  style2Id: uuid("style_2_id").references(() => style.id),
  fabric2: text("fabric_2"),
  /** Owner 2026-12-09: chosen on each price ($ for exports, or Rs); the customer's last choice is offered next time. */
  currency: text("currency").$type<"USD" | "PKR">().notNull().default("USD"),
  price: integer("price").notNull(),
  sizePrices: jsonb("size_prices").$type<{ size: string; price: number }[]>().notNull().default([]),
  ...timestamps,
}, (t) => [
  check("price_row_kind", sql`${t.kind} in ('single', 'kit')`),
  check("price_row_currency", sql`${t.currency} in ('USD', 'PKR')`),
  check("price_row_kit_pair", sql`(${t.kind} = 'kit') = (${t.product2Id} is not null and ${t.style2Id} is not null and ${t.fabric2} is not null)`),
  index("price_row_customer_idx").on(t.customerId),
]);

/** A customer's own Terms & conditions, append-only; requests record the version they accepted. */
export const termsVersion = pgTable("terms_version", {
  customerId: uuid("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  body: text("body").notNull(),
  publishedBy: text("published_by").references(() => user.id, { onDelete: "set null" }),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.customerId, t.version] })]);

/**
 * The company's Terms & conditions (owner 2026-10-27), append-only: every customer without own terms sees the newest
 * version; requests record the version they accepted (`request.termsCompany`).
 */
export const companyTerms = pgTable("company_terms", {
  version: integer("version").primaryKey(),
  body: text("body").notNull(),
  publishedBy: text("published_by").references(() => user.id, { onDelete: "set null" }),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Instructions Admin keeps ready for the artwork (owner 2026-11-16): one list for every order; the designer picks the
 * ones an order needs. `dept`: "general" (no department) or "finishing" (Finishing checks them before Packing).
 */
export const instructionOption = pgTable("instruction_option", {
  id: uuid("id").primaryKey().defaultRandom(),
  dept: text("dept").$type<"general" | "finishing">().notNull().default("general"),
  text: text("text").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
}, (t) => [unique("instruction_option_dept_text_unique").on(t.dept, t.text)]);

/**
 * App-wide settings Admin keeps (owner 2026-11-16), one row per key. `folder_pin`: the PIN (plain text) asked before a
 * PC's print-files folder is picked or changed.
 */
export const appSetting = pgTable("app_setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

/** Who changed what in Administration. */
export const adminLog = pgTable("admin_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  detail: jsonb("detail"),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});
