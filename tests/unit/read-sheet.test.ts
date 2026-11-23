/**
 * The order Excel reader (owner 2026-11-10: what is saved must be exactly the customer's file). Real .xlsx files go
 * through readOrderSheet: fixed cases (numbers, formats, text, sizes, Qty, layout), then 1000 random messy sheets
 * (seeded, so the same every run) whose expected rows are what Excel shows, built by the generator itself.
 */
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { readOrderSheet } from "@/components/requests/read-sheet";
import { NO_SIZE, sizeCounts } from "@/lib/domain/sheet";

type Row = Record<string, string>;
type Exp = { rows: Row[]; headers?: string[] } | { refused: true };
type Case = { g: string; name: string; file: () => Promise<File>; exp: Exp };

const H = ["Size", "Qty", "Front Name", "Back Number"];
async function xl(rows: unknown[][], tweak?: (ws: ExcelJS.Worksheet, wb: ExcelJS.Workbook) => void, sheet = "Orders"): Promise<File> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheet);
  rows.forEach((r) => ws.addRow(r));
  tweak?.(ws, wb);
  return new File([await wb.xlsx.writeBuffer() as ArrayBuffer], "order.xlsx");
}
/** One data row under H with one cell set (column D = Back Number by default). */
const one = (v: unknown, fmt?: string, col = "D") => xl([H, ["M", 1, "Ali", col === "D" ? v : 7]], (ws) => { if (fmt) ws.getCell(`${col}2`).numFmt = fmt; });
const r = (o: Row): Row => o;
const base = (b: string): Exp => ({ rows: [r({ Size: "M", Qty: "1", "Front Name": "Ali", "Back Number": b })] });

const cases: Case[] = [];
const add = (g: string, name: string, file: () => Promise<File>, exp: Exp) => cases.push({ g, name, file, exp });

// A. Numbers and number formats (20)
add("Numbers", "7 (General)", () => one(7), base("7"));
add("Numbers", "7 with format 00", () => one(7, "00"), base("07"));
add("Numbers", "7 with format 000", () => one(7, "000"), base("007"));
add("Numbers", "0 with format 00", () => one(0, "00"), base("00"));
add("Numbers", "123 with format 00", () => one(123, "00"), base("123"));
add("Numbers", "text '07'", () => one("07"), base("07"));
add("Numbers", "text '00'", () => one("00"), base("00"));
add("Numbers", "text '007'", () => one("007"), base("007"));
add("Numbers", "10.5", () => one(10.5), base("10.5"));
add("Numbers", "-3", () => one(-3), base("-3"));
add("Numbers", "1234567", () => one(1234567), base("1234567"));
add("Numbers", "7 with text format @", () => one(7, "@"), base("7"));
add("Numbers", "7 with format 0.00", () => one(7, "0.00"), base("7.00"));
add("Numbers", "1000 with format #,##0", () => one(1000, "#,##0"), base("1,000"));
add("Numbers", "0.5 with format 0%", () => one(0.5, "0%"), base("50%"));
add("Numbers", "7 with format 0", () => one(7, "0"), base("7"));
add("Numbers", "99", () => one(99), base("99"));
add("Numbers", "text '7 '", () => one("7 "), base("7"));
add("Numbers", "text '#7'", () => one("#7"), base("#7"));
add("Numbers", "text '1e5'", () => one("1e5"), base("1e5"));

