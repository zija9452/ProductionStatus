/**
 * Products, company defaults and product cards (spec 011). Pure rules shared by Administration, the mockup wizard
 * and the server.
 */

export type DocRef = {
  id: string; customerId: string | null; categoryId: string | null; active: boolean; sortOrder: number; neckStyle?: string | null;
  /** A style's main mockup pattern / size spec comes first (owner 2026-10-29). */
  isMain?: boolean;
};

/** Order 1, 2, 3… first; an Order left at 0 (not set) goes last. */
const rank = (n: number) => (n > 0 ? n : Number.MAX_SAFE_INTEGER);

const activeFor = <T extends DocRef>(docs: T[], categoryId: string) =>
  docs.filter((d) => d.active && d.categoryId === categoryId)
    .sort((a, b) => Number(!!b.isMain) - Number(!!a.isMain) || rank(a.sortOrder) - rank(b.sortOrder));

const styleOf = (d: DocRef) => (d.neckStyle ?? "").trim().toLowerCase();

/**
 * The size charts shown for a product and style (owner 2026-10-27: each style has its own chart): the customer's own
 * for that style, else the company's for that style, else the customer's own for the whole product, else the
 * company's. Several charts of the first group that has any are all shown.
 */
export function pickDocs<T extends DocRef>(docs: T[], customerId: string, categoryId: string, style = ""): T[] {
  const ok = activeFor(docs, categoryId);
  const want = style.trim().toLowerCase();
  const groups: ((d: T) => boolean)[] = [
    ...(want ? [(d: T) => d.customerId === customerId && styleOf(d) === want, (d: T) => d.customerId === null && styleOf(d) === want] : []),
    (d) => d.customerId === customerId && !styleOf(d),
    (d) => d.customerId === null && !styleOf(d),
  ];
  for (const g of groups) {
    const hits = ok.filter(g);
    if (hits.length) return hits;
  }
  return [];
}

/**
 * The mockup pattern shown for a product and style. Preference: the customer's own for that style, the company's
 * for that style, then the customer's own or the company's picture without a style. A picture of another style is
 * never shown (owner 2026-10-27: V-neck must not show the Round neck pattern).
 */
export function pickDoc<T extends DocRef>(docs: T[], customerId: string, categoryId: string, neckStyle = ""): T | null {
  const ok = activeFor(docs, categoryId);
  const neck = styleOf;
  const want = neckStyle.trim().toLowerCase();
  const tiers: ((d: T) => boolean)[] = [
    ...(want ? [(d: T) => d.customerId === customerId && neck(d) === want, (d: T) => d.customerId === null && neck(d) === want] : []),
    (d) => d.customerId === customerId && !neck(d),
    (d) => d.customerId === null && !neck(d),
    ...(want ? [] : [(d: T) => d.customerId === customerId, (d: T) => d.customerId === null]),
  ];
  for (const t of tiers) {
    const hit = ok.find(t);
    if (hit) return hit;
  }
  return null;
}

export const SAME_AS_MSG = "A product can copy the design of another product that has its own design.";

export type CardLink = { id: string; sameAs: string | null };

/** "Same design as" may point only to another card of the request that has its own design (no self, no chain). */
export function validateSameAs(cards: CardLink[]): string {
  for (const c of cards) {
    if (!c.sameAs) continue;
    const t = cards.find((x) => x.id === c.sameAs);
    if (!t || t.id === c.id || t.sameAs) return SAME_AS_MSG;
  }
  return "";
}

/** Removing a card clears "same as" on the cards that copied it. */
export const clearSameAs = <T extends CardLink>(cards: T[], removedId: string): T[] =>
  cards.filter((c) => c.id !== removedId).map((c) => (c.sameAs === removedId ? { ...c, sameAs: null } : c));

/** Design keys 1, 2, … for cards with their own design, in order; a copying card gets the key of the card it copies. */
export function designKeys(cards: CardLink[]): Record<string, number> {
  const out: Record<string, number> = {};
  let n = 0;
  for (const c of cards) if (!c.sameAs) out[c.id] = ++n;
  for (const c of cards) if (c.sameAs) out[c.id] = out[c.sameAs] ?? ++n;
  return out;
}

/** A size chart table: measurement columns and one row per size. */
export type SizeChart = { unit: "in" | "cm"; columns: string[]; rows: { size: string; values: string[] }[] };

export const CHART_MSG = {
  columns: "Add at least one measurement column.",
  rows: "Add at least one size.",
  size: "Every row needs a size, and sizes can't repeat.",
  values: "Every size needs a value (or leave it empty) for each column, numbers only.",
} as const;

/** A table with no sizes or no values at all means "no table" (the chart is only a picture or file). */
export const isEmptyChart = (c: SizeChart) => !c.rows.length || c.rows.every((r) => r.values.every((v) => !v.trim()));

/** Validates a size chart table; values are numbers like 20 or 20.5, or empty. */
export function validateChart(c: SizeChart): string {
  const cols = c.columns.map((x) => x.trim());
  if (!cols.length || cols.some((x) => !x)) return CHART_MSG.columns;
  if (!c.rows.length) return CHART_MSG.rows;
  const sizes = c.rows.map((r) => r.size.trim().toUpperCase());
  if (sizes.some((s) => !s) || new Set(sizes).size !== sizes.length) return CHART_MSG.size;
  if (c.rows.some((r) => r.values.length !== cols.length || r.values.some((v) => v.trim() !== "" && !/^\d+(\.\d+)?$/.test(v.trim())))) {
    return CHART_MSG.values;
  }
  return "";
}

/** Which part of a product card a customer file belongs to (PDF Step 1 uploads). */
export const FILE_SIDES = ["ideal", "front", "back", "right", "left", "other"] as const;
export type FileSide = (typeof FILE_SIDES)[number];
export const SIDE_LABEL: Record<FileSide, string> = {
  ideal: "Ideal image", front: "Front", back: "Back", right: "Right sleeve", left: "Left sleeve", other: "Other",
};

/** Parts of an article the customer describes, in order; only the front is always open (owner 2026-10-28). */
export const PART_SIDES = ["front", "back", "right", "left", "other"] as const;
export type PartSide = (typeof PART_SIDES)[number];
/** The description field of each part. */
export const PART_FIELD = { front: "frontDesc", back: "backDesc", right: "rightDesc", left: "leftDesc", other: "otherDesc" } as const;

/** An order form's fabric (spec 017): its name (what the order keeps) and GSM. */
export type FabricChoice = { name: string; gsm: number | null };
/** How a fabric is shown to customers and staff (owner 2026-11-24): "Polyzone 160 GSM"; just the name without a GSM. */
export const fabricLabel = (f: FabricChoice) => (f.gsm ? `${f.name} ${f.gsm} GSM` : f.name);
