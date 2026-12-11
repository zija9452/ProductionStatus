import { z } from "zod";
import { DESIGN_TEAMS } from "@/lib/domain/roles";
import { PRINT_KINDS } from "@/lib/domain/printing";
import { TRANSFER_KINDS } from "@/lib/domain/transfer";
import { CHART_MAX_BYTES, docFileOk, normalizeUsername, ROLE_OPTIONS, type DocKind } from "@/lib/domain/admin-rules";
import { CURRENCIES, MAX_PRICE_CENTS, MAX_RUSH_PERCENT, RUSH_KINDS } from "@/lib/domain/prices";
import { USERNAME_RE } from "@/lib/domain/auth-rules";
import { isEmptyChart, validateChart } from "@/lib/domain/products";

/** Spec 017: whose catalog a row is in; null or left out = the global one. */
const owner = z.string().uuid("Choose a customer.").nullable().default(null);
const name = (max: number, what: string) => z.string().trim().min(1, `Enter a ${what}.`).max(max, `${what} is too long.`);
const optionalEmail = z.string().trim().toLowerCase()
  .transform((v) => v || null)
  .refine((v) => v === null || z.string().email().safeParse(v).success, "Enter a valid email or leave it empty.");
const roleOption = z.string().refine((k) => ROLE_OPTIONS.some((o) => o.key === k), "Choose a role.");
const password = z.string().min(8, "Password must be at least 8 characters.");

const username = z.string().transform(normalizeUsername).refine((u) => USERNAME_RE.test(u), "Username: 3–32 characters, a–z 0–9 . _ -");

export const StaffCreate = z.object({
  name: name(80, "name"),
  username,
  email: optionalEmail,
  role: roleOption,
  password,
});

export const StaffUpdate = z.object({
  id: z.string().min(1),
  name: name(80, "name"),
  username,
  email: optionalEmail,
  role: roleOption,
});

export const PasswordReset = z.object({ id: z.string().min(1), password });

/** A product (category, shown as "Article"). */
export const StoredFile = z.object({
  provider: z.enum(["cloudinary", "r2", "dev-local"]),
  key: z.string().min(1).max(400),
  name: z.string().min(1).max(200),
  mime: z.string().max(120),
  size: z.number().int().positive().max(CHART_MAX_BYTES, "Files must be 20 MB or smaller."),
});