// B. Text (20)
const name = (v: unknown, want: string) => add("Text", `name ${JSON.stringify(v)}`, () => xl([H, ["M", 1, v, 7]]), { rows: [r({ "Front Name": want })] });
name("Ali", "Ali");
name("ali khan", "ali khan");
name("  Ali  ", "Ali");
name("علی", "علی");
name("O'Neil", "O'Neil");
name('He said "hi"', 'He said "hi"');
name("Ali, Khan", "Ali, Khan");
name("Ali\nKhan", "Ali\nKhan");
name("A".repeat(200), "A".repeat(200));
name("Ali-Khan", "Ali-Khan");
name("Ali & Sons", "Ali & Sons");
name("⚽ Ali", "⚽ Ali");
name("ÄÖÜ ß", "ÄÖÜ ß");
name("MÜLLER", "MÜLLER");
name("   ", "");
add("Text", "rich text (bold part)", () => xl([H, ["M", 1, { richText: [{ text: "Al", font: { bold: true } }, { text: "i" }] }, 7]]), { rows: [r({ "Front Name": "Ali" })] });
add("Text", "hyperlink cell", () => xl([H, ["M", 1, { text: "Ali", hyperlink: "https://x.y" }, 7]]), { rows: [r({ "Front Name": "Ali" })] });
add("Text", "boolean TRUE", () => xl([H, ["M", 1, true, 7]]), { rows: [r({ "Front Name": "TRUE" })] });
add("Text", "error #N/A", () => xl([H, ["M", 1, { error: "#N/A" }, 7]]), { rows: [r({ "Front Name": "#N/A" })] });
add("Text", "tab inside", () => xl([H, ["M", 1, "Ali\tKhan", 7]]), { rows: [r({ "Front Name": "Ali\tKhan" })] });

// C. Sizes (15)
const size = (v: unknown, want: string) => add("Sizes", `size ${JSON.stringify(v)}`, () => xl([H, [v, 1, "Ali", 7]]), { rows: [r({ Size: want })] });
size("M", "M"); size("Small", "S"); size("medium", "M"); size("Large", "L"); size("XL", "XL"); size("xxl", "2XL");
size("XXXL", "3XL"); size("2XL", "2XL"); size("4XL", "4XL"); size("Youth L", "Youth L"); size(" s ", "S");
size(28, "28"); size("M/L", "M/L"); size("X-Large", "XL"); size("", "");

// D. Qty (12)
const qty = (v: unknown, ok: string | null) => add("Qty", `qty ${JSON.stringify(v)}`, () => xl([H, ["M", v, "Ali", 7]]), ok === null ? { refused: true } : { rows: [r({ Qty: ok })] });
qty(1, "1"); qty(3, "3"); qty("3", "3"); qty(" 2 ", "2"); qty(500, "500");
qty(0, null); qty("", null); qty(2.5, null); qty(501, null); qty("abc", null); qty(-1, null);
add("Qty", "no Qty column (each row = 1)", () => xl([["Size", "Front Name"], ["M", "Ali"]]), { rows: [r({ Size: "M", "Front Name": "Ali" })] });

