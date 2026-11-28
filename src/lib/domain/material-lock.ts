/**
 * Order material lock (spec 018, owner 2026-11-28). Until an order goes through Printing (or Transfer / Cutting for a
 * line not printed) its panel sizes follow its style live. The first time it goes through, the style's panels and
 * W × H per size are copied into the order and used from then on: a later style edit does not move it. Cells still empty
 * then stay empty ("not measured") until Admin fetches them from the style on that order (owner 2026-11-28: never by
 * itself; fill-only, a copied value never changes), or takes all its sizes again to fix a mistake. The paper metres (at
 * Printing) and fabric kg (at Transfer / Cutting) are saved too, for the order and for each shortfall redo, so Consumed
 * stays as it was on the day. A figure saved while sizes were missing is worked out again only when a gap is fetched. Pure.
 */
import { FABRIC_MARGIN, orderFabric, partPanels, sizeKey, type FabricLine, type FabricRedo, type Margin } from "@/lib/domain/fabric-use";
import { orderPanels, paperMetres, redoPanels, type PaperByWidth } from "@/lib/domain/paper-layout";

/** One order line's copy: its panels and W × H per size; null when its style was not found at lock time. */
export type LockedLine = { panels: string[]; dims: FabricLine["dims"] } | null;
/** Saved paper: metres per roll width; `missing`: some sizes had no width / height. */
export type PaperSaved = { byWidth: PaperByWidth; missing: boolean };
/** Saved fabric: kg, with the margin and GSM used. */
export type FabricSaved = { kg: number; margin: Margin; gsm: number | null; missing: boolean };
export type RedoSaved = { paper?: PaperSaved; fabric?: FabricSaved };
export type Material = { lines: LockedLine[]; paper: PaperSaved | null; fabric: FabricSaved | null; redo: Record<string, RedoSaved> };

export type SettleRedo = Pick<FabricRedo, "code" | "size" | "part" | "qty"> & { printed: boolean; done: boolean };
export type SettleInput = {
  /** The order's lines as the style gives them today. */
  live: FabricLine[];
  /** Through Printing (paper used) / through Transfer or Cutting (fabric used). */
  printed: boolean; consumed: boolean;
  redos: SettleRedo[];
  /** Roll widths to save paper for (Administration's, and the one Printing used). */
  widths: number[];
  gsm: number | null;
};
export type Settled = { lines: FabricLine[]; material: Material | null; changed: boolean; filled: string[] };
/** Admin on one order (owner 2026-11-28): fetch the empty cells from the style, or take every size again. */
export type Fetch = "missing" | "all";

const copyDims = (d: FabricLine["dims"]) => Object.fromEntries(Object.entries(d).map(([s, ps]) => [s, Object.fromEntries(Object.entries(ps).map(([p, wh]) => [p, [wh[0], wh[1]] as [number, number]]))]));
const lockOf = (l: FabricLine): LockedLine => (l.noStyle ? null : { panels: [...l.panels], dims: copyDims(l.dims) });
const dimsKey = (dims: FabricLine["dims"], size: string) => Object.keys(dims).find((x) => sizeKey(x) === sizeKey(size));

/** Fill the empty cells of a copy from the live line (its own panels only); what was filled, as "Front · S". */
function fill(lock: NonNullable<LockedLine>, live: FabricLine, filled: string[]): NonNullable<LockedLine> {
  if (live.noStyle) return lock;
  const dims = copyDims(lock.dims);
  for (const [size, cells] of Object.entries(live.dims)) {
    const k = dimsKey(dims, size) ?? size;
    for (const p of lock.panels) {
      if (!cells[p] || dims[k]?.[p]) continue;
      (dims[k] ??= {})[p] = [cells[p][0], cells[p][1]];
      filled.push(`${p} · ${k}`);
    }
  }
  return { panels: lock.panels, dims };
}

/** The lines to work with: the order's pieces (live) with the copy's panels and sizes. */
const linesOf = (live: FabricLine[], locked: LockedLine[]): FabricLine[] =>
  live.map((l, i) => { const c = locked[i]; return c ? { sizes: l.sizes, panels: c.panels, dims: c.dims } : { ...l, dims: {}, panels: [], noStyle: true }; });

