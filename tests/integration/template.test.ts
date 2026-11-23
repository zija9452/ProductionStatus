import ExcelJS from "exceljs";
import { expect, it } from "vitest";
import { expandRows, parseSheetRows, SHEET_MSG, sizeCounts, TEMPLATE_HEADERS } from "@/lib/domain/sheet";

/** Reads the real J&S template the same way the browser does (cell text, "Orders" sheet). */
it("parses Standard_Order_Template.xlsx: all 19 headers, text values, normalised sizes", async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile("public/Standard_Order_Template.xlsx");
  const ws = wb.getWorksheet("Orders")!;
  const raw: string[][] = [];
  ws.eachRow({ includeEmpty: true }, (row) => {
    const cells: string[] = [];
    row.eachCell({ includeEmpty: true }, (cell, col) => { cells[col - 1] = cell.text ?? ""; });
    raw.push(Array.from(cells, (c) => c ?? ""));
  });
  // The example rows say DUMMY (owner 2026-10-28): sent back as is, the template is refused.
  expect(parseSheetRows(raw)).toEqual({ error: SHEET_MSG.dummy });
  const r = parseSheetRows(raw.map((row) => row.map((c) => c.replace(/^DUMMY ?/, ""))));
  if ("error" in r) throw new Error(r.error);
  expect(r.headers).toEqual([...TEMPLATE_HEADERS]);
  expect(r.rows[0]["Back Number"]).toBe("07");
  expect(r.rows[0].Size).toBe("L");
  // Qty (owner 2026-10-28): 5 rows of 1 and one row of 3 = 8 pieces, 8 rows for staff.
  expect(Object.values(sizeCounts(r.rows)).reduce((a, b) => a + b, 0)).toBe(8);
  expect(expandRows(r).rows).toHaveLength(8);
  expect(expandRows(r).headers).not.toContain("Qty");
});
