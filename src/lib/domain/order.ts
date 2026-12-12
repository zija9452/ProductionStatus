/** Order wizard rules (prototype `odValidate`, spec 005). Pure: shared by the wizard and the submit action. */
import { badQtyRow, hasDummyRows, MAX_SHEET_ROWS, SHEET_MSG, sheetSizes, totalPieces, type SheetInput } from "./sheet";

export type OrderKind = "new" | "addon";

/** A picture the customer uploaded for an old design. */
export type OldFile = { id: string; provider: "cloudinary" | "r2" | "dev-local"; key: string; name: string; mime: string; size: number };

/**
 * `label`: the article as the customer named it ("Jersey · Home"), shown in the wizard only. Old design articles
 * (owner 2026-10-28: made before the portal, no approved mockup) carry their product, pictures and note.
 */
export type PickCategory = {
  itemId: string; categoryName: string; fabric: string; sheetNo: number; label?: string;
  categoryId?: string; files?: OldFile[]; note?: string;
  /** Print colours (owner 2026-11-11): normal (default) or neon. */
  colorType?: "normal" | "neon";
  /** The customer's note for this article's part only (owner 2026-11-12: each part has its own note). */
  orderNote?: string;
  /** Old design: the team it was made for (owner 2026-11-11), the order's title. */
  team?: string;
  /** Old design: the product's style (owner 2026-11-24: category → article → style, from the catalog). */
  style?: string;
};

/** An article an old design can be (spec 017): from the catalog, with its category and styles. */
export type OldDesignProduct = { id: string; label: string; group: string; styles: string[] };
/** The customer's uploaded Excel itself (owner 2026-11-06), kept with the order as they sent it. */
export type OriginalFile = { id: string; provider: "cloudinary" | "r2" | "dev-local"; key: string; name: string; mime: string; size: number };
export type Pick = { code: string; categories: PickCategory[]; sheets: (SheetInput & { no: number; fileName?: string; original?: OriginalFile })[] };
/** `rush`: the deadline, Rush or Normal (owner 2026-11-10: no date picker). */
export type OrderDraft = { id: string; kind: OrderKind | null; picks: Pick[]; rush: boolean; notes: string };

export const ORDER_STEPS = ["Order type", "Choose mockups", "Fabric & order sheet", "Review"] as const;

/** The pick holding old designs (owner 2026-10-28): articles from before the portal, with the customer's pictures. */
export const OLD_DESIGN = "OLD";
/** "Normal" or "Neon/Fluorescent" colours (owner 2026-11-11; name 2026-12-11); orders before then are normal. */
export const colorLabel = (t: string | null | undefined) => (t === "neon" ? "Neon/Fluorescent" : "Normal");
/** How a pick or an order line's mockup is named to people. */
export const pickName = (code: string | null) => (code === OLD_DESIGN ? "Old design" : code ?? "");

export const ORDER_MSG = {
  kind: "Choose New order or Add-on.",
  pick: "Select at least one article.",
  terms: "Please agree to the Terms & Conditions to place your order.",
} as const;


