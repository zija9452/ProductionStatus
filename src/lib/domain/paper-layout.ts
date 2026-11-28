/**
 * Printing paper (owner 2026-11-28): how many metres of a sublimation paper roll an order's panels take, worked out
 * simply, like the fabric: no layout on the roll. Every panel (its width × height, inches, from the Width & Height tab,
 * no cutting margin) gets 0.5" more on its width and its height (0.5" between two panels), the areas are added up, and
 * the area over the roll's width is the length. No wastage is added, as in the fabric (owner 2026-11-28).
 *
 *   length (in) = Σ (W + 0.5) × (H + 0.5) ÷ roll width
 *   metres      = length ÷ 39.37
 *
 * Pure, so it is tested.
 */
import { partPanels, sizeKey, type FabricLine, type FabricRedo } from "@/lib/domain/fabric-use";

/** Between two panels (inches), added to each panel's width and height. */
export const PAPER_GAP_IN = 0.5;
export const IN_PER_M = 39.37;

export type Panel = { w: number; h: number; label: string };

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** The roll width in a paper size's name ("64X400" → 64, "60 x 200" → 60), or null. */
export function rollWidthOf(size: string): number | null {
  const m = /^\s*(\d+(?:\.\d+)?)/.exec(size);
  const w = m ? Number(m[1]) : NaN;
  return w > 0 ? w : null;
}

/** A print run's paper in metres: "m" as it is, "sqft" over the roll's width (owner 2026-11-25). */
export function printedMetres(size: string | null, unit: string | null, rollWidthIn: number | null): number | null {
  const n = Number(size);
  if (!size || !(n > 0)) return null;
  if (unit === "sqft") return rollWidthIn ? (n * 144) / rollWidthIn / IN_PER_M : null;
  return n;
}

/**
 * The metres some panels take on a roll `width` inches wide (owner 2026-11-28): their areas with the gap, over the
 * width. Null when a panel is wider than the roll even turned; 0 for no panels.
 */
export function paperMetres(panels: Panel[], width: number, gap = PAPER_GAP_IN): number | null {
  if (!panels.length) return 0;
  if (!(width > 0) || panels.some((p) => Math.min(p.w, p.h) > width)) return null;
  const in2 = panels.reduce((a, p) => a + (p.w + gap) * (p.h + gap), 0);
  return round2(in2 / width / IN_PER_M);
}

/** The panels of one size of a line, matched by `sizeKey` ("S" = "Small"); those without a W × H are left out. */
function panelsOf(l: FabricLine, size: string, names: string[], qty: number): Panel[] {
  const k = Object.keys(l.dims).find((x) => sizeKey(x) === sizeKey(size));
  const d = k ? l.dims[k] : undefined;
  if (!d) return [];
  const out: Panel[] = [];
  for (let i = 0; i < qty; i++) for (const n of names) if (d[n]) out.push({ w: d[n][0], h: d[n][1], label: `${size} ${n}` });
  return out;
}

/** Every panel of an order's pieces (all its lines, every size). */
export const orderPanels = (lines: FabricLine[]): Panel[] =>
  lines.filter((l) => !l.noStyle).flatMap((l) => Object.entries(l.sizes).flatMap(([size, qty]) => (qty ? panelsOf(l, size, l.panels, qty) : [])));

/** A shortfall's panels: only its part (Front, Sleeve…) for its pieces, as in the fabric (owner 2026-11-24). */
export function redoPanels(lines: FabricLine[], r: Pick<FabricRedo, "size" | "part" | "qty">): Panel[] {
  const l = lines.find((x) => !x.noStyle);
  return l ? panelsOf(l, r.size, partPanels(r.part, l.panels), r.qty) : [];
}


/** Metres per roll width (inches); null when a panel does not fit that roll. */
export type PaperByWidth = Record<number, number | null>;
/** What Printing wrote it used (test prints left out), in metres, and the roll's width (the first run's). */
export type PaperUsed = { m: number; width: number | null };
/**
 * An order part's printing paper (owner 2026-11-25): worked out on the server for every roll width (the order's own
 * panels and each shortfall's part), and what Printing wrote it used.
 */
export type OrderPaper = {
  est: PaperByWidth; redoEst: Record<string, PaperByWidth>; used: PaperUsed | null; redoUsed: Record<string, PaperUsed>;
  /** Through Printing: its paper is used, so Estimate needs none for it (owner 2026-11-25). */
  printed: boolean;
};

/**
 * What a Fabric use row shows of the paper (owner 2026-11-25). Estimate: an order's own panels, or a waiting
 * shortfall's part, on each roll. Consumed: what Printing wrote (the order's runs and every shortfall printed again,
 * test prints left out) beside the estimate on the roll it used (each shortfall on its own run's roll); `diff` is
 * used − estimate. Null figures: no print run, or panels not measured / not fitting.
 */
export type PaperRow = {
  byWidth: PaperByWidth; width: number | null; est: number | null; used: number | null; diff: number | null;
  /** Estimate: already printed (the order, or the shortfall printed again), no paper needed (owner 2026-11-25). */
  printed: boolean;
};
export function paperRow(p: OrderPaper, sfCode: string | undefined, view: "estimate" | "consumed"): PaperRow {
  if (view === "estimate") {
    // Paper counts until Printing, fabric until Transfer (owner 2026-11-25): a printed one needs no paper.
    const printed = sfCode ? !!p.redoUsed[sfCode] : p.printed;
    return { byWidth: printed ? {} : (sfCode ? p.redoEst[sfCode] : p.est) ?? {}, width: null, est: null, used: null, diff: null, printed };
  }
  const width = p.used?.width ?? null;
  const redos = Object.entries(p.redoUsed);
  const used = p.used || redos.length ? round2((p.used?.m ?? 0) + redos.reduce((a, [, u]) => a + u.m, 0)) : null;
  const parts = [...(p.used && width ? [p.est[width] ?? null] : []), ...redos.map(([code, u]) => { const w = u.width ?? width; return w ? p.redoEst[code]?.[w] ?? null : null; })];
  const est = parts.length && parts.every((x) => x !== null) ? round2(parts.reduce((a: number, x) => a + x!, 0)) : null;
  return { byWidth: p.est, width, est, used, diff: est !== null && used !== null ? round2(used - est) : null, printed: p.printed };
}

/**
 * The paper total of some rows (owner 2026-11-25). Estimate: per roll width. Consumed: used and estimated over the rows
 * that have both (so the difference is like for like), and how many rows have no figure to compare.
 */
export type PaperTotal = { byWidth: Record<number, number>; used: number; est: number; diff: number; open: number };
export function paperTotal(rows: PaperRow[]): PaperTotal {
  const byWidth: Record<number, number> = {};
  let used = 0, est = 0, open = 0;
  for (const r of rows) {
    for (const [w, m] of Object.entries(r.byWidth)) if (m !== null) byWidth[Number(w)] = round2((byWidth[Number(w)] ?? 0) + m);
    if (r.used !== null && r.est !== null) { used += r.used; est += r.est; } else open++;
  }
  return { byWidth, used: round2(used), est: round2(est), diff: round2(used - est), open };
}
