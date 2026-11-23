/**
 * Order sheet rules (spec §6.4). Works on plain rows of text, so the same code runs in the browser after reading
 * the Excel file and on the server when re-checking. Pure functions.
 */

export const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"] as const;
export const MAX_SHEET_ROWS = 2000;

export const TEMPLATE_HEADERS = [
  "Size", "Qty", "Front Name", "Front Number", "Back Name", "Back Number", "Sleeve Number", "Sleeve Name",
  "Left Sleeve Name", "Left Sleeve Number", "Left Sleeve Logo", "Right Sleeve Name", "Right Sleeve Number",
  "Right Sleeve Logo", "Sleeve Logo", "Front Logo", "Back Logo", "Sleeve", "Neck Logo",
] as const;

export const SHEET_MSG = {
  noSize: "No Size column found. Please use the J&S order template.",
  noRows: "The sheet has no rows. Fill one row per piece.",
  tooMany: `An order sheet can have up to ${MAX_SHEET_ROWS.toLocaleString("en")} pieces.`,
  unreadable: "Couldn't read this file. Upload the .xlsx order template.",
  notXlsx: "Upload an Excel file (.xlsx). For an old .xls or a .csv: open it in Excel, Save As \"Excel Workbook (.xlsx)\", then upload it.",
  dummy: "This sheet still has the template's example rows (DUMMY). Delete them, add your players, then upload again.",
  qty: (row: number) => `Row ${row}: write the Qty, a whole number from 1 to ${MAX_QTY}.`,
  // The checker (owner 2026-11-10): a saved cell that is not the file's stops the upload (a reading fault, never the customer's).
  notExact: (row: number, col: string) => `Row ${row}, column ${col} could not be read exactly. Check that cell, then upload again.`,
} as const;

/** Excel's column letter: 0 → A, 26 → AA. */
const colName = (i: number): string => (i < 26 ? "" : colName(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));


/** Most pieces one row can stand for. */
export const MAX_QTY = 500;
/**
 * Pieces a row stands for (owner 2026-10-28: a Qty column, required on every row like Size): its whole number;
 * null when it is missing or not a whole number from 1 to MAX_QTY. A sheet without a Qty column counts each row as 1.
 */
export function qtyOf(r: Record<string, string>): number | null {
  if (!("Qty" in r)) return 1;
  const v = r.Qty.trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= MAX_QTY ? n : null;
}
/** The first row (1-based) whose Qty is not valid, or 0. */
export const badQtyRow = (rows: Record<string, string>[]) => rows.findIndex((r) => qtyOf(r) === null) + 1;

/** One row per piece, as staff and production use them: a row with Qty n becomes n rows, without the Qty column. */
export function expandRows(sheet: Sheet): Sheet {
  const rows = sheet.rows.flatMap((r) => {
    const rest = Object.fromEntries(Object.entries(r).filter(([k]) => k !== "Qty"));
    return Array.from({ length: qtyOf(r) ?? 1 }, () => ({ ...rest }));
  });
  return { headers: sheet.headers.filter((h) => h !== "Qty"), rows };
}

/**
 * The sheet as the customer gave it (owner 2026-11-06), from the one-row-per-piece rows saved for production: the same
 * rows one after another become one row with their Qty (expandRows the other way). A sheet that has Qty stays.
 */
export function collapseRows(sheet: Sheet): Sheet {
  if (sheet.headers.includes("Qty")) return sheet;
  const key = (r: Record<string, string>) => JSON.stringify(sheet.headers.map((h) => r[h] ?? ""));
  const rows: Record<string, string>[] = [];
  let last = "";
  for (const r of sheet.rows) {
    const k = key(r);
    if (rows.length && k === last) rows[rows.length - 1].Qty = String(Number(rows[rows.length - 1].Qty) + 1);
    else rows.push({ ...r, Qty: "1" });
    last = k;
  }
  const at = sheet.headers.indexOf("Size") + 1;
  return { headers: [...sheet.headers.slice(0, at), "Qty", ...sheet.headers.slice(at)], rows: rows.map((r) => Object.fromEntries([...sheet.headers.slice(0, at), "Qty", ...sheet.headers.slice(at)].map((h) => [h, r[h] ?? ""]))) };
}

/**
 * The template's example rows say DUMMY (owner 2026-10-28), so a template sent back unchanged is caught. True when
 * any cell of the rows has the word.
 */
export const hasDummyRows = (rows: Record<string, string>[]) => rows.some((r) => Object.values(r).some((v) => /\bdummy\b/i.test(v)));