// E. Structure (21)
add("Structure", "title rows above header", () => xl([["STANDARD ORDER SHEET"], [], H, ["M", 1, "Ali", 7]]), base("7"));
add("Structure", "Sr No column skipped", () => xl([["Sr No", ...H], [1, "M", 1, "Ali", 7]]), { rows: [r({ Size: "M", "Front Name": "Ali" })], headers: H });
add("Structure", "data under blank heading", () => xl([[...H, ""], ["M", 1, "Ali", 7, "note"]]), { rows: [r({ "Column E": "note" })] });
add("Structure", "two Name columns", () => xl([["Size", "Qty", "Name", "Name"], ["M", 1, "Ali", "Ali2"]]), { rows: [r({ "Front Name": "Ali", "Front Name (2)": "Ali2" })] });
add("Structure", "empty rows between", () => xl([H, ["M", 1, "Ali", 7], [], [], ["L", 1, "Bilal", 9]]), { rows: [r({ "Front Name": "Ali" }), r({ "Front Name": "Bilal" })] });
add("Structure", "200 empty rows after", () => xl([H, ["M", 1, "Ali", 7], ...Array.from({ length: 200 }, () => [])]), base("7"));
add("Structure", "row without size kept", () => xl([H, ["M", 1, "Ali", 7], ["", 1, "Bilal", 9]]), { rows: [r({ Size: "M" }), r({ Size: "", "Front Name": "Bilal" })] });
add("Structure", "columns in another order", () => xl([["Back Number", "Front Name", "Qty", "Size"], [7, "Ali", 1, "M"]]), base("7"));
add("Structure", "extra column Captain", () => xl([[...H, "Captain"], ["M", 1, "Ali", 7, "Yes"]]), { rows: [r({ Captain: "Yes" })] });
add("Structure", "heading with line break", () => xl([["Size", "Qty", "Left Sleeve \nName"], ["M", 1, "Ali"]]), { rows: [r({ "Left Sleeve Name": "Ali" })] });
add("Structure", "heading lowercase size", () => xl([["size", "Qty", "Front Name"], ["m", 1, "Ali"]]), { rows: [r({ Size: "M", "Front Name": "Ali" })] });
add("Structure", "Quantity heading = Qty", () => xl([["Size", "Quantity"], ["M", 2]]), { rows: [r({ Size: "M", Qty: "2" })] });
add("Structure", "Pcs heading = Qty", () => xl([["Size", "Pcs"], ["M", 2]]), { rows: [r({ Size: "M", Qty: "2" })] });
add("Structure", "bare Name/Number", () => xl([["Size", "Qty", "Name", "Number"], ["M", 1, "Ali", 7]]), base("7"));
add("Structure", "Name next to Front Name", () => xl([["Size", "Qty", "Front Name", "Name"], ["M", 1, "Ali", "Nick"]]), { rows: [r({ "Front Name": "Ali", Name: "Nick" })] });
add("Structure", "Orders not the first sheet", async () => {
  const wb = new ExcelJS.Workbook(); wb.addWorksheet("READ ME").addRow(["hello"]);
  const ws = wb.addWorksheet("Orders"); ws.addRow(H); ws.addRow(["M", 1, "Ali", 7]);
  return new File([await wb.xlsx.writeBuffer() as ArrayBuffer], "o.xlsx");
}, base("7"));
add("Structure", "no Orders sheet (first used)", () => xl([H, ["M", 1, "Ali", 7]], undefined, "Sheet1"), base("7"));
add("Structure", "no Size heading", () => xl([["Qty", "Front Name"], [1, "Ali"]]), { refused: true });
add("Structure", "DUMMY rows left", () => xl([H, ["M", 1, "DUMMY ALI", 7]]), { refused: true });
add("Structure", "2001 pieces", () => xl([H, ["M", 500, "", ""], ["M", 500, "", ""], ["M", 500, "", ""], ["M", 500, "", ""], ["M", 1, "", ""]]), { refused: true });
add("Structure", "merged cell over 2 rows", () => xl([[...H, "Front Logo"], ["M", 1, "Ali", 7, "Crest"], ["L", 1, "Bilal", 9, ""]], (ws) => ws.mergeCells("E2:E3")),
  { rows: [r({ "Front Logo": "Crest" }), r({ "Front Logo": "Crest" })] });

// F. Formulas, dates, hidden, other files
add("Other", "formula text result", () => xl([H, ["M", 1, { formula: "\"A\"&\"li\"", result: "Ali" }, 7]]), { rows: [r({ "Front Name": "Ali" })] });
add("Other", "formula number with format 00", () => xl([H, ["M", 1, "Ali", { formula: "3+4", result: 7 }]], (ws) => { ws.getCell("D2").numFmt = "00"; }), base("07"));
add("Other", "date", () => xl([[...H, "Date"], ["M", 1, "Ali", 7, new Date(Date.UTC(2026, 0, 7))]]), { rows: [r({ Date: "2026-01-07" })] });
add("Other", "hidden row kept", () => xl([H, ["M", 1, "Ali", 7], ["L", 1, "Bilal", 9]], (ws) => { ws.getRow(3).hidden = true; }), { rows: [r({ "Front Name": "Ali" }), r({ "Front Name": "Bilal" })] });
add("Other", "hidden column kept", () => xl([H, ["M", 1, "Ali", 7]], (ws) => { ws.getColumn(4).hidden = true; }), base("7"));

