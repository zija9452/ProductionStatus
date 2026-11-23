/**
 * Shortfall (rework) rules — spec §7; prototype `PARTS`, `pieceGroups`, `sfForm`, `sfCreate`, `tryMerge`, `sfActions`.
 * Pure functions shared by the report form and the server.
 */
import { normalizeSize, qtyOf } from "./sheet";
import { STAGES, STAGE_NAME, type Stage } from "./roles";

export const PARTS = {
  Front: ["Front Name", "Front Number", "Front Logo"],
  Back: ["Back Name", "Back Number", "Back Logo"],
  Sleeve: ["Sleeve Logo", "Left Sleeve Logo", "Right Sleeve Logo"],
  Neck: ["Neck Logo"],
} as const;
export type Part = keyof typeof PARTS;
export const PART_NAMES = Object.keys(PARTS) as Part[];

export const NOLABEL = "Plain piece (no name/number)";

/** Mistake departments (step 1). */
export const DEPTS = ["Designing", "Printing", "Transfer", "Cutting", "Stitching", "Finishing"] as const;
export type Dept = (typeof DEPTS)[number];

/** Where a shortfall can be: Filing Incharge / Filing Designer (designing) or a production stage. */
/** `checker` (owner 2026-11-21): the fix is checked first, as an order's files are. */
export type SfHolder = "incharge" | "designer" | "checker" | Stage;
/** Where redo is sent (step 4). */
export type SendTo = "designing" | Stage;

type Row = Record<string, string>;

/** The player on a row, used for Sleeve/Neck (no own name/number): "RAZA · 23". */
const who = (r: Row) => [r["Back Name"] || r["Front Name"] || r["Name"], r["Back Number"] || r["Front Number"] || r["Number"]].filter(Boolean).join(" · ");

/**
 * Pieces of one size and part, grouped by label: Front shows Front Name · Number · Logo, Back shows Back Name · Number ·
 * Logo, Sleeve/Neck the logos or else the player. Identical labels are grouped with a count ("×3").
 */
export function pieceGroups(rows: Row[], size: string, part: Part): [string, number][] {
  const g = new Map<string, number>();
  for (const r of rows) {
    if (normalizeSize(r.Size ?? "") !== size) continue;
    const label = PARTS[part].map((c) => r[c]).filter(Boolean).join(" · ") || who(r) || NOLABEL;
    g.set(label, (g.get(label) ?? 0) + 1);
  }
  return [...g.entries()];
}

/** Sizes with piece counts, for the size chips (e.g. "M 4"). */
export function sizeChipsFor(rows: Row[]): [string, number][] {
  const c = new Map<string, number>();
  for (const r of rows) {
    const s = normalizeSize(r.Size ?? "");
    if (s) c.set(s, (c.get(s) ?? 0) + 1);
  }
  return [...c.entries()];
}

/** Rows for an article: its uploaded sheet rows, or one plain row per piece for sizes-only sheets. */
export function rowsForSizesOnly(sizes: Record<string, number>): Row[] {
  return Object.entries(sizes).flatMap(([s, q]) => Array.from({ length: Number(q) || 0 }, () => ({ Size: s })));
}

/** Step 4 options: Designing plus the stages up to the current one. */
export const redoOptions = (current: Stage): SendTo[] => ["designing", ...STAGES.slice(0, STAGES.indexOf(current) + 1)];

/**
 * Where a shortfall is redone (owner 2026-11-18): a Designing mistake goes to the Filing Incharge, any other straight
 * to Printing (and on through the stages). Decided on the server from the mistake department, not chosen.
 */
export const redoAt = (dept: Dept): SendTo => (dept === "Designing" ? "designing" : "printing");

export const holderName = (h: SfHolder | SendTo, designer?: string | null) =>
  h === "designing" ? "Designing" : h === "incharge" ? "Filing Incharge"
    : h === "designer" ? `Filing Designer${designer ? ` · ${designer}` : ""}` : h === "checker" ? "Filing Checker" : STAGE_NAME[h];

export type ReportInput = {
  current: Stage; dept: Dept | ""; size: string; part: Part | ""; sendTo: SendTo | "";
  /** Selected labels → quantity; for plain-only pieces use `plainQty`. */
  pieces: Record<string, number>; plainQty: number;
};

export const SF_MSG = {
  dept: "Select whose mistake it was.",
  size: "Choose the size.",
  part: "Choose the part: front, back, sleeve or neck.",
  pieces: "Select the pieces with the mistake.",
  plain: "Enter how many pieces.",
  sendTo: "Choose where to redo the pieces.",
  tooMany: "More pieces than the order sheet has.",
} as const;

