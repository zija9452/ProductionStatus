import ExcelJS from "exceljs";
import { dayLabel } from "@/lib/domain/request";
import type { ShipmentReportData, ShipmentReportQuery } from "./shipment-report";

/** The order lines' columns (owner 2026-11-21), the same in the PDF and the Excel. */
export const LINE_HEADERS = [
  "Order date", "Priority", "Order #", "Order type", "Order name", "Qty (shipped)", "Categories", "Products", "Style and cut", "Fabric", "Status",
] as const;

export const rangeLabel = (q: { from: string; to: string }) => (q.from === q.to ? dayLabel(q.from) : `${dayLabel(q.from)} – ${dayLabel(q.to)}`);
export const kg = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })} kg`;
/** "18/11/2026", day first (owner 2026-11-24, everywhere): a day (YYYY-MM-DD) as it is, a time as its day in Pakistan. */
export const reportDate = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`
  : new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Karachi" }));
/** One order line's cells, in LINE_HEADERS order. */
export const lineCells = (l: ShipmentReportData["boxes"][number]["lines"][number]) => [
  reportDate(l.orderDate), l.rush ? "Rush" : "Normal", l.code, l.type, l.name, l.qty, l.categories || "—", l.products || "—", l.style || "—", l.fabric || "—", l.status,
];
/** The box's three heading lines, as in the owner's report format (2026-11-21). */
export const boxLines = (b: ShipmentReportData["boxes"][number]) => [
  `${reportDate(b.date)}  |  ${b.customerName}  |  Box # ${b.boxNo}`,
  `${b.courier}  |  ${b.trackingNo}`,
  `Total Qty in Box: ${b.qty}  |  Box Weight: KG ${b.weight.toFixed(2)}`,
];

const BOLD = { bold: true } as const;
const HEAD_FILL: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFC9C9C9" } };
/** The box's three lines: lighter than the column headings (owner 2026-11-21). */
const BAND_FILL: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9D9D9" } };

/**
 * Shipment report as Excel (owner 2026-11-21): "By box" as in the PDF (each box's three heading lines, then its
 * orders), and "All rows", one row per order line with its box's details, for filtering and totals in Excel.
 */
export async function shipmentReportWorkbook(q: ShipmentReportQuery, r: ShipmentReportData): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "J&S Sportswear Portal";

  // Each box a bordered grid, as the owner's format (2026-11-21): its three lines centred over the columns, in grey.
  const ws = wb.addWorksheet("By box");
  const n = LINE_HEADERS.length;
  const thin = { style: "thin" as const, color: { argb: "FF000000" } };
  const grid = (row: ExcelJS.Row) => { for (let c = 1; c <= n; c++) row.getCell(c).border = { top: thin, left: thin, bottom: thin, right: thin }; };
  for (const b of r.boxes) {
    for (const [k, text] of boxLines(b).entries()) {
      const row = ws.addRow([text]);
      ws.mergeCells(row.number, 1, row.number, n);
      const c = row.getCell(1);
      c.font = { bold: k !== 1, size: k === 0 ? 12 : 11 };
      c.alignment = { horizontal: "center", vertical: "middle" };
      c.fill = BAND_FILL;
      grid(row);
    }
    const h = ws.addRow([...LINE_HEADERS]);
    h.font = BOLD;
    h.alignment = { vertical: "middle", wrapText: true };
    h.eachCell((c) => { c.fill = HEAD_FILL; });
    grid(h);
    for (const l of b.lines) { const row = ws.addRow(lineCells(l)); row.alignment = { vertical: "middle", wrapText: true }; grid(row); }
    ws.addRow([]);
  }
  ws.columns.forEach((c, i) => { c.width = [13, 9, 14, 20, 40, 12, 18, 18, 22, 18, 17][i] ?? 14; });

  const all = wb.addWorksheet("All rows");
  const head = all.addRow(["Ship date", "Customer", "Shipment", "Box #", "Courier", "Tracking #", "Box weight (kg)", ...LINE_HEADERS]);
  head.font = BOLD;
  head.eachCell((c) => { c.fill = HEAD_FILL; });
  for (const b of r.boxes) for (const l of b.lines) all.addRow([reportDate(b.date), b.customerName, b.code, b.boxNo, b.courier, b.trackingNo, b.weight, ...lineCells(l)]);
  all.views = [{ state: "frozen", ySplit: 1 }];
  all.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 7 + LINE_HEADERS.length } };
  all.columns.forEach((c) => { c.width = 15; });

  return Buffer.from(await wb.xlsx.writeBuffer());
}