add("Other", ".csv refused (Excel only)", async () => new File(["Size,Qty\nM,1"], "order.csv"), { refused: true });
add("Other", ".xls refused (Excel only)", async () => new File(["x"], "order.xls"), { refused: true });
add("Other", "Colors sheet read", () => xl([H, ["M", 1, "Ali", 7]], (_ws, wb) => { const c = wb.addWorksheet("Colors"); [["", "BODY"], ["C", 85], ["M", 50]].forEach((x) => c.addRow(x)); }), base("7"));
add("Other", "row without size: No size", () => xl([H, ["M", 1, "Ali", 7], ["", 2, "Bilal", 9]]), { rows: [r({ Size: "M" }), r({ Size: "", Qty: "2" })] });
add("Other", "renamed sheet after READ ME", async () => {
  const wb = new ExcelJS.Workbook(); wb.addWorksheet("READ ME").addRow(["hello"]);
  const ws = wb.addWorksheet("Sheet1"); ws.addRow(H); ws.addRow(["M", 1, "Ali", 7]);
  return new File([await wb.xlsx.writeBuffer() as ArrayBuffer], "o.xlsx");
}, base("7"));

describe("readOrderSheet: fixed cases", () => {
  it.each(cases.map((c) => [`[${c.g}] ${c.name}`, c] as const))("%s", async (_n, c) => {
    const got = await readOrderSheet(await c.file());
    if ("refused" in c.exp) return expect(got).toHaveProperty("error");
    if ("error" in got) throw new Error(got.error);
    expect(got.rows).toHaveLength(c.exp.rows.length);
    c.exp.rows.forEach((e, i) => expect(got.rows[i]).toMatchObject(e));
    if (c.exp.headers) expect(got.headers).toEqual(c.exp.headers);
  });

  it("keeps the Colors sheet as it shows", async () => {
    const got = await readOrderSheet(await xl([H, ["M", 1, "Ali", 7]], (_ws, wb) => { const c = wb.addWorksheet("Colors"); [["", "BODY"], ["C", 85]].forEach((x) => c.addRow(x)); }));
    expect(got).toMatchObject({ colors: [["", "BODY"], ["C", "85"]] });
  });

  it("keeps the file's own headings and cells for showing (exact): case, spaces, sizes, Sr No, line breaks", async () => {
    const got = await readOrderSheet(await xl([["Sr No", "SIZE", "Quantity", "NAME", "Left Sleeve \nName"], [1, "Small", 2, "  Ali  ", "A\nB"], [2, "xxl", 1, "Bilal", ""]]));
    if ("error" in got) throw new Error(got.error);
    expect(got.exact).toEqual({ headers: ["Sr No", "SIZE", "Quantity", "NAME", "Left Sleeve \nName"], rows: [["1", "Small", "2", "  Ali  ", "A\nB"], ["2", "xxl", "1", "Bilal", ""]] });
    // Counting still knows the sizes and Qty.
    expect(sizeCounts(got.rows)).toEqual({ S: 2, "2XL": 1 });
  });

  it("counts pieces without a size as No size", async () => {
    const got = await readOrderSheet(await xl([H, ["M", 1, "Ali", 7], ["", 2, "Bilal", 9]]));
    if ("error" in got) throw new Error(got.error);
    expect(sizeCounts(got.rows)).toEqual({ M: 1, [NO_SIZE]: 2 });
  });
});

// ---- 1000 random sheets ----
let seed = 1;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T,>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)];
const chance = (p: number) => rnd() < p;
const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// What a cell shows and how it is stored in the file.
type Cell = { show: string; v: ExcelJS.CellValue; fmt?: string; kind: string };
const text = (s: string, kind = "text"): Cell => ({ show: s, v: s, kind });
const empty: Cell = { show: "", v: null, kind: "empty" };

const NAMES = ["Ali", "Bilal", "HAMZA", "usman", "Muhammad Ali", "O'Neil", "Müller", "José", "Zoë", "François", "علی", "حمزہ", "Ali Khan", "Ali, Jr.",
  'Ali "AK"', "Ali-Raza", "AB de Villiers", "Ñoño", "Łukasz", "⚽ Star", "Ali & Sons", "Sami\nKhan", "李", "Søren", "Çelik", "ali.k", "#1 Fan", "A", "Ronaldo 7"];