/** Validates the report against the sheet's groups; returns the pieces to store or an error. */
export function validateReport(i: ReportInput, groups: [string, number][]): { pieces: { label: string; qty: number }[]; qty: number } | { error: string } {
  if (!i.dept) return { error: SF_MSG.dept };
  if (!i.size) return { error: SF_MSG.size };
  if (!i.part) return { error: SF_MSG.part };
  if (!i.sendTo || !redoOptions(i.current).includes(i.sendTo)) return { error: SF_MSG.sendTo };
  const max = new Map(groups);
  const plainOnly = groups.length === 1 && groups[0][0] === NOLABEL;
  const pieces = plainOnly
    ? [{ label: NOLABEL, qty: Math.floor(i.plainQty) }]
    : Object.entries(i.pieces).map(([label, qty]) => ({ label, qty: Math.floor(qty) || 1 }));
  const qty = pieces.reduce((a, p) => a + p.qty, 0);
  if (qty <= 0) return { error: plainOnly ? SF_MSG.plain : SF_MSG.pieces };
  if (pieces.some((p) => !max.has(p.label) || p.qty < 1 || p.qty > (max.get(p.label) ?? 0))) return { error: SF_MSG.tooMany };
  return { pieces, qty };
}

/** Red summary line: "2 pieces · Jersey M Front · mistake: Printing (Imran) → redo at Printing". */
export function summary(qty: number, article: string, size: string, part: string, dept: string, person: string | null, sendTo: SendTo) {
  return `${qty} piece${qty === 1 ? "" : "s"} · ${article} ${size} ${part} · mistake: ${dept}${person ? ` (${person})` : ""} → redo at ${holderName(sendTo)}`;
}

/** Where a new shortfall starts: designing goes to the Filing Incharge first. */
export const startHolder = (sendTo: SendTo): SfHolder => (sendTo === "designing" ? "incharge" : sendTo);

/** Next holder for "Complete" (stage) / "Approve · send to Printing" (Incharge after a fix). Packing stays at Packing. */
export function nextSfHolder(h: SfHolder): SfHolder {
  if (h === "incharge" || h === "designer" || h === "checker") return "printing";
  const i = STAGES.indexOf(h);
  return STAGES[Math.min(i + 1, STAGES.length - 1)];
}

/** A shortfall merges back when it is at the same production stage as its order. */
export const shouldMerge = (sfAt: SfHolder, orderAt: string) => sfAt === orderAt && (STAGES as readonly string[]).includes(sfAt);

export const formatSfCode = (n: number) => `SF-${String(n).padStart(3, "0")}`;

export type SfPiece = { label: string; qty: number };
/** A piece already in an open shortfall: article · size · part · label. */
export type OpenPiece = SfPiece & { article: string; size: string; part: string };

/** Groups minus the quantity of the same piece already in an open shortfall; used-up labels drop out. */
export function availableGroups(groups: [string, number][], open: OpenPiece[], article: string, size: string, part: string): [string, number][] {
  const used = new Map<string, number>();
  for (const p of open) if (p.article === article && p.size === size && p.part === part) used.set(p.label, (used.get(p.label) ?? 0) + p.qty);
  return groups.map(([l, n]): [string, number] => [l, n - (used.get(l) ?? 0)]).filter(([, n]) => n > 0);
}

/** A shortfall's own pieces as groups, for reporting a child shortfall on it. */
export const groupsOf = (pieces: SfPiece[]): [string, number][] => pieces.filter((p) => p.qty > 0).map((p) => [p.label, p.qty]);

/** Parent pieces left after a child takes some; an empty result closes the parent as "moved". */
export function remainingPieces(parent: SfPiece[], child: SfPiece[]): SfPiece[] {
  const take = new Map(child.map((p) => [p.label, p.qty]));
  return parent.map((p) => ({ label: p.label, qty: p.qty - (take.get(p.label) ?? 0) })).filter((p) => p.qty > 0);
}

/** Where a shortfall merges: its open parent at the same stage first, else the order; null keeps it moving. */
export function mergeTarget(sfAt: SfHolder, parentAt: SfHolder | null, orderAt: string): "parent" | "order" | null {
  if (parentAt && shouldMerge(sfAt, parentAt)) return "parent";
  return shouldMerge(sfAt, orderAt) ? "order" : null;
}

export const CANCEL_MSG = "Write why the shortfall is cancelled.";
/** Admin cancel needs a note. */
export const validateCancel = (note: string) => (note.trim() ? null : CANCEL_MSG);

