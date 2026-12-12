import { z } from "zod";
import { FILE_SIDES } from "@/lib/domain/products";
import { MAX_FILE_BYTES, MSG } from "@/lib/domain/request";
import { validShareKey } from "@/lib/storage/share-paths";

const id = z.string().uuid();

export const DraftFile = z.object({
  id: z.string().min(1).max(64),
  provider: z.enum(["cloudinary", "r2", "dev-local"]),
  key: z.string().min(1).max(500),
  name: z.string().min(1).max(200),
  mime: z.string().max(120),
  size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize),
});

/**
 * An order's print file on the office server \\srv-1\F (owner 2026-11-07), written there by the designer's browser:
 * key = its path on the server, name = its path inside the folder the designer picked ("Front/logo.cdr"). No cloud
 * size limit (up to 2 GB a file). Staff only.
 */
export const ShareFile = z.object({
  id: z.string().min(1).max(64),
  provider: z.literal("share"),
  key: z.string().min(1).max(1000).refine(validShareKey, "Bad office server path."),
  name: z.string().min(1).max(400),
  mime: z.string().max(120),
  size: z.number().int().nonnegative().max(2 * 1024 * 1024 * 1024),
  /** The artwork part this file shows (owner 2026-11-16), and unticked = Printing doesn't download it. */
  part: z.string().max(120).nullish(),
  noPrint: z.boolean().optional(),
  /** Where the folder was on the PC that saved it ("E:\"); none = the server (owner 2026-11-16). */
  shareRoot: z.string().max(300).nullish(),
});

/** Spreadsheet files: an order sheet is read in the browser and never stored (owner 2026-12-11). */
export const SHEET_FILE = /\.(xlsx|xlsm|xlsb|xls|xltx|csv|ods)$/i;

export const RequestUpload = z.object({
  requestId: id,
  // No "sheets" since 2026-12-11 (owner): the customer's order Excel is read, never stored, so it can't be uploaded.
  folder: z.enum(["designs", "items"]),
  // Nor as a design or picture: a spreadsheet is refused here whatever the folder (owner 2026-12-11).
  fileName: z.string().min(1).max(200).refine((n) => !SHEET_FILE.test(n.trim()), "Excel files are read, not uploaded. Use Upload Excel on the order."),
  mime: z.string().max(120),
  size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize),
});

/**
 * Everything the wizard sends on submit (spec 011 product cards). Server re-checks the wizard rules with
 * validateMockupStep, the style against the article, and works out design keys and the docs shown.
 */
export const MockupSubmit = z.object({
  id,
  title: z.string().trim().min(1, MSG.title).max(120),
  notes: z.string().trim().max(5000),
  items: z.array(z.object({
    id,
    categoryId: id,
    categoryName: z.string().max(120),
    itemName: z.string().trim().max(40, "Article names are up to 40 characters.").default(""),
    neckStyle: z.string().trim().max(40),
    notes: z.string().trim().max(2000),
    frontDesc: z.string().trim().max(2000),
    backDesc: z.string().trim().max(2000),
    rightDesc: z.string().trim().max(2000).default(""),
    leftDesc: z.string().trim().max(2000).default(""),
    otherDesc: z.string().trim().max(2000).default(""),
    parts: z.array(z.object({ name: z.string().trim().min(1).max(60), desc: z.string().trim().max(2000) })).max(50).default([]),
    sameAs: id.nullable(),
    files: z.array(DraftFile.extend({ side: z.enum(FILE_SIDES), part: z.string().trim().max(60).optional() })).max(100),
  })).min(1, MSG.category).max(50),
  termsAccepted: z.literal(true, { error: MSG.terms }),
});
export type MockupSubmit = z.infer<typeof MockupSubmit>;
/** "+ Add article" (owner 2026-11-06): new articles for one of the customer's mockups; the title is the MR's own. */
export const MockupAdd = MockupSubmit.extend({ code: z.string().min(1).max(20), title: z.string().max(120).default("") });

