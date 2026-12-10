/**
 * Fabric use (spec 017, owner 2026-11-24): how many kg of fabric an order takes, from its style's panel widths and
 * heights (inches, Width & Height tab), a cutting margin added to each panel's width and height, and the fabric's GSM.
 *
 *   panel area (in²) = (W + margin W) × (H + margin H)
 *   piece area       = the sum of its panels
 *   m²               = in² × 0.00064516            (1 in = 0.0254 m)
 *   kg               = m² × GSM ÷ 1000
 *
 * "Estimate": orders not through Transfer yet (all their pieces), and every shortfall found at Transfer or later that
 * has not gone through Transfer / Cutting again yet: it needs new fabric, also when its order is already used
 * (owner 2026-11-25). "Consumed": orders through Transfer (Cutting for a line that goes straight to Cutting), plus each
 * such shortfall once it went through Transfer / Cutting again. A shortfall counts only its part's panels, for its
 * pieces (owner 2026-11-24). Pure: shared by the server and the page.
 */

export const IN2_TO_M2 = 0.0254 * 0.0254;

export type Margin = { w: number; h: number };
/** The cutting margin, fixed (owner 2026-11-28: the same everywhere, not chosen on the page). */
export const FABRIC_MARGIN: Margin = { w: 0.5, h: 0.5 };
/** One order line as the calculator needs it: pieces per size, and the style's panels with W × H per size. */
export type FabricLine = {
  sizes: Record<string, number>;
  panels: string[];
  /** size → panel → [width, height] in inches; a missing entry is reported, never guessed. */
  dims: Record<string, Record<string, [number, number]>>;
  /** No style found for the line (an old order, or a style renamed since). */
  noStyle?: boolean;
};
/**
 * A shortfall's redo: its pieces of one size and part (Front, Back, Sleeve, Neck). `done`: it went through Transfer /
 * Cutting again (its fabric is used); else it still needs it (owner 2026-11-25). `foundAt` / `at` / `dept`: where it
 * was found, where it is now and whose mistake, for its own row and panel.
 */
export type FabricRedo = {
  code: string; size: string; part: string; qty: number; done: boolean; foundAt?: string; at?: string; dept?: string;
  /** Its fabric saved when it went through Transfer / Cutting again (spec 018): used as it is. */
  frozenKg?: number;
};
/** `frozenKg`: the order's own fabric saved when it went through Transfer / Cutting (spec 018), used as it is. */
export type FabricOrder = { lines: FabricLine[]; redos: FabricRedo[]; gsm: number | null; frozenKg?: number };
/**
 * `measured`: pieces whose size has widths and heights (the others add nothing). `bySize`: each size's pieces and kg,
 * for the order's breakdown.
 */
export type FabricResult = {
  pieces: number; measured: number; orderKg: number;
  /** Shortfalls redone (through Transfer again): used. */
  redoKg: number;
  /** Shortfalls not through Transfer again yet: still needed (owner 2026-11-25). */
  pendingKg: number; pendingPcs: number;
  /** Used so far: the order's own fabric and its redone shortfalls. */
  kg: number; m2: number; missing: string[];
  bySize: { size: string; qty: number; pieceIn2: number | null; kg: number }[];
  /** Each shortfall counted, with its fabric (owner 2026-11-25: shown one by one in the order's panel). */
  redos: (FabricRedo & { kg: number })[];
};

const key = (s: string) => s.trim().toLowerCase();

/**
 * One name for a size however it is written (owner 2026-11-24: an order sheet says S / M / XL, a style Small / Medium /
 * X-Large): "Small" = "S", "X-Large" = "XL", "XX-Large" = "XXL" = "2XL", "X-Small" = "XS".
 */
export function sizeKey(size: string): string {
  let s = key(size).replace(/[\s_-]+/g, "").replace(/^extra/, "x");
  const words: Record<string, string> = { small: "s", medium: "m", med: "m", large: "l" };
  const m = /^(\d*)(x*)(small|medium|med|large)$/.exec(s);
  if (m) s = `${m[1]}${m[2]}${words[m[3]]}`;
  const xs = /^(x+)(s|l)$/.exec(s);
  if (xs && xs[1].length > 1) s = `${xs[1].length}x${xs[2]}`;
  return s;
}