const SIZE_ALIASES: Record<string, string> = {
  xs: "XS", "extra small": "XS", "x-small": "XS",
  s: "S", small: "S", sm: "S",
  m: "M", medium: "M", med: "M",
  l: "L", large: "L", lg: "L",
  xl: "XL", "x-large": "XL", "extra large": "XL",
  xxl: "2XL", "2xl": "2XL", "xx-large": "2XL",
  xxxl: "3XL", "3xl": "3XL", "xxx-large": "3XL",
};

/** Small → S, Medium → M, X-Large → XL, XXL → 2XL … Unknown values stay as typed (trimmed). */
export const normalizeSize = (v: string) => SIZE_ALIASES[v.trim().toLowerCase()] ?? v.trim();

const cleanHeader = (h: unknown) => String(h ?? "").replace(/\s+/g, " ").trim();
const IGNORED = /^(s\.?\s?no\.?|sr\.?\s?no\.?|serial( no\.?)?)$/i;

/** `colors`: the Excel's "Colors" sheet (CMYK of body, stripe, text) as it shows, when it has anything. */
/**
 * `exact` (owner 2026-11-10: nothing changed on purpose, not the sizes, not the headings): the file's own heading row
 * and cells, untouched, for the same rows as `rows` (one to one). It is what people see; `rows` (template headings,
 * sizes as S/M/L) is only for counting and production.
 */
/**
 * `exact`: the file as it shows, for the preview (owner 2026-11-11: a sheet with several parts, e.g. JERSEY then
 * 1/4 ZIP JERSEY, each with its own title and heading row). `top`: the title row above the first heading; `sections`:
 * a part's title and/or repeated heading row, shown before data row `at`. They are never pieces.
 */
export type SheetSection = { at: number; title?: string[]; header?: string[] };
export type Sheet = {
  headers: string[]; rows: Record<string, string>[]; colors?: string[][];
  exact?: { headers: string[]; rows: string[][]; top?: string[]; sections?: SheetSection[] };
};

/**
 * Turns raw rows (first sheet "Orders" or first sheet) into headers + rows: finds the header row with "Size",
 * normalises headers, drops Sr No columns, keeps every value as text, applies the bare Name/Number rule, and
 * normalises sizes. Every row and column with data is kept (owner 2026-11-10: exactly the customer's data, an empty
 * cell saved empty): a row without a size has Size "", a column without a heading is "Column E", a second "Name" is
 * "Name (2)".
 */
