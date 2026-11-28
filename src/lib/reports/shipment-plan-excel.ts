import ExcelJS from "exceljs";
import { approvalLabel, kgLabel, sectionLabel, type PickedPlan, type PlanOrder } from "@/lib/domain/shipment-plan";
import { generatedLabel, orderCells, PENDING_HEADERS } from "./pending-excel";
import { reportDate } from "./shipment-excel";

/**
 * The Shipment plan's columns (owner 2026-11-28: as the Pending order list): its section first, when it was approved
 * after Deadline, and its pending weight last; no Shortfall Dept / Shortfall Dept Qty (it all ships together).
 */
const SHOWN = PENDING_HEADERS.length - 2;
export const PLAN_HEADERS = ["Plan", ...PENDING_HEADERS.slice(0, 3), "Approved", ...PENDING_HEADERS.slice(3, SHOWN), "Weight (kg)"] as const;

/** "TP 20/11/2026", "Conf. 25/11/2026", "Order 18/11/2026", or "On confirmation" / "Test print waiting". */
export const approvedCell = (o: PlanOrder) => approvalLabel(o, reportDate, true);
/**
 * The weight: "12.35", "~8.20" when worked out from the average (partly shipped), "No weight" when one is missing.
 * "~", not "≈": the PDF's built-in font has no "≈" (it printed as overlapping letters).
 */
export const weightCell = (o: PlanOrder) => (o.kg === null ? "No weight" : `${o.approx ? "~" : ""}${o.kg.toFixed(2)}`);

export const planCells = (o: PlanOrder) => {
  const c = orderCells(o);
  return [sectionLabel(o.section), ...c.slice(0, 3), approvedCell(o), ...c.slice(3, SHOWN), weightCell(o)];
};

const missingNote = (n: number) => (n ? `  (${n} without weight)` : "");
export const planTotalsLine = (r: PickedPlan) =>
  `Qty: ${r.qty.toLocaleString("en-US")}  (${r.count} order${r.count === 1 ? "" : "s"})  |  Weight: ${kgLabel(r.kg)}${missingNote(r.missing)}`;
export const planCustomerLine = (c: PickedPlan["customers"][number]) =>
  `${c.name}  |  Qty: ${c.qty.toLocaleString("en-US")}  |  Weight: ${kgLabel(c.kg)}${missingNote(c.missing)}`;

const BOLD = { bold: true } as const;
const fill = (argb: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const HEAD_FILL = fill("FFC9C9C9"), BAND_FILL = fill("FFD9D9D9");

/** Shipment plan as Excel, in the Pending order list's look: "By customer" as in the PDF, and "All rows" to filter. */
export async function shipmentPlanWorkbook(r: PickedPlan, generatedAt: string): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "J&S Sportswear Portal";
  const n = PLAN_HEADERS.length;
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
  bandRow(ws, "SHIPMENT PLAN", 14);
  const top = ws.addRow([planTotalsLine(r)]);
  ws.mergeCells(top.number, 1, top.number, 10);
  ws.mergeCells(top.number, 11, top.number, n);
  top.getCell(11).value = `Generated: ${generatedLabel(generatedAt)}`;
  top.getCell(1).font = BOLD; top.getCell(11).font = BOLD;
  top.getCell(11).alignment = { horizontal: "right" };
  grid(top);
  ws.addRow([]);
  for (const c of r.customers) {
    bandRow(ws, planCustomerLine(c), 12);
    const h = ws.addRow([...PLAN_HEADERS]);
    h.font = BOLD; h.alignment = { vertical: "middle", wrapText: true };
    h.eachCell((x) => { x.fill = HEAD_FILL; });
    grid(h);
    for (const o of c.orders) {
      const row = ws.addRow(planCells(o)); row.alignment = { vertical: "middle", wrapText: true }; grid(row);
    }
    ws.addRow([]);
  }
  ws.columns.forEach((c, i) => { c.width = [18, 14, 14, 14, 16, 14, 96, 16, 16, 44, 16, 8, 9, 24, 10, 12][i] ?? 14; });

  const all = wb.addWorksheet("All rows");
  const head = all.addRow(["Customer", ...PLAN_HEADERS]);
  head.font = BOLD;
  head.eachCell((x) => { x.fill = HEAD_FILL; });
  for (const c of r.customers) for (const o of c.orders) all.addRow([c.name, ...planCells(o)]).alignment = { vertical: "middle", wrapText: true };
  all.views = [{ state: "frozen", ySplit: 1 }];
  all.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: n + 1 } };
  all.columns.forEach((c) => { c.width = 15; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}