/** `checked` (owner 2026-11-21): the Checker (or the designer picked to check) passes the fix on to the Incharge. */
export type SfAction = "assign" | "fix" | "approve" | "back" | "next" | "cancel" | "checked";
/**
 * `waiting` (spec 016): a confirmation entry whose question is not answered yet; nobody works on it until then.
 * `checkerId`: who checks the fix at "checker" (null = any Filing Checker).
 */
export type SfState = { at: SfHolder; status: string; fixed: boolean; designerId: string | null; waiting?: boolean; checkerId?: string | null };

/** Where the designer sends the fixed files (owner 2026-11-21: as on an order's submit). */
export type SfCheckTo = "checker" | "incharge" | { id: string };
export type SfActor = { role: string; department: string | null; userId: string };

const isSfStage = (h: string): h is Stage => (STAGES as readonly string[]).includes(h);

/** What this user may do with the shortfall (prototype `sfActions`); Admin may cancel any open one. */
export function sfActionsFor(a: SfActor, sf: SfState): SfAction[] {
  if (sf.status !== "open" || sf.waiting) return [];
  const out: SfAction[] = a.role === "admin" ? ["cancel"] : [];
  const filing = a.department === "filing";
  if (sf.at === "incharge" && a.role === "incharge" && filing) out.push(...(sf.fixed ? (["approve", "back"] as const) : (["assign"] as const)));
  if (sf.at === "designer" && a.role === "designer" && filing && sf.designerId === a.userId) out.push("fix");
  // The fix being checked (owner 2026-11-21): any Filing Checker when nobody was picked, else only the one picked.
  if (sf.at === "checker" && sf.fixed && (sf.checkerId ? sf.checkerId === a.userId && (a.role === "checker" || (a.role === "designer" && filing)) : a.role === "checker")) {
    out.push("checked", "back");
  }
  if (isSfStage(sf.at) && a.role === sf.at) out.push("next");
  return out;
}

/** "Complete · send to Stitching"; Packing stays at Packing. */
export const sfNextLabel = (at: Stage) => `Complete · send to ${STAGE_NAME[nextSfHolder(at) as Stage]}`;

/** Who can be picked as the mistake person: Designing → Filing Designers, else the users of that stage. */
export const mistakeRole = (dept: Dept): { role: string; department: string | null } =>
  dept === "Designing" ? { role: "designer", department: "filing" } : { role: dept.toLowerCase(), department: null };

// ── Piece-by-piece report (owner 2026-11-06) ─────────────────────────────────────────────────────────────────────
// A stage user picks the size, ticks the bad pieces one by one (each a row of the sheet) and says which part of each
// is bad. The shortfall is numbered after its order (OR-1001-1-S1) and its pieces show struck in the order's preview.

/** Mistake departments a stage can name: Designing and the stages up to this one (Printing: Designing, Printing). */
export const deptsUpTo = (current: Stage): Dept[] =>
  DEPTS.filter((d) => d === "Designing" || STAGES.indexOf(d.toLowerCase() as Stage) <= STAGES.indexOf(current));

/** Spec 016: a held entry's short name: "S2", or "C1 · Confirmation" for a confirmation entry (never called a shortfall). */
export const heldName = (code: string) => {
  const m = /-([SC])(\d+)$/.exec(code);
  return !m ? code : m[1] === "C" ? `C${m[2]} · Confirmation` : `S${m[2]}`;
};
/** A confirmation entry (OR-1001-1-C1). */
export const isCfEntry = (code: string) => /-C\d+$/.test(code);
/** The heading over held pieces: Shortfall, Confirmation, or both. */
export const heldTitle = (codes: string[]) => {
  const c = codes.some(isCfEntry), s = codes.some((x) => !isCfEntry(x));
  return c && s ? "Shortfall / Confirmation" : c ? "Confirmation" : "Shortfall";
};

/** The order's n-th shortfall: "OR-1001-1-S1". */
export const sfCodeFor = (orderCode: string, n: number) => `${orderCode}-S${n}`;

/** What a piece is, in a few words: its name and number, else its other columns, else "Plain piece". */
export function pieceText(r: Row): string {
  const w = who(r);
  if (w) return w;
  const rest = Object.entries(r).filter(([k, v]) => k !== "Size" && k !== "Qty" && v).map(([, v]) => v);
  return rest.slice(0, 3).join(" · ") || NOLABEL;
}