export function parseSheetRows(raw: unknown[][]): Sheet | { error: string } {
  const hi = raw.findIndex((r) => r.some((c) => cleanHeader(c).toLowerCase() === "size"));
  if (hi < 0) return { error: SHEET_MSG.noSize };
  let headers = raw[hi].map(cleanHeader);

  const hasFrontBack = headers.some((h) => /^(front|back) (name|number)$/i.test(h));
  headers = headers.map((h) => {
    if (/^(qty|quantity|pcs|pieces)$/i.test(h)) return "Qty";
    if (hasFrontBack) return h;
    if (/^name$/i.test(h)) return "Front Name";
    if (/^number$/i.test(h)) return "Back Number";
    return h;
  });

  const sizeAt = headers.findIndex((h) => h.toLowerCase() === "size");
  const cell = (r: unknown[], i: number) => String(r[i] ?? "").trim();
  const body = raw.slice(hi + 1);
  const names: string[] = [];
  const cols = headers.flatMap((h, i) => {
    if ((h && IGNORED.test(h)) || (!h && !body.some((r) => cell(r, i)))) return [];
    const base = i === sizeAt ? "Size" : h || `Column ${colName(i)}`;
    let name = base;
    for (let k = 2; names.some((x) => x.toLowerCase() === name.toLowerCase()); k++) name = `${base} (${k})`;
    names.push(name);
    return [{ i, name }];
  });
  // A sheet in parts (owner 2026-11-11): the heading row repeated further down, with the part's title above it
  // (every filled cell the same text, e.g. "1/4 ZIP JERSEY"). Those rows are not pieces.
  const low = (r: unknown[], i: number) => cell(r, i).replace(/\s+/g, " ").toLowerCase();
  const filled = (r: unknown[]) => cols.some((c) => cell(r, c.i));
  const isHeading = (r: unknown[]) => cols.every((c) => low(r, c.i) === low(raw[hi], c.i));
  const nextFilled = (n: number) => body.slice(n + 1).find(filled);
  const isTitle = (r: unknown[], n: number) => {
    const vals = cols.map((c) => low(r, c.i)).filter(Boolean);
    const next = nextFilled(n);
    return vals.length > 0 && vals.every((v) => v === vals[0]) && !!next && isHeading(next);
  };
  const kind = body.map((r, n) => (!filled(r) ? "empty" : isHeading(r) ? "heading" : isTitle(r, n) ? "title" : "data"));
  const used = body.map((r, n) => ({ r, row: hi + n + 2, n })).filter(({ n }) => kind[n] === "data");
  const rows = used.map(({ r }) => Object.fromEntries(cols.map((c) => [c.name, c.i === sizeAt ? normalizeSize(cell(r, c.i)) : cell(r, c.i)])));
  // The checker: read back, every saved cell equals the file's (the size only as normalised).
  for (const [n, { r, row }] of used.entries()) {
    for (const c of cols) {
      if (rows[n][c.name] !== (c.i === sizeAt ? normalizeSize(cell(r, c.i)) : cell(r, c.i))) return { error: SHEET_MSG.notExact(row, colName(c.i)) };
    }
  }

  if (!rows.length) return { error: SHEET_MSG.noRows };
  const badQty = badQtyRow(rows);
  if (badQty) return { error: SHEET_MSG.qty(badQty) };
  if (totalPieces(sizeCounts(rows)) > MAX_SHEET_ROWS) return { error: SHEET_MSG.tooMany };
  if (hasDummyRows(rows)) return { error: SHEET_MSG.dummy };
  // Every column that has a heading or data, as in the file (Sr No too), cells as they are.
  const raw0 = (r: unknown[], i: number) => String(r[i] ?? "");
  const width = Math.max(raw[hi].length, ...used.map(({ r }) => r.length));
  const exactCols = Array.from({ length: width }, (_, i) => i).filter((i) => raw0(raw[hi], i).trim() || used.some(({ r }) => cell(r, i)));
  const line = (r: unknown[]) => exactCols.map((i) => raw0(r, i));
  // The part titles and repeated headings, each before the data row that follows it.
  const sections: SheetSection[] = [];
  let at = 0;
  body.forEach((r, n) => {
    if (kind[n] === "data") { at++; return; }
    if (kind[n] === "empty") return;
    const last = sections.at(-1);
    const s = last && last.at === at && !(kind[n] === "title" && (last.title || last.header)) ? last : (sections.push({ at }), sections.at(-1)!);
    if (kind[n] === "title") s.title = line(r); else s.header = line(r);
  });
  // The title row just above the first heading (e.g. "JERSEY"), when there is one.
  const above = raw.slice(0, hi).reverse().find((r) => r.some((c) => String(c ?? "").trim()));
  const exact = {
    headers: line(raw[hi]), rows: used.map(({ r }) => line(r)),
    ...(above ? { top: line(above) } : {}), ...(sections.length ? { sections } : {}),
  };
  return { headers: names, rows, exact };
}

/** The Colors sheet as a table: its first row is the heading ("", BODY, STRIPE, TEXT), the first column C/M/Y/K. */
export function colorsTable(g: string[][]): Sheet {
  const headers = (g[0] ?? []).map((h, i) => h || (i ? `Column ${i + 1}` : "Colour"));
  return { headers, rows: g.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""]))) };
}

/** Pieces of rows whose Size cell was empty (owner 2026-11-10: they are saved, and counted, so the team sees them). */
export const NO_SIZE = "No size";

/** Pieces per size: { S: 2, M: 4 } (a row counts its Qty); rows without a size under "No size". */
export function sizeCounts(rows: Record<string, string>[]): Record<string, number> {
  const c: Record<string, number> = {};
  for (const r of rows) { const k = r.Size || NO_SIZE; c[k] = (c[k] ?? 0) + (qtyOf(r) ?? 0); }
  return c;
}

export const totalPieces = (sizes: Record<string, number>) => Object.values(sizes).reduce((a, v) => a + (Number(v) || 0), 0);

/** Size chips in the standard order, then any other sizes. */
export function orderedSizes(sizes: Record<string, number>): [string, number][] {
  const std = SIZES.filter((s) => sizes[s]).map((s) => [s, sizes[s]] as [string, number]);
  const other = Object.entries(sizes).filter(([k, v]) => v && !(SIZES as readonly string[]).includes(k));
  return [...std, ...other];
}

/**
 * `entry: "form"`: filled in the wizard's form instead of an uploaded file (owner 2026-10-28). "sizes" is only in
 * older orders: new orders always have names & numbers.
 */
export type SheetInput = { mode: "sheet"; sheet: Sheet | null; entry?: "form" } | { mode: "sizes"; sizes: Record<string, number> };

/** Pieces per size for one sheet (uploaded rows or typed sizes). */
export const sheetSizes = (s: SheetInput) => (s.mode === "sheet" ? (s.sheet ? sizeCounts(s.sheet.rows) : {}) : s.sizes);