const LOGOS = ["Sponsor A", "Team Crest", "Red Logo", "White Logo", "Half", "Full", "Yes", "No", "C", "Gold", "N/A", "-", "x", "Logo (big)", "Nike/Adidas"];
// Size as written → as saved.
const SIZES: [string, string][] = [["S", "S"], ["M", "M"], ["L", "L"], ["XL", "XL"], ["xs", "XS"], ["Small", "S"], ["small", "S"], ["Medium", "M"], ["MED", "M"],
  ["Large", "L"], ["lg", "L"], ["X-Large", "XL"], ["Extra Large", "XL"], ["xxl", "2XL"], ["2XL", "2XL"], ["XXXL", "3XL"], ["3xl", "3XL"], ["4XL", "4XL"],
  ["Youth M", "Youth M"], ["YL", "YL"], ["28", "28"], ["32", "32"], ["M/L", "M/L"], ["Kids 10", "Kids 10"], [" m ", "M"], ["L ", "L"]];

/** A number cell and what Excel shows for it. */
function numberCell(): Cell {
  const n = int(0, 99);
  switch (int(0, 9)) {
    case 0: return { show: String(n).padStart(2, "0"), v: n, fmt: "00", kind: "num 00" };
    case 1: return { show: String(n).padStart(3, "0"), v: n, fmt: "000", kind: "num 000" };
    case 2: return { show: String(n).padStart(2, "0"), v: String(n).padStart(2, "0"), fmt: "@", kind: "text 07" };
    case 3: return { show: (n + 0.25).toFixed(2), v: n + 0.25, fmt: "0.00", kind: "num 0.00" };
    case 4: { const b = n * 137; return { show: b.toLocaleString("en-US"), v: b, fmt: "#,##0", kind: "num #,##0" }; }
    case 5: return { show: `${n}%`, v: n / 100, fmt: "0%", kind: "num %" };
    case 6: return { show: String(n), v: { formula: `${n}+0`, result: n }, kind: "formula num" };
    case 7: return { show: String(-n), v: -n, kind: "num negative" };
    case 8: return { show: String(n), v: n, fmt: "0", kind: "num 0" };
    default: return { show: String(n), v: n, kind: "num general" };
  }
}
function textCell(pool: readonly string[]): Cell {
  const s = pick(pool);
  switch (int(0, 7)) {
    case 0: return { show: s, v: { richText: [{ text: s.slice(0, 1), font: { bold: true } }, { text: s.slice(1) }] }, kind: "rich text" };
    case 1: return { show: s, v: { text: s, hyperlink: "https://example.com" }, kind: "hyperlink" };
    case 2: return { show: s, v: { formula: `"${s.replace(/"/g, '""').replace(/\n/g, "")}"`, result: s }, kind: "formula text" };
    case 3: return { show: s, v: `  ${s}  `, kind: "spaces around" };
    default: return text(s);
  }
}
const boolCell = (): Cell => (chance(0.5) ? { show: "TRUE", v: true, kind: "boolean" } : { show: "FALSE", v: false, kind: "boolean" });
const dateCell = (): Cell => { const d = new Date(Date.UTC(2026, int(0, 11), int(1, 28))); return { show: d.toISOString().slice(0, 10), v: d, kind: "date" }; };

type Col = { head: string; name: string; make: () => Cell; size?: boolean; qty?: boolean; ignore?: boolean; bare?: boolean };
const variant = (h: string) => pick([h, h.toUpperCase(), h.toLowerCase(), ` ${h} `, h.replace(" ", "\n"), h.replace(" ", "  ")]);

const DATA_COLS: [string, () => Cell][] = [
  ["Front Name", () => textCell(NAMES)], ["Back Name", () => textCell(NAMES)], ["Front Number", numberCell], ["Back Number", numberCell],
  ["Sleeve Number", numberCell], ["Sleeve Name", () => textCell(NAMES)], ["Left Sleeve Logo", () => textCell(LOGOS)], ["Right Sleeve Logo", () => textCell(LOGOS)],
  ["Front Logo", () => textCell(LOGOS)], ["Back Logo", () => textCell(LOGOS)], ["Sleeve", () => textCell(["Half", "Full", "Sleeveless"])], ["Neck Logo", () => textCell(LOGOS)],
  ["Captain", boolCell], ["Notes", () => textCell([...LOGOS, ...NAMES])], ["Delivery", dateCell], ["Player ID", numberCell],
];

