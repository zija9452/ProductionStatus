import ExcelJS from "exceljs";
import { shortfallCells, type PendingRow } from "@/lib/domain/pending-report";
import { reportDate } from "./shipment-excel";
import type { PendingReportData } from "./pending-report";

/** The columns (owner 2026-11-21; Title Case headings like "Dept Qty", 2026-11-24), the same in the PDF and the Excel. */
export const PENDING_HEADERS = [
  "Order Date", "Priority", "Deadline", "Order #", "Order Name", "Categories", "Products", "Style & Cut", "Fabric",
  "Qty", "Balance", "Current Dept", "Current Dept Qty", "Shortfall Dept", "Shortfall Dept Qty",
] as const;

/** "21/11/2026 4:35 PM", Pakistan time: when the report was made. */
export const generatedLabel = (iso: string) => `${reportDate(iso)} ${new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" })}`;
export const totalsLine = (r: PendingReportData) => `All pending quantity: ${r.qty.toLocaleString("en-US")}  (${r.orders} order${r.orders === 1 ? "" : "s"})`;
export const customerLine = (c: PendingReportData["customers"][number]) => `${c.name}  |  Qty: ${c.qty.toLocaleString("en-US")}`;

/**
 * An order part's cells, in PENDING_HEADERS order. Its shortfall / confirmation entries are its last two cells (owner
 * 2026-11-24, no rows under it); their pieces are already in Qty and not in Current dept qty (no double count).
 */
export const orderCells = (o: PendingRow) => {
  const sf = shortfallCells(o.children);
  return [
    reportDate(o.orderDate), o.rush ? "Rush" : "Normal", o.deadline ? reportDate(o.deadline) : "—", o.code, o.name,
    o.categories || "—", o.products || "—", o.style || "—", o.fabric || "—", o.total, o.balance || "—", o.dept, o.deptQty, sf.dept, sf.qty,
  ];
};

const BOLD = { bold: true } as const;
const fill = (argb: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const HEAD_FILL = fill("FFC9C9C9"), BAND_FILL = fill("FFD9D9D9");

/**
 * Pending order list as Excel (owner 2026-11-21): "By customer" as in the PDF, and "All rows" (one row per order and
 * entry, with the customer) for filtering and totals.
 */
export async function pendingReportWorkbook(r: PendingReportData): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "J&S Sportswear Portal";
  const n = PENDING_HEADERS.length;
  const thin = { style: "thin" as const, color: { argb: "FF000000" } };
  const grid = (row: ExcelJS.Row) => { for (let c = 1; c <= n; c++) row.getCell(c).border = { top: thin, left: thin, bottom: thin, right: thin }; };
  const bandRow = (ws: ExcelJS.Worksheet, text: string, size: number) => {
    const row = ws.addRow([text]);
    ws.mergeCells(row.number, 1, row.number, n);
    const c = row.getCell(1);
    c.font = { bold: true, size }; c.alignment = { horizontal: "center", vertical: "middle" }; c.fill = BAND_FILL;
    grid(row);
  };

  const ws = wb.addWorksheet("By customer");
  bandRow(ws, "PENDING ORDER LIST", 14);
  const top = ws.addRow([totalsLine(r)]);
  ws.mergeCells(top.number, 1, top.number, 7);
  ws.mergeCells(top.number, 8, top.number, n);
  top.getCell(8).value = `Generated: ${generatedLabel(r.generatedAt)}`;
  top.getCell(1).font = BOLD; top.getCell(8).font = BOLD;
  top.getCell(8).alignment = { horizontal: "right" };
  grid(top);
  ws.addRow([]);
  for (const c of r.customers) {
    bandRow(ws, customerLine(c), 12);
    const h = ws.addRow([...PENDING_HEADERS]);
    h.font = BOLD; h.alignment = { vertical: "middle", wrapText: true };
    h.eachCell((x) => { x.fill = HEAD_FILL; });
    grid(h);
    for (const o of c.orders) {
      const row = ws.addRow(orderCells(o)); row.alignment = { vertical: "middle", wrapText: true }; grid(row);
    }
    ws.addRow([]);
  }
  ws.columns.forEach((c, i) => { c.width = [14, 14, 14, 14, 68, 16, 16, 44, 16, 8, 9, 24, 10, 26, 10][i] ?? 14; });

  const all = wb.addWorksheet("All rows");
  const head = all.addRow(["Customer", ...PENDING_HEADERS]);
  head.font = BOLD;
  head.eachCell((x) => { x.fill = HEAD_FILL; });
  for (const c of r.customers) for (const o of c.orders) all.addRow([c.name, ...orderCells(o)]).alignment = { vertical: "middle", wrapText: true };
  all.views = [{ state: "frozen", ySplit: 1 }];
  all.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: n + 1 } };
  all.columns.forEach((c) => { c.width = 15; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}