/** Error for wizard step (0 type, 1 mockups, 2 fabric & sheets, 3 review), or "". Checks all earlier steps too. */
export function validateOrderStep(d: OrderDraft, step: number, termsAccepted = false): string {
  if (!d.kind) return ORDER_MSG.kind;
  if (step >= 1 && d.picks.length === 0) return ORDER_MSG.pick;
  if (step >= 1) {
    const bare = d.picks.find((p) => p.code === OLD_DESIGN)?.categories.find((c) => !c.files?.length);
    if (bare) return `Old design: add a picture for ${bare.categoryName}.`;
    const noTeam = d.picks.find((p) => p.code === OLD_DESIGN)?.categories.find((c) => !c.team?.trim());
    if (noTeam) return `Old design: write the team name for ${noTeam.categoryName} (remove it and add it again).`;
  }
  if (step >= 2) {
    for (const p of d.picks) {
      const name = pickName(p.code);
      const miss = p.categories.find((c) => !c.fabric);
      if (miss) return `${name}: choose a fabric for ${miss.categoryName}.`;
      for (const c of p.categories) {
        const s = p.sheets.find((x) => x.no === c.sheetNo);
        if (!s) return `${name}: choose a sheet for ${c.categoryName}.`;
        // One sheet per article (owner 2026-11-06): the message names the article, not a sheet number.
        const sheetName = p.sheets.length > 1 ? ` (${c.label ?? c.categoryName})` : "";
        // The form: every row is a piece, so each needs its size.
        const noSize = s.mode === "sheet" && s.entry === "form" ? (s.sheet?.rows ?? []).findIndex((r) => !r.Size) : -1;
        if (noSize >= 0) return `${name}: choose the size on row ${noSize + 1}${sheetName}.`;
        // Checked again on submit (the server runs these rules too).
        if (s.mode === "sheet" && s.sheet && hasDummyRows(s.sheet.rows)) return `${name}: ${SHEET_MSG.dummy}`;
        // The form: every row needs its Qty, also rows begun before the Qty box existed (owner 2026-10-28).
        const badQty = s.mode === "sheet" && s.sheet
          ? s.entry === "form" ? s.sheet.rows.findIndex((r) => !r.Qty?.trim() || badQtyRow([r])) + 1 : badQtyRow(s.sheet.rows)
          : 0;
        if (badQty) return `${name}: ${SHEET_MSG.qty(badQty)}${sheetName}`;
        if (totalPieces(sheetSizes(s)) > MAX_SHEET_ROWS) return `${name}: ${SHEET_MSG.tooMany}${sheetName}`;
        if (!totalPieces(sheetSizes(s))) return `${name}: ${s.mode === "sheet" && s.entry === "form" ? "fill at least one row" : s.mode === "sheet" ? "upload the order sheet" : "enter at least one size"}${sheetName}.`;
      }
    }
  }
  if (step >= 3 && !termsAccepted) return ORDER_MSG.terms;
  return "";
}

/** Pieces per size for a category (from its sheet). */
export function categorySizes(p: Pick, c: PickCategory): Record<string, number> {
  const s = p.sheets.find((x) => x.no === c.sheetNo);
  return s ? sheetSizes(s) : {};
}

/** Adds Sheet n+1 (sizes mode until a file is chosen). */
export const addSheet = (p: Pick): Pick => ({ ...p, sheets: [...p.sheets, { no: p.sheets.length + 1, mode: "sheet", sheet: null }] });

/**
 * Every article has its own order sheet (owner 2026-11-06: one rule, no choice; article = sheet = sub-order later).
 * Sheet n is article n's; an article keeps a sheet it had alone, an article that shared one starts empty.
 */
export function sheetPerArticle(p: Pick): Pick {
  const taken = new Set<number>();
  const sheets = p.categories.map((c, i) => {
    const had = p.sheets.find((s) => s.no === c.sheetNo);
    const mine = had && !taken.has(had.no) ? had : null;
    if (had) taken.add(had.no);
    return mine ? { ...mine, no: i + 1 } : { no: i + 1, mode: "sheet" as const, sheet: null };
  });
  return { ...p, sheets: sheets.length ? sheets : p.sheets.slice(0, 1), categories: p.categories.map((c, i) => ({ ...c, sheetNo: i + 1 })) };
}

/** Removes a sheet (never the last), renumbers, and moves its categories to Sheet 1. */
export function removeSheet(p: Pick, no: number): Pick {
  if (p.sheets.length <= 1) return p;
  const kept = p.sheets.filter((s) => s.no !== no);
  const map = new Map(kept.map((s, i) => [s.no, i + 1]));
  return {
    ...p,
    sheets: kept.map((s, i) => ({ ...s, no: i + 1 })),
    categories: p.categories.map((c) => ({ ...c, sheetNo: c.sheetNo === no ? 1 : map.get(c.sheetNo) ?? 1 })),
  };
}

/** Order title like the prototype: mockup titles joined with " + ", plus " · add-on". */
export const orderTitle = (titles: string[], kind: OrderKind) => titles.join(" + ") + (kind === "addon" ? " · add-on" : "");

/**
 * Who prints an order's job sheet for production (owner 2026-11-13): the whole filing team (Incharge, Designers,
 * Checker; the Checker usually does it). Not Admin (owner 2026-11-20: not their work).
 */
export const mayPrintJobSheet = (role: string, department: string | null) =>
  department === "filing" && ["incharge", "designer", "checker"].includes(role);
