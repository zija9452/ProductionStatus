import ExcelJS from "exceljs";
import type { PendingChild, PendingRow } from "@/lib/domain/pending-report";
import { usDate } from "./shipment-excel";
import type { PendingReportData } from "./pending-report";

/** The columns (owner 2026-11-21), the same in the PDF and the Excel. */
export const PENDING_HEADERS = [
  "Order date", "Priority", "Deadline", "Order type", "Order #", "Order name", "Categories", "Products", "Style & cut", "Fabric",
  "Qty", "Current dept", "Current dept qty",
] as const;

/** "11/21/2026 4:35 PM", Pakistan time: when the report was made. */
export const generatedLabel = (iso: string) => `${usDate(iso)} ${new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" })}`;
export const totalsLine = (r: PendingReportData) => `All pending quantity: ${r.qty.toLocaleString("en-US")}  (${r.orders} order${r.orders === 1 ? "" : "s"})`;
export const customerLine = (c: PendingReportData["customers"][number]) => `${c.name}  |  Qty: ${c.qty.toLocaleString("en-US")}`;

/** An order part's cells, in PENDING_HEADERS order. */
export const orderCells = (o: PendingRow) => [
  usDate(o.orderDate), o.rush ? "Rush" : "Normal", o.deadline ? usDate(o.deadline) : "—", o.type, o.code, o.name,
  o.categories || "—", o.products || "—", o.style || "—", o.fabric || "—", o.qty, o.dept, o.deptQty,
];
/**
 * A shortfall / confirmation entry under its order: only what is its own. Its pieces are already in the order's Qty, so its
 * Qty cell stays empty (owner 2026-11-21: no double count); they show as its Current dept qty.
 */
export const childCells = (c: PendingChild) => ["", "", "", c.type, `› ${c.code}`, "", "", "", "", "", "", c.dept, c.qty];

const BOLD = { bold: true } as const;
const fill = (argb: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const HEAD_FILL = fill("FFC9C9C9"), BAND_FILL = fill("FFD9D9D9"), CHILD_FILL = fill("FFF2F2F2");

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
      for (const ch of o.children) {
        const cr = ws.addRow(childCells(ch)); cr.alignment = { vertical: "middle" };
        cr.eachCell({ includeEmpty: true }, (x) => { x.fill = CHILD_FILL; });
        grid(cr);
      }
    }
    ws.addRow([]);
  }
  ws.columns.forEach((c, i) => { c.width = [12, 9, 12, 16, 18, 34, 16, 16, 22, 16, 8, 24, 10][i] ?? 14; });

  const all = wb.addWorksheet("All rows");
  const head = all.addRow(["Customer", ...PENDING_HEADERS]);
  head.font = BOLD;
  head.eachCell((x) => { x.fill = HEAD_FILL; });
  for (const c of r.customers) for (const o of c.orders) {
    all.addRow([c.name, ...orderCells(o)]);
    for (const ch of o.children) all.addRow([c.name, ...childCells(ch)]);
  }
  all.views = [{ state: "frozen", ySplit: 1 }];
  all.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: n + 1 } };
  all.columns.forEach((c) => { c.width = 15; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}
