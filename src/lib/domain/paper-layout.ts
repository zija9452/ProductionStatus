/**
 * Printing paper (owner 2026-11-25): how many metres of a sublimation paper roll an order's panels take. Every panel
 * (its width × height, inches, from the Width & Height tab, no cutting margin) is laid on the roll, turned 90° when that
 * fits better, with 0.5" between panels and 0.5" from every edge of the roll (owner 2026-11-25). The layout is the
 * DTF one of EuropeanSports (lib/dtfLayout.ts packPrints): MaxRects, bottom-left, tried in a few orders. Pure, so it is tested.
 */
import { partPanels, sizeKey, type FabricLine, type FabricRedo } from "@/lib/domain/fabric-use";

/** Between two panels, and from each edge of the roll (inches). */
export const PAPER_GAP_IN = 0.5;
export const IN_PER_M = 39.37;
/** Over this many panels the layout is not worked out (a safety cap; ~600 pieces of 5 panels). */
export const MAX_PANELS = 3000;

export type Panel = { w: number; h: number; label: string };
/** One panel on the roll: its size as it lies (turned: width and height swapped), top-left corner in inches from the roll's corner. */
export type Placed = Panel & { x: number; y: number; turned: boolean };
export type Layout = { width: number; lengthIn: number; m: number; placed: Placed[] };

const EPS = 1e-9;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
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

type Item = Panel & { pw: number; ph: number };
type Rect = { x: number; y: number; w: number; h: number };

/**
 * The DTF packer (EuropeanSports lib/dtfLayout.ts packPrints): each panel in turn as high up the roll as it fits, then
 * as far left (MaxRects, bottom-left), turned 90° when that fits better. The gap is added to each panel and the usable
 * width (the roll less an edge each side) is treated as one gap wider, so the last panel in a line needs no gap after it.
 */
function pack(list: Item[], usable: number, gap: number): Placed[] | null {
  let free: Rect[] = [{ x: 0, y: 0, w: usable + gap, h: 1e7 }];
  const placed: Placed[] = [];
  for (const it of list) {
    let best: (Rect & { turned: boolean; s1: number; s2: number }) | null = null;
    const ways: [number, number, boolean][] = it.pw === it.ph ? [[it.pw, it.ph, false]] : [[it.pw, it.ph, false], [it.ph, it.pw, true]];
    for (const f of free) {
      for (const [w, h, turned] of ways) {
        if (w > f.w + EPS || h > f.h + EPS) continue;
        const s1 = f.y + h, s2 = f.x;
        if (!best || s1 < best.s1 - EPS || (Math.abs(s1 - best.s1) <= EPS && s2 < best.s2)) best = { x: f.x, y: f.y, w, h, turned, s1, s2 };
      }
    }
    if (!best) return null;
    const r: Rect = { x: best.x, y: best.y, w: best.w, h: best.h };
    placed.push({ label: it.label, w: r3(r.w - gap), h: r3(r.h - gap), x: r3(r.x + gap), y: r3(r.y + gap), turned: best.turned });
    // Split every free space the new panel overlaps into the parts left around it.
    const next: Rect[] = [];
    for (const f of free) {
      if (r.x >= f.x + f.w - EPS || r.x + r.w <= f.x + EPS || r.y >= f.y + f.h - EPS || r.y + r.h <= f.y + EPS) { next.push(f); continue; }
      if (r.x > f.x + EPS) next.push({ x: f.x, y: f.y, w: r.x - f.x, h: f.h });
      if (r.x + r.w < f.x + f.w - EPS) next.push({ x: r.x + r.w, y: f.y, w: f.x + f.w - (r.x + r.w), h: f.h });
      if (r.y > f.y + EPS) next.push({ x: f.x, y: f.y, w: f.w, h: r.y - f.y });
      if (r.y + r.h < f.y + f.h - EPS) next.push({ x: f.x, y: r.y + r.h, w: f.w, h: f.y + f.h - (r.y + r.h) });
    }
    // Drop spaces that sit fully inside another one.
    free = next.filter((a, i) => !next.some((b, j) => j !== i &&
      a.x >= b.x - EPS && a.y >= b.y - EPS && a.x + a.w <= b.x + b.w + EPS && a.y + a.h <= b.y + b.h + EPS &&
      (j < i || a.x !== b.x || a.y !== b.y || a.w !== b.w || a.h !== b.h)));
  }
  return placed;
}

/** Orders to try the panels in: the DTF one (longest side, then area) first, then a few more. */
const ORDERS: ((a: Item, b: Item) => number)[] = [
  (a, b) => Math.max(b.pw, b.ph) - Math.max(a.pw, a.ph) || b.pw * b.ph - a.pw * a.ph,
  (a, b) => b.pw * b.ph - a.pw * a.ph,
  (a, b) => b.ph - a.ph || b.pw - a.pw,
  (a, b) => b.pw - a.pw || b.ph - a.ph,
  (a, b) => Math.min(b.pw, b.ph) - Math.min(a.pw, a.ph) || b.pw * b.ph - a.pw * a.ph,
  (a, b) => b.pw + b.ph - (a.pw + a.ph),
];

/**
 * Lays the panels on a roll `width` inches wide: the packer run with each order above, the shortest roll kept (the
 * same panels always give the same answer). The length counts the top and bottom edges. Null when a panel is wider
 * than the roll even turned.
 */
export function layOut(panels: Panel[], width: number, gap = PAPER_GAP_IN): Layout | null {
  if (!panels.length) return { width, lengthIn: 0, m: 0, placed: [] };
  const usable = width - 2 * gap;
  if (usable <= 0 || panels.length > MAX_PANELS) return null;
  const items: Item[] = panels.map((p) => ({ ...p, pw: p.w + gap, ph: p.h + gap }));
  let best: { placed: Placed[]; lengthIn: number } | null = null;
  const tryList = (list: Item[]) => {
    const placed = pack(list, usable, gap);
    if (!placed) return false;
    const lengthIn = r3(Math.max(...placed.map((p) => p.y + p.h)) + gap);
    if (!best || lengthIn < best.lengthIn - EPS) best = { placed, lengthIn };
    return true;
  };
  for (const order of ORDERS) if (!tryList([...items].sort(order))) return null;
  return { width, lengthIn: best!.lengthIn, m: round2(best!.lengthIn / IN_PER_M), placed: best!.placed };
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