/** A piece's stored label: "#3 · M · RAZA · 23 · Front" (row number keeps equal pieces apart). */
export const rowPieceLabel = (rowNo: number, r: Row, part: string) =>
  [`#${rowNo}`, normalizeSize(r.Size ?? ""), pieceText(r), part].filter(Boolean).join(" · ");

/**
 * A sheet's columns for a piece table (owner 2026-11-20): in the Excel's order (its saved headers) with Size first;
 * only columns some row has, and any other key after them.
 */
export function sheetColumns(rows: Row[], headers: string[] = []): string[] {
  const used = new Set(rows.flatMap((r) => Object.keys(r)));
  const cols = [...new Set([...headers.filter((h) => used.has(h)), ...used])];
  return [...cols.filter((h) => h === "Size"), ...cols.filter((h) => h !== "Size")];
}

/** A stored piece label in its parts, for a table: "#3 · M · RAZA · 23 · Front" → row 3, M, "RAZA · 23", Front. */
export function splitPieceLabel(label: string, withParts = true): { row: string; size: string; piece: string; parts: string } {
  const bits = label.split(" · ");
  const row = /^#\d+$/.test(bits[0] ?? "") ? bits.shift()!.slice(1) : "";
  // `withParts` false (owner 2026-11-20): a label saved without parts at its end (a confirmation before parts), so its
  // last bit is the piece, not a part.
  const size = bits.length > (withParts ? 2 : 1) ? bits.shift()! : "";
  const parts = withParts && bits.length > 1 ? bits.pop()! : "";
  return { row, size, piece: bits.join(" · "), parts };
}

export type PickedRow = { rowNo: number; part: string };

/** The same piece label with other parts at its end: "#1 · S · Jackson · 1 · Front, Back" → "… · Front". */
export function relabelParts(label: string, parts: string): string {
  const bits = label.split(" · ");
  if (!splitPieceLabel(label).parts) return label;
  bits[bits.length - 1] = parts;
  return bits.join(" · ");
}

/**
 * Checks a piece-by-piece report against the article's rows (one per piece; `rowNo` 1-based) and the rows already in
 * an open shortfall. The pieces are ticked on the whole sheet (owner 2026-11-06), so they may be of several sizes.
 * Returns the pieces to store, the parts named ("Front, Back") and the sizes ("M, L"), or an error.
 */
export function validateRows(picked: PickedRow[], rows: Row[], openRows: number[], parts: string[]):
  { pieces: (SfPiece & { rowNo: number; part: string })[]; parts: string; sizes: string } | { error: string } {
  if (!picked.length) return { error: SF_MSG.pieces };
  if (new Set(picked.map((p) => p.rowNo)).size !== picked.length) return { error: SF_MSG.pieces };
  const pieces = [];
  // A piece may be bad in several parts at once (owner 2026-11-12: "Front, Back", or all of them).
  const partsOf = (p: PickedRow) => p.part.split(",").map((x) => x.trim()).filter(Boolean);
  for (const p of picked) {
    const r = rows[p.rowNo - 1];
    if (!r || openRows.includes(p.rowNo)) return { error: SF_MSG.tooMany };
    const mine = partsOf(p);
    if (!mine.length || mine.some((x) => !parts.includes(x))) return { error: SF_MSG.part };
    const part = parts.filter((x) => mine.includes(x)).join(", ");
    pieces.push({ label: rowPieceLabel(p.rowNo, r, part), qty: 1, rowNo: p.rowNo, part });
  }
  const named = parts.filter((x) => picked.some((p) => partsOf(p).includes(x))).join(", ");
  const sizes = [...new Set(picked.map((p) => normalizeSize(rows[p.rowNo - 1].Size ?? "")).filter(Boolean))].join(", ");
  return { pieces, parts: named, sizes };
}

/** Where a mistake is redone: the mistake department itself (owner 2026-11-06: no choice). */

export type RowMark = { codes: string[]; n: number; of: number };

/**
 * Marks for the customer's sheet rows (with Qty) from the pieces in open shortfalls (one-per-piece row numbers): how
 * many pieces of each row are out and in which shortfall. Rows are expanded in order, so row k with Qty q stands for
 * the next q piece rows.
 */
export function sheetMarks(given: Row[], out: { rowNo: number; code: string }[]): (RowMark | null)[] {
  let at = 0;
  return given.map((r) => {
    const q = qtyOf(r) ?? 1;
    const mine = out.filter((o) => o.rowNo > at && o.rowNo <= at + q);
    at += q;
    return mine.length ? { codes: [...new Set(mine.map((o) => o.code))], n: mine.length, of: q } : null;
  });
}