/** Some piece has a size or panel with no width / height (or no style). */
export function hasGaps(lines: FabricLine[], only?: Pick<FabricRedo, "size" | "part">): boolean {
  if (only) {
    const l = lines.find((x) => !x.noStyle);
    if (!l) return true;
    const k = dimsKey(l.dims, only.size);
    const ps = partPanels(only.part, l.panels);
    return !k || !ps.length || ps.some((p) => !l.dims[k][p]);
  }
  return lines.some((l) => l.noStyle || Object.entries(l.sizes).some(([s, q]) => {
    if (!q) return false;
    const k = dimsKey(l.dims, s);
    return !k || l.panels.some((p) => !l.dims[k][p]);
  }));
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const paperOf = (lines: FabricLine[], widths: number[], missing: boolean, redo?: SettleRedo): PaperSaved => {
  const panels = redo ? redoPanels(lines, redo) : orderPanels(lines);
  return { byWidth: Object.fromEntries(widths.map((w) => [w, paperMetres(panels, w)])), missing };
};
const fabricOf = (lines: FabricLine[], gsm: number | null, missing: boolean, redo?: SettleRedo): FabricSaved => {
  const r = orderFabric({ lines, redos: redo ? [{ ...redo, done: true }] : [], gsm }, FABRIC_MARGIN);
  return { kg: r2(redo ? r.redos[0].kg : r.orderKg), margin: { ...FABRIC_MARGIN }, gsm, missing: missing || gsm === null };
};
/** Saved paper with any roll width it lacks added (the others kept as saved). */
function addWidths(p: PaperSaved, lines: FabricLine[], widths: number[], redo?: SettleRedo): PaperSaved {
  const lacking = widths.filter((w) => !(w in p.byWidth));
  if (!lacking.length) return p;
  return { ...p, byWidth: { ...p.byWidth, ...paperOf(lines, lacking, p.missing, redo).byWidth } };
}

/**
 * The lines to use and the row to save for one order (spec 018). `changed`: the row must be written. The same input
 * always gives the same row, so settling again changes nothing (FR-012).
 */
export function settleMaterial(prev: Material | null, x: SettleInput, fetch?: Fetch): Settled {
  // Taking every size again starts over: copied and worked out as on the first time through.
  if (fetch === "all") prev = null;
  if (!prev && !x.printed && !x.consumed) return { lines: x.live, material: null, changed: false, filled: [] };
  const filled: string[] = [];
  const locked: LockedLine[] = x.live.map((l, i) => {
    if (!prev) return lockOf(l);
    const c = prev.lines[i];
    // A line whose style was not found when copied: taken when fetched and the style is there now.
    if (c === undefined || c === null) {
      if (fetch !== "missing" || l.noStyle) return c ?? null;
      filled.push(`line ${i + 1}`);
      return lockOf(l);
    }
    return fetch === "missing" ? fill(c, l, filled) : c;
  });
  const lines = linesOf(x.live, locked);
  const gaps = hasGaps(lines);
  const again = filled.length > 0;

  let paper = prev?.paper ?? null;
  if (x.printed) paper = !paper || (paper.missing && again) ? paperOf(lines, x.widths, gaps) : addWidths(paper, lines, x.widths);
  let fabric = prev?.fabric ?? null;
  if (x.consumed && (!fabric || (fabric.missing && (again || (fabric.gsm === null && x.gsm !== null))))) fabric = fabricOf(lines, x.gsm, gaps);

  const redo: Record<string, RedoSaved> = { ...(prev?.redo ?? {}) };
  for (const r of x.redos) {
    const was = redo[r.code] ?? {};
    const rGaps = hasGaps(lines, r);
    const next: RedoSaved = { ...was };
    if (r.printed) next.paper = !was.paper || (was.paper.missing && again) ? paperOf(lines, x.widths, rGaps, r) : addWidths(was.paper, lines, x.widths, r);
    if (r.done && (!was.fabric || (was.fabric.missing && (again || (was.fabric.gsm === null && x.gsm !== null))))) next.fabric = fabricOf(lines, x.gsm, rGaps, r);
    if (next.paper || next.fabric) redo[r.code] = next;
  }

  const material: Material = { lines: locked, paper, fabric, redo };
  return { lines, material, changed: !prev || JSON.stringify(prev) !== JSON.stringify(material), filled };
}

const wh = (v: [number, number] | undefined) => (v ? `${v[0]} × ${v[1]}` : "–");
/** What "Take sizes from the style again" changes, one cell a line: "Front · Small: 2 × 31.5 → 22 × 31.5". */
export function sizesDiff(old: LockedLine[], next: LockedLine[]): string[] {
  const out: string[] = [];
  const n = Math.max(old.length, next.length);
  for (let i = 0; i < n; i++) {
    const a = old[i]?.dims ?? {}, b = next[i]?.dims ?? {};
    const sizes = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    const panels = [...new Set([...(old[i]?.panels ?? []), ...(next[i]?.panels ?? [])])];
    for (const s of sizes) for (const p of panels) {
      const x = a[s]?.[p], y = b[s]?.[p];
      if (wh(x) !== wh(y)) out.push(`${p} · ${s}: ${wh(x)} → ${wh(y)}`);
    }
  }
  return out;
}
