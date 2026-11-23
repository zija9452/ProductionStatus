"use client";

import type { Cell } from "exceljs";
import { parseSheetRows, SHEET_MSG, type Sheet } from "@/lib/domain/sheet";

/**
 * A number as Excel shows it in the plain formats: "00" (7 → 07), "0.00" (7 → 7.00), "#,##0" (1000 → 1,000), "0%"
 * (0.5 → 50%). Any other format: the number as it is.
 */
function shownNumber(v: number, fmt: string): string {
  const f = /^(#,##)?(0+)(?:\.(0+))?(%)?$/.exec(fmt.split(";")[0]);
  if (!f) return String(v);
  const n = f[4] ? v * 100 : v;
  const [int, dec] = Math.abs(n).toFixed(f[3]?.length ?? 0).split(".");
  const whole = int.padStart(f[2].length, "0").replace(f[1] ? /\B(?=(\d{3})+$)/g : /$^/, ",");
  return `${n < 0 ? "-" : ""}${whole}${dec ? `.${dec}` : ""}${f[4] ?? ""}`;
}

/**
 * The text Excel shows in a cell (owner 2026-11-10: exactly the customer's file): numbers in their format, TRUE/FALSE,
 * a date as 2026-01-07, a formula its result.
 */
function shownText(c: Cell): string {
  const v = c.result !== undefined ? c.result : c.value;
  if (typeof v === "number") return shownNumber(v, c.numFmt ?? "");
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return c.text ?? "";
}

/**
 * Reads an order sheet in the browser: .xlsx only (owner 2026-11-10: customers send Excel), via exceljs loaded when needed.
 * Uses the "Orders" sheet when present, else the first with a Size heading, else the first; every cell is read as the text shown in Excel
 * (so "07" stays "07").
 */
export async function readOrderSheet(file: File): Promise<Sheet | { error: string }> {
  try {
    if (!/\.xlsx$/i.test(file.name)) return { error: SHEET_MSG.notXlsx };
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const grid = (ws: (typeof wb.worksheets)[number]) => {
      const raw: string[][] = [];
      ws.eachRow({ includeEmpty: true }, (row) => {
        const cells: string[] = [];
        row.eachCell({ includeEmpty: true }, (cell, col) => { cells[col - 1] = shownText(cell); });
        raw.push(Array.from(cells, (c) => c ?? ""));
      });
      return raw;
    };
    // "Orders", else the first sheet with a Size heading (a renamed sheet after READ ME), else the first.
    const grids = wb.worksheets.map((ws) => ({ name: ws.name, raw: grid(ws) }));
    const hasSize = (raw: string[][]) => raw.some((r) => r.some((c) => c.replace(/\s+/g, " ").trim().toLowerCase() === "size"));
    const g = grids.find((x) => x.name === "Orders") ?? grids.find((x) => hasSize(x.raw)) ?? grids[0];
    if (!g) return { error: SHEET_MSG.unreadable };
    const sheet = parseSheetRows(g.raw);
    // The template's "Colors" sheet (CMYK) as it shows, so production has it without opening the file (owner 2026-11-10).
    const colors = grids.find((x) => x.name.trim().toLowerCase() === "colors" && x !== g)?.raw.map((r) => r.map((c) => c.trim()));
    while (colors?.length && colors.at(-1)!.every((c) => !c)) colors.pop();
    return "error" in sheet || !colors?.some((r) => r.some(Boolean)) ? sheet : { ...sheet, colors };
  } catch {
    return { error: SHEET_MSG.unreadable };
  }
}