export const Category = z.object({
  id: z.string().uuid().optional(),
  name: name(60, "article name"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  groupId: z.string().uuid("Choose the category."),
  /**
   * Cover picture on the customer's product tile (owner 2026-11-03): `{ id }` keeps the saved one, `{ file }` is a new
   * upload, null removes it, left out leaves it as it is.
   */
  cover: z.union([z.object({ id: z.string().uuid() }), z.object({ file: StoredFile })]).nullable().optional()
    .refine((c) => !c || !("file" in c) || docFileOk("product_cover", c.file.name, c.file.mime), { message: "Cover: a picture only." }),
});

/** A category above articles, or a part of an article (owner 2026-10-29). */
export const Named = z.object({
  id: z.string().uuid().optional(),
  name: name(60, "name"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  customerId: owner,
});

/** Spec 017: GSM is required (weight is worked out from it later). */
export const Fabric = z.object({
  id: z.string().uuid().optional(),
  name: name(60, "fabric name"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  gsm: z.number({ error: "Enter the GSM." }).int("GSM is a whole number.").min(1, "GSM: 1 to 2000.").max(2000, "GSM: 1 to 2000."),
  customerId: owner,
});

export const Machine = z.object({
  id: z.string().uuid().optional(),
  name: name(60, "machine name"),
  units: z.number().int().min(0, "Machine numbers: 0 to 50.").max(50, "Machine numbers: 0 to 50."),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

/** A size on the Sizes tab (owner 2026-12-11): one list for every style. */
export const GarmentSize = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Write the size.").max(20, "Use 20 letters or fewer for a size."),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

/** A courier company (owner 2026-11-17). */
export const Courier = z.object({
  id: z.string().uuid().optional(),
  name: name(60, "courier name"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

/** A department for Employees (owner 2026-11-14); `key` only when editing. */
export const Department = z.object({
  key: z.string().max(60).optional(),
  name: name(40, "department name"),
  active: z.boolean(),
  /** Left out on a new row: the next free number (owner 2026-11-14: no two rows with one number). */
  sortOrder: z.number().int().min(1, "Order starts at 1.").max(9999).optional(),
});

export const Employee = z.object({
  id: z.string().uuid().optional(),
  name: name(80, "name"),
  /** A department's key (table employee_department); the action checks it exists. */
  stage: z.string().trim().min(1, "Choose the department.").max(60),
  // A worker's details (owner 2026-11-14); only the name is required.
  fatherName: z.string().trim().max(80, "Father's name is too long.").default(""),
  /** 13 digits, typed with or without dashes; kept as 12345-1234567-1. */
  cnic: z.string().trim().max(20).default("").transform((v, ctx) => {
    const d = v.replace(/\D/g, "");
    if (!d) return null;
    if (d.length !== 13) { ctx.addIssue({ code: "custom", message: "CNIC has 13 digits (12345-1234567-1)." }); return z.NEVER; }
    return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
  }),
  phone: z.string().trim().max(30, "Phone is too long.").default(""),
  emergencyPhone: z.string().trim().max(30, "Emergency phone is too long.").default(""),
  address: z.string().trim().max(300, "Address is too long.").default(""),
  joinedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the joining date.").nullable().default(null),
  notes: z.string().trim().max(2000, "Notes are too long.").default(""),
  photo: StoredFile.nullable().default(null),
  files: z.array(StoredFile).max(20, "20 files at most.").default([]),
  /** Designing only: Mockup or Filing (required there, cleared elsewhere). */
  team: z.enum(DESIGN_TEAMS).nullable().optional(),
  active: z.boolean(),
  /** Left out on a new row: the next free number (owner 2026-11-14: no two rows with one number). */
  sortOrder: z.number().int().min(1, "Order starts at 1.").max(9999).optional(),
}).refine((e) => e.stage !== "designing" || !!e.team, { message: "Choose Mockup or Filing.", path: ["team"] })
  .transform((e) => ({ ...e, team: e.stage === "designing" ? e.team ?? null : null }));

export const PrintOption = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum([...PRINT_KINDS, ...TRANSFER_KINDS].map((k) => k.kind) as [string, ...string[]]),
  name: name(60, "name"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

const docKind = z.enum(["size_chart", "mockup_pattern", "pattern", "piece_photo", "product_cover"]);
const customerId = z.string().uuid("Choose a customer.");
/** Null owner = company default (spec 011). */
const docOwner = customerId.nullable();

const SizeChart = z.object({
  unit: z.enum(["in", "cm"]),
  columns: z.array(z.string().max(40)).max(12),
  rows: z.array(z.object({ size: z.string().max(12), values: z.array(z.string().max(12)).max(12) })).max(20),
}).transform((c) => (isEmptyChart(c) ? null : c)).superRefine((c, ctx) => {
  if (!c) return;
  const e = validateChart(c);
  if (e) ctx.addIssue({ code: "custom", message: e, path: ["chart"] });
});

const fileOk = (kind: DocKind, f: { name: string; mime: string } | null) => !f || docFileOk(kind, f.name, f.mime);
const fileMsg = { message: "Size charts: PDF or image. Patterns: PDF, image, AI, EPS, DXF or ZIP.", path: ["file"] };

/** A size chart, mockup pattern or pattern of a customer or of the company, for a product. */
export const CustomerDoc = z.object({
  id: z.string().uuid().optional(),
  customerId: docOwner,
  categoryId: z.string().uuid().nullable(),
  /** Mockup patterns and size charts: the style (empty = the whole product). */
  neckStyle: z.string().trim().max(40).default("").transform((v) => v || null),
  chart: SizeChart.nullable(),
  kind: docKind,
  name: name(60, "name"),
  note: z.string().trim().max(200),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  file: StoredFile.nullable(),
  /** The doc already has a file (edit without a new upload). */
  hasFile: z.boolean().default(false),
}).refine((d) => fileOk(d.kind, d.file), fileMsg)
  .refine((d) => d.kind === "pattern" || d.categoryId, { message: "Choose the article.", path: ["categoryId"] })
  .refine((d) => d.file || d.hasFile, { message: "Upload the file.", path: ["file"] })
  .transform((d) => {
    const { hasFile, ...rest } = d;
    void hasFile;
    return { ...rest, chart: d.kind === "size_chart" ? d.chart : null, neckStyle: d.kind === "pattern" ? null : d.neckStyle };
  });

/**
 * A style of a product (owner 2026-10-27): its name, the mockup picture (required) and an optional size chart
 * picture. `oldName` is the style being edited.
 */
/** A file of a style: a saved one (`id`) or a new upload (`file`); one of each list is main. */
const StyleFileIn = z.object({ id: z.string().uuid().optional(), file: StoredFile.optional(), isMain: z.boolean() })
  .refine((f) => !!f.id !== !!f.file, { message: "Upload the file again." });
const oneMain = (list: { isMain: boolean }[]) => list.filter((f) => f.isMain).length === 1;

/**
 * A global style (owner 2026-10-29): product, name, parts and mockup patterns (at least one, exactly one main). Size
 * specs are per customer since 2026-12-08 (`CustomerStyle`).
 */
export const Style = z.object({
  id: z.string().uuid().optional(),
  categoryId: z.string().uuid("Choose the product."),
  name: name(40, "style name"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  /** The style's own patterns (Front, Back, Neck…), in order, no repeats. */
  patterns: z.array(z.string().trim().min(1, "A pattern needs a name.").max(60)).max(30)
    .refine((x) => new Set(x.map((n) => n.toLowerCase())).size === x.length, { message: "Two patterns have the same name." }),
  mockups: z.array(StyleFileIn).min(1, "Add the main mockup pattern.").max(20),
  /** Photos of a real made piece (optional, owner 2026-11-03): pictures only, one main when there are any. */
  photos: z.array(StyleFileIn).max(20).default([]),
}).refine((d) => oneMain(d.mockups), { message: "Mark one mockup pattern as main.", path: ["mockups"] })
  .refine((d) => !d.photos.length || oneMain(d.photos), { message: "Mark one real piece photo as main.", path: ["photos"] })
  .refine((d) => d.photos.every((f) => !f.file || docFileOk("piece_photo", f.file.name, f.file.mime)), { message: "Real piece photos: pictures only.", path: ["photos"] })
  .refine((d) => d.mockups.every((f) => !f.file || docFileOk("mockup_pattern", f.file.name, f.file.mime)), { message: "Mockup patterns: PDF or image.", path: ["mockups"] });

/**
 * A global style for one customer (owner 2026-12-08): their own size specs (one main when there are any) and whether
 * it is on for them. It can be on only with a size spec.
 */
export const CustomerStyle = z.object({
  customerId: z.string().uuid(),
  styleId: z.string().uuid(),
  active: z.boolean(),
  specs: z.array(StyleFileIn).max(20),
}).refine((d) => !d.specs.length || oneMain(d.specs), { message: "Mark one size spec as main.", path: ["specs"] })
  .refine((d) => d.specs.every((f) => !f.file || docFileOk("size_chart", f.file.name, f.file.mime)), { message: "Size specs: PDF or image.", path: ["specs"] })
  .refine((d) => !d.active || d.specs.length > 0, { message: "Add a size spec before making it active.", path: ["active"] });

/** A global fabric switched on or off for one customer (owner 2026-12-08). */
export const CustomerFabric = z.object({ customerId: z.string().uuid(), fabricId: z.string().uuid(), active: z.boolean() });

/**
 * Inches (owner 2026-11-24; meters before): empty = not given yet; else a number with up to 4 decimals (owner's
 * measurements come like 22.1727). No upper limit of our own (a flag can be big); the column holds up to 99999.9999 in.
 */
const inches = z.union([z.literal(""), z.string().trim().regex(/^\d{1,5}(\.\d{1,4})?$/, "Width and height: inches, like 18.5 (up to 4 decimals).")])
  .transform((v) => (v === "" ? null : v));

/** Spec 017: one style's Width & Height grid (each panel in each size). */
export const PanelSizes = z.object({
  styleId: z.string().uuid(),
  cells: z.array(z.object({ panel: z.string().min(1).max(60), size: z.string().min(1).max(20), width: inches, height: inches })).max(1200),
});

/** Kilograms (owner 2026-11-25: kg, not grams): empty = not given yet; else a number above 0 with up to 3 decimals, like 0.195. */
const kg = z.union([z.literal(""), z.string().trim().regex(/^\d{1,4}(\.\d{1,3})?$/, "Weight: kg, like 0.195 (up to 3 decimals).")
  .refine((v) => Number(v) > 0, "Weight: more than 0 kg.")]).transform((v) => (v === "" ? null : v));

/** One style's Ready Garment Weight grid: a ready piece per fabric and size (owner 2026-11-25; per fabric 2026-11-28). */
export const GarmentWeights = z.object({
  styleId: z.string().uuid(),
  cells: z.array(z.object({ fabricId: z.string().uuid(), size: z.string().min(1).max(20), kg })).max(2000),
});

/** A price in cents of the row's currency (owner 2026-12-09: $12.50 = 1250); dollars or whole rupees is checked on save. */
const price = z.number().int("Prices have at most 2 decimals.").min(0, "Prices are 0 or more.").max(MAX_PRICE_CENTS, "That price is too high.");
/** One piece of a price row: Product + Style + Fabric (owner 2026-12-09). */
const PricePiece = z.object({
  productId: z.string().uuid("Choose a product."),
  styleId: z.string().uuid("Choose a style."),
  fabric: name(80, "fabric"), // "Polyzone 160 GSM" (the fabric name is up to 60)
});
/** A price row: a single piece, or a kit (a pair: two pieces of one Category); normal price + Oversize prices. */
export const PriceRow = z.object({
  id: z.string().uuid().optional(),
  customerId,
  kind: z.enum(["single", "kit"]),
  currency: z.enum(CURRENCIES),
  pieces: z.array(PricePiece).min(1).max(2),
  price,
  sizePrices: z.array(z.object({ size: z.string().max(10, "A size name is at most 10 letters."), price })).max(20),
}).refine((x) => x.pieces.length === (x.kind === "kit" ? 2 : 1), "A kit has two pieces; a single piece has one.");

/** A customer's rush charge (owner 2026-12-09): flat cents in a currency, or a percent in hundredths; null kind = none. */
export const RushCharge = z.object({
  customerId,
  kind: z.enum(RUSH_KINDS).nullable(),
  value: z.number().int().positive().max(MAX_PRICE_CENTS).nullable(),
  currency: z.enum(CURRENCIES),
}).refine((x) => (x.kind === null) === (x.value === null), "Choose Flat or Percent and its amount.")
  .refine((x) => x.kind !== "percent" || (x.value ?? 0) <= MAX_RUSH_PERCENT, "The percent is at most 100.");

/** Terms to publish: a customer's own, or the company's (customerId null). */
export const Terms = z.object({ customerId: docOwner, body: z.string().trim().min(1, "Terms cannot be empty.").max(20_000) });

export const UploadRequest = z.object({
  customerId: docOwner,
  kind: docKind,
  fileName: z.string().min(1).max(200),
  mime: z.string().max(120),
  size: z.number().int().positive().max(CHART_MAX_BYTES, "Files must be 20 MB or smaller."),
}).refine((r) => fileOk(r.kind, { name: r.fileName, mime: r.mime }), fileMsg);

/** First validation message, for showing in the form. */
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form.";