/** The panel sizes of a size, matched by `sizeKey` ("S" = "Small"). */
const dimsOf = (l: FabricLine, size: string) => {
  const k = Object.keys(l.dims).find((x) => sizeKey(x) === sizeKey(size));
  return k ? l.dims[k] : undefined;
};

export const panelArea = ([w, h]: [number, number], m: Margin) => (w + m.w) * (h + m.h);

/**
 * The panels a shortfall's part redoes: the panel of that name; "Sleeve" one sleeve (a sleeve is redone one at a
 * time); otherwise every panel whose name has the word (Front → Front Left + Front Right).
 */
export function partPanels(part: string, panels: string[]): string[] {
  const p = key(part);
  const exact = panels.filter((x) => key(x) === p);
  if (exact.length) return exact;
  const has = panels.filter((x) => key(x).split(/[^a-z0-9]+/).includes(p));
  return p === "sleeve" ? has.slice(0, 1) : has;
}

/** Square inches of some panels of one size, `qty` times; panels without a W × H go into `missing`. */
function area(l: FabricLine, size: string, panels: string[], qty: number, m: Margin, missing: string[]) {
  const d = dimsOf(l, size);
  if (!d) { missing.push(`size ${size}: no width / height`); return 0; }
  let total = 0;
  for (const p of panels) {
    const wh = d?.[p];
    if (!wh) { missing.push(`${p} · ${size}`); continue; }
    total += panelArea(wh, m) * qty;
  }
  return total;
}

const kgOf = (in2: number, gsm: number) => (in2 * IN2_TO_M2 * gsm) / 1000;
const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;

/** An order's fabric: its pieces' kg and its counted redos' kg (2 decimals), and what could not be measured. */
export function orderFabric(o: FabricOrder, m: Margin): FabricResult {
  const missing: string[] = [];
  let orderIn2 = 0;
  let redoKg = 0;
  let redoIn2 = 0;
  let pendingIn2 = 0;
  let pendingPcs = 0;
  let pieces = 0;
  let measured = 0;
  const bySize: FabricResult["bySize"] = [];
  for (const l of o.lines) {
    if (l.noStyle) { missing.push("style not in the catalog"); continue; }
    for (const [size, qty] of Object.entries(l.sizes)) {
      if (!qty) continue;
      pieces += qty;
      const found = !!dimsOf(l, size);
      if (found) measured += qty;
      const in2 = area(l, size, l.panels, qty, m, missing);
      orderIn2 += in2;
      bySize.push({ size, qty, pieceIn2: found ? in2 / qty : null, kg: round(kgOf(in2, o.gsm ?? 0), 2) });
    }
  }
  const gsm = o.gsm ?? 0;
  const line = o.lines.find((l) => !l.noStyle);
  const redos: FabricResult["redos"] = [];
  for (const r of o.redos) {
    const ps = line ? partPanels(r.part, line.panels) : [];
    if (line && !ps.length) missing.push(`${r.code}: no ${r.part} panel`);
    const in2 = line && ps.length ? area(line, r.size, ps, r.qty, m, missing) : 0;
    const kg = r.done && r.frozenKg !== undefined ? r.frozenKg : round(kgOf(in2, gsm), 2);
    if (r.done) { redoKg += kg; redoIn2 += in2; }
    else { pendingIn2 += in2; pendingPcs += r.qty; }
    redos.push({ ...r, kg });
  }
  if (o.gsm === null) missing.push("fabric has no GSM");
  const orderKg = o.frozenKg ?? round(kgOf(orderIn2, gsm), 2);
  redoKg = round(redoKg, 2);
  return {
    pieces, measured, bySize, orderKg, redoKg, pendingKg: round(kgOf(pendingIn2, gsm), 2), pendingPcs, redos,
    kg: round(orderKg + redoKg, 2), m2: round((orderIn2 + redoIn2) * IN2_TO_M2, 3), missing: [...new Set(missing)],
  };
}

/**
 * The rows of a view (owner 2026-11-25). Estimate: each order not through Transfer yet (its own pieces), and each
 * shortfall waiting to go through Transfer again as its own row (its code, where it is, its pieces and fabric).
 * Consumed: each order through Transfer, used so far (its own fabric and its redone shortfalls).
 */
