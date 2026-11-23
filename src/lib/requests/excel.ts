import ExcelJS from "exceljs";
import { colorLabel, pickName } from "@/lib/domain/order";
import { TEMPLATE_HEADERS, totalPieces } from "@/lib/domain/sheet";
import type { RequestDetail } from "./queries";

const norm = (h: string) => h.toLowerCase().replace(/\s+/g, " ").trim();

/** Sets every cell of a row as text, so "07" stays "07" when opened in Excel. */
function addTextRow(ws: ExcelJS.Worksheet, values: (string | number | null | undefined)[]) {
  const row = ws.addRow(values.map((v) => (v === null || v === undefined ? "" : String(v))));
  row.eachCell((c) => { c.numFmt = "@"; });
  return row;
}

/**
 * Order sheet download in the J&S template format (spec §6.4 staff download): "Orders" sheet(s) with the title row,
 * the 18 template columns plus extra customer columns; "Order info"; "Colors". All cells are text.
 */
export async function orderWorkbook(r: RequestDetail): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "J&S Sportswear Portal";
  const sheets = r.sheets.filter((s) => s.mode === "sheet");
  sheets.forEach((s, i) => {
    const extra = s.headers.filter((h) => !TEMPLATE_HEADERS.some((t) => norm(t) === norm(h)));
    const head = [...TEMPLATE_HEADERS, ...extra];
    const ws = wb.addWorksheet(sheets.length > 1 ? `Orders ${i + 1}` : "Orders");
    addTextRow(ws, ["STANDARD ORDER SHEET"]);
    addTextRow(ws, head).font = { bold: true };
    for (const row of s.rows) {
      const byNorm = new Map(Object.entries(row).map(([k, v]) => [norm(k), v]));
      addTextRow(ws, head.map((h) => byNorm.get(norm(h)) ?? ""));
    }
    ws.columns.forEach((c) => { c.width = 14; });
  });

  const info = wb.addWorksheet("Order info");
  const infoRows: (string | number)[][] = [
    ["Order", r.code], ["Customer", r.customerName], ["Order name", r.title],
    ["Type", r.kind === "addon" ? "Add-on" : "New order"], ["From mockup", r.parentCodes.join(", ")], ["Deadline", r.rush ? "Rush" : r.neededBy ?? "Normal"], [],
    ["Category", "Mockup", "Fabric", "Colors", "Route", "Quantity"],
    ...r.items.map((it) => [it.categoryName, pickName(it.mockupCode), it.fabric ?? "", colorLabel(it.colorType), it.route === "cutting" ? "Straight to Cutting" : it.route === "printing" ? "Printing" : "", totalPieces(it.sizes)]),
  ];
  infoRows.forEach((v) => addTextRow(info, v));
  info.getColumn(1).width = 18; info.getColumn(2).width = 28;

  // The customer's own Colors sheet when they filled it (owner 2026-11-10), else the empty template one.
  const colors = wb.addWorksheet("Colors");
  const given = sheets.find((s) => s.given?.colors?.length)?.given?.colors;
  (given ?? [["", "BODY", "STRIPE", "TEXT"], ["C", "", "", ""], ["M", "", "", ""], ["Y", "", "", ""], ["K", "", "", ""]]).forEach((v) => addTextRow(colors, v));

  return Buffer.from(await wb.xlsx.writeBuffer());
}