type RandomCase = { id: number; file: File; exp: Record<string, string>[] | "refused"; what: string[] };

async function makeCase(id: number): Promise<RandomCase> {
  seed = id * 7919;
  const what: string[] = [];
  // Columns
  const cols: Col[] = [];
  const sizeHead = pick(["Size", "SIZE", "size", " Size ", "Size "]);
  cols.push({ head: sizeHead, name: "Size", size: true, make: () => { const [w, s] = pick(SIZES); return { show: s, v: w, kind: "size" }; } });
  if (chance(0.9)) { const h = pick(["Qty", "QTY", "qty", "Quantity", "Pcs", "pieces"]); cols.push({ head: h, name: "Qty", qty: true, make: () => { const q = int(1, 20); return chance(0.3) ? text(` ${q} `, "qty text") : { show: String(q), v: q, kind: "qty" }; } }); what.push(`qty heading "${cols[1].head}"`); }
  const bare = chance(0.15);
  if (bare) {
    cols.push({ head: pick(["Name", "NAME", "name"]), name: "Front Name", bare: true, make: () => textCell(NAMES) });
    cols.push({ head: pick(["Number", "number"]), name: "Back Number", bare: true, make: numberCell });
    what.push("bare Name/Number");
  }
  for (const [h, make] of shuffle(DATA_COLS.filter(([h]) => !bare || !/^(Front|Back) (Name|Number)$/.test(h))).slice(0, int(bare ? 0 : 1, 8))) cols.push({ head: variant(h), name: h, make });
  if (chance(0.2)) { cols.push({ head: pick(["Sr No", "S.No", "Sr. No.", "Serial", "sr no"]), name: "", ignore: true, make: () => empty }); what.push("Sr No column"); }
  if (chance(0.1)) { cols.push({ head: "", name: "?blank", make: () => textCell(LOGOS) }); what.push("data under blank heading"); }
  if (chance(0.1)) { const c = cols.find((x) => !x.size && !x.qty && !x.ignore && x.name !== "?blank" && !x.name.startsWith("Front Name") && !x.name.startsWith("Back Number")); if (c) { cols.push({ ...c, head: c.head }); what.push("same heading twice"); } }
  if (chance(0.5)) { shuffle(cols); what.push("columns shuffled"); }
  // Rows
  const n = int(1, 60);
  const rows: Cell[][] = [];
  for (let r = 0; r < n; r++) {
    const row = cols.map((c) => (c.ignore ? text(String(r + 1), "sr") : chance(c.size || c.qty ? 0.02 : 0.15) && !c.qty ? empty : c.make()));
    rows.push(row);
  }
  // A blank-heading column must have data somewhere to count; a duplicate keeps its data.
  // Messy layout
  const titles = int(0, 3); if (titles) what.push(`${titles} title rows`);
  const gaps = chance(0.3); if (gaps) what.push("empty rows between");
  const tail = chance(0.3) ? int(1, 150) : 0; if (tail) what.push("Sr No prefilled below");
  const hide = chance(0.15); if (hide) what.push("hidden rows/cols");
  // Refusals (owner rules)
  let refuse = "";
  const roll = rnd();
  if (roll < 0.02) refuse = "dummy"; else if (roll < 0.04 && cols.some((c) => c.qty)) refuse = "bad qty"; else if (roll < 0.05) refuse = "no size";
  if (refuse) what.push(`REFUSE: ${refuse}`);
  const qi = cols.findIndex((c) => c.qty), si = cols.findIndex((c) => c.size);
  if (refuse === "dummy") rows[int(0, n - 1)][si] = text("DUMMY ALI");
  if (refuse === "bad qty") rows[int(0, n - 1)][qi] = pick([text("0"), text("abc"), { show: "2.5", v: 2.5, kind: "num" }, empty, text("501")]);
  const heads = cols.map((c) => c.head);
  if (refuse === "no size") heads[si] = "Sz";

  // Expected (what Excel shows, as saved): columns with data, named as the template, duplicates "(2)".
  const cleanHead = (h: string) => h.replace(/\s+/g, " ").trim();
  const colLetter = (i: number): string => (i < 26 ? "" : colLetter(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));
  const outNames: string[] = [];
  const outCols = cols.flatMap((c, i) => {
    if (c.ignore) return [];
    if (c.name === "?blank" && !rows.some((r) => r[i].show.trim())) return [];
    const base = c.name === "?blank" ? `Column ${colLetter(i)}` : c.size ? "Size" : c.qty ? "Qty" : c.bare ? c.name : cleanHead(c.head);
    let name = base;
    for (let k = 2; outNames.some((x) => x.toLowerCase() === name.toLowerCase()); k++) name = `${base} (${k})`;
    outNames.push(name);
    return [{ i, name }];
  });
  const exp = refuse ? "refused" as const : rows
    .filter((r) => outCols.some((c) => r[c.i].show.trim()))
    .map((r) => Object.fromEntries(outCols.map((c) => [c.name, r[c.i].show.trim()])));
  if (rows.some((r) => r.some((c) => c.kind === "empty") && r[si].kind === "empty")) what.push("row without size");

  // File
  void chance(0.3); // (was: CSV or xlsx)
  let file: File;
  {
    const wb = new ExcelJS.Workbook();
    const before = chance(0.3) ? int(1, 2) : 0;
    for (let b = 0; b < before; b++) wb.addWorksheet(pick(["READ ME", "Colors", "Info"]) + b).addRow(["hello", "size chart", "S M L"]);
    const name = chance(0.85) ? "Orders" : pick(["Sheet1", "Order", "Players"]);
    if (name !== "Orders" && before) what.push("sheet renamed, READ ME first");
    const ws = wb.addWorksheet(name);
    for (let t = 0; t < titles; t++) ws.addRow(t === 0 ? ["STANDARD ORDER SHEET"] : []);
    ws.addRow(heads);
    rows.forEach((r, k) => {
      const row = ws.addRow(r.map((c) => c.v));
      r.forEach((c, j) => { if (c.fmt) row.getCell(j + 1).numFmt = c.fmt; });
      if (hide && k % 3 === 0) row.hidden = true;
      if (gaps && k % 5 === 4) ws.addRow([]);
    });
    for (let t = 0; t < tail; t++) ws.addRow(cols.map((c) => (c.ignore ? n + t + 1 : null)));
    if (hide) ws.getColumn(int(1, cols.length)).hidden = true;
    if (chance(0.3)) wb.addWorksheet("Colors").addRow(["", "BODY"]);
    file = new File([await wb.xlsx.writeBuffer() as ArrayBuffer], "order.xlsx");
    what.push("xlsx");
  }
  return { id, file, exp, what };
}


describe("readOrderSheet: 1000 random messy sheets", () => {
  it("saves every cell exactly as Excel shows it", async () => {
    const fails: string[] = [];
    for (let id = 1; id <= 1000; id++) {
      const c = await makeCase(id);
      const got = await readOrderSheet(c.file);
      let why = "";
      if (c.exp === "refused") { if (!("error" in got)) why = "saved, should be refused"; }
      else if ("error" in got) why = `refused: ${got.error}`;
      else if (got.rows.length !== c.exp.length) why = `rows ${got.rows.length}, expected ${c.exp.length}`;
      else {
        const i = c.exp.findIndex((e, k) => JSON.stringify(got.rows[k]) !== JSON.stringify(Object.fromEntries(Object.keys(got.rows[k]).map((h) => [h, e[h]]))) || Object.keys(e).length !== Object.keys(got.rows[k]).length);
        if (i >= 0) why = `row ${i + 1}: got ${JSON.stringify(got.rows[i])}, expected ${JSON.stringify(c.exp[i])}`;
      }
      if (why) fails.push(`#${id} [${c.what.join(", ")}] ${why}`);
    }
    expect(fails).toEqual([]);
  }, 120_000);
});