export type FabricRow<O> = { key: string; o: O; r: FabricResult; sf?: FabricResult["redos"][number]; kg: number; pcs: number; shortfallKg: number };
export function fabricRows<O extends FabricOrder & { id: string; consumed: boolean; printedAt?: string | null }>(orders: O[], m: Margin, view: "estimate" | "consumed"): FabricRow<O>[] {
  return orders.flatMap((o) => {
    const r = orderFabric(o, m);
    // Consumed: through Transfer; or through Printing only (its paper used, its fabric not yet: 0 kg), owner 2026-11-25.
    if (view === "consumed") return o.consumed ? [{ key: o.id, o, r, kg: r.kg, pcs: r.pieces, shortfallKg: r.redoKg }]
      : o.printedAt ? [{ key: o.id, o, r, kg: 0, pcs: r.pieces, shortfallKg: 0 }] : [];
    const own = o.consumed ? [] : [{ key: o.id, o, r, kg: r.orderKg, pcs: r.pieces, shortfallKg: 0 }];
    return [...own, ...r.redos.filter((x) => !x.done).map((sf) => ({ key: `${o.id}:${sf.code}`, o, r, sf, kg: sf.kg, pcs: sf.qty, shortfallKg: sf.kg }))];
  });
}

/** The GSM in a fabric as an order keeps it ("Polyzone 160 GSM" → 160), or null. */
export const gsmOfText = (fabric: string | null) => {
  const m = /(\d{2,4})\s*gsm\b/i.exec(fabric ?? "");
  return m ? Number(m[1]) : null;
};

/** Each fabric's total (owner 2026-11-24, as in garment ERPs): never added across GSMs; the most used first. */
export type FabricTile = { name: string; gsm: number | null; kg: number; pcs: number; orders: number; shortfalls: number; unmeasured: number; customers: number };
export function fabricTiles<O extends { customerId: string; fabric: string; gsm: number | null }>(rows: FabricRow<O>[]): FabricTile[] {
  const acc = new Map<string, FabricTile & { ids: Set<string> }>();
  for (const x of rows) {
    const t = acc.get(x.o.fabric) ?? { name: x.o.fabric, gsm: x.o.gsm, kg: 0, pcs: 0, orders: 0, shortfalls: 0, unmeasured: 0, customers: 0, ids: new Set<string>() };
    t.ids.add(x.o.customerId);
    t.kg += x.kg; t.pcs += x.pcs;
    if (x.sf) t.shortfalls++; else t.orders++;
    // A shortfall row is not measured when its part has no width / height (0 kg).
    t.unmeasured += x.sf ? (x.sf.kg ? 0 : x.sf.qty) : x.r.pieces - x.r.measured;
    acc.set(x.o.fabric, t);
  }
  return [...acc.values()].map(({ ids, ...t }) => ({ ...t, kg: round(t.kg, 2), customers: ids.size })).sort((a, b) => b.kg - a.kg);
}

/**
 * Order numbers typed in a search (owner 2026-11-25: several at once), split by spaces or commas: "1691" means
 * OR-01691 (one starting with a digit gets "OR-" and its number 5 digits, so "5" finds OR-00005). A token matches an order part of
 * that number (OR-01691-1), the part itself, or a name containing it.
 */
export function codeTokens(text: string): { raw: string; code: string }[] {
  return text.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean)
    .map((raw) => ({ raw, code: /^\d/.test(raw) ? `OR-${raw.toUpperCase().replace(/^\d+/, (d) => d.padStart(5, "0"))}` : raw.toUpperCase() }));
}
export const codeMatches = (tokens: { raw: string; code: string }[], codes: string[], title: string) =>
  tokens.some((t) => codes.some((c) => c === t.code || c.startsWith(`${t.code}-`)) || title.toLowerCase().includes(t.raw.toLowerCase()));

/** The last 30 days, today included (owner 2026-11-25: Consumed shows them unless other dates are chosen). */
export function last30Days(today: string): { from: string; to: string } {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 29);
  return { from: d.toISOString().slice(0, 10), to: today };
}