/** Everything the order wizard sends on submit. Server re-checks rules with validateOrderStep. */
export const OrderSubmit = z.object({
  id,
  kind: z.enum(["new", "addon"]),
  rush: z.boolean(),
  notes: z.string().trim().max(5000),
  picks: z.array(z.object({
    code: z.string().min(1).max(20),
    categories: z.array(z.object({
      itemId: id, categoryName: z.string().max(80), fabric: z.string().trim().max(80), colorType: z.enum(["normal", "neon"]).optional(), sheetNo: z.number().int().min(1).max(20),
      // Old design articles: the product, the customer's pictures and a note.
      orderNote: z.string().trim().max(2000).optional(),
      categoryId: id.optional(), note: z.string().trim().max(2000).optional(), team: z.string().trim().max(120).optional(), files: z.array(DraftFile).max(20).optional(),
      style: z.string().trim().max(40).optional(),
    })).min(1).max(50),
    // Names & numbers only (owner 2026-10-28: no "Sizes only"): an uploaded file or the wizard's form.
    sheets: z.array(z.object({
      no: z.number().int().min(1).max(20), mode: z.literal("sheet"), fileName: z.string().max(200).optional(), entry: z.literal("form").optional(),
      /** The uploaded Excel itself, kept as the customer sent it (owner 2026-11-06). */
      original: DraftFile.optional(),
      // Room for a customer's long cells (owner 2026-11-10: saved exactly as the file); "Colors" is the CMYK sheet.
      sheet: z.object({
        headers: z.array(z.string().max(200)).max(60), rows: z.array(z.record(z.string().max(200), z.string().max(1000))).max(2000),
        colors: z.array(z.array(z.string().max(200)).max(30)).max(30).optional(),
        exact: z.object({
          headers: z.array(z.string().max(200)).max(80), rows: z.array(z.array(z.string().max(1000)).max(80)).max(2000),
          top: z.array(z.string().max(1000)).max(80).optional(),
          sections: z.array(z.object({
            at: z.number().int().min(0).max(2000), title: z.array(z.string().max(1000)).max(80).optional(), header: z.array(z.string().max(200)).max(80).optional(),
          })).max(200).optional(),
        }).optional(),
      }).nullable(),
    })).min(1).max(20),
  })).min(1).max(20),
  termsAccepted: z.literal(true, { error: "Please agree to the Terms & Conditions to place your order." }),
});
export type OrderSubmit = z.infer<typeof OrderSubmit>;

/** Admin's "+ Add Order" (owner 2026-11-14): the customer's order wizard for a chosen customer, plus Admin's own fields. */
export const AdminOrderSubmit = OrderSubmit.extend({
  customerId: id,
  termsAccepted: z.boolean().optional(),
  neededBy: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the deadline date.").nullable(),
  compensation: z.enum(["none", "redo", "missing", "discounted"]),
  discountType: z.enum(["percentage", "flat"]).nullable(),
  discount: z.number().min(0).max(10_000_000).nullable(),
}).superRefine((d, ctx) => {
  if (d.compensation !== "discounted") return;
  if (!d.discountType) ctx.addIssue({ code: "custom", message: "Choose Percentage or Flat Amount." });
  else if (d.discount == null || d.discount <= 0) ctx.addIssue({ code: "custom", message: "Write the discount." });
  else if (d.discountType === "percentage" && d.discount > 100) ctx.addIssue({ code: "custom", message: "A percentage discount can't be more than 100." });
});
export type AdminOrderSubmit = z.infer<typeof AdminOrderSubmit>;

/** A list page request from the browser (scroll, search, Mockups/Orders chip). */
export const ListPageInput = z.object({
  q: z.string().max(100).optional(),
  type: z.enum(["mockup", "order"]).optional(),
  /** 014: only order parts on hold. */
  hold: z.boolean().optional(),
  /** true: only orders in a running test print; false: only orders not in one (the Orders chip). Rush: Rush or Normal. */
  tp: z.boolean().optional(),
  /** Spec 016: the "On confirmation" chip. */
  conf: z.boolean().optional(),
  rush: z.boolean().optional(),
  offset: z.number().int().min(0).max(1_000_000).optional(),
  /** Spec 020: the customer's Sample request list (true), or their mockups / orders without samples (false). */
  sample: z.boolean().optional(),
});

/**
 * Spec 020 (owner 2026-12-12): a sample request is only reference pictures and one free text box, no articles.
 * `customerId` only when Admin sends it for a customer.
 */
export const SampleSubmit = z.object({
  id,
  notes: z.string().trim().max(5000),
  files: z.array(DraftFile).max(50),
  customerId: id.optional(),
});
export type SampleSubmit = z.infer<typeof SampleSubmit>;
