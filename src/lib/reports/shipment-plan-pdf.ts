import type { Content, TableCell } from "pdfmake/interfaces";
import type { PickedPlan } from "@/lib/domain/shipment-plan";
import { generatedLabel } from "./pending-excel";
import { band, BAND, gridLayout, headRow, renderPdf } from "./pdf-kit";
import { PLAN_HEADERS, planCells, planCustomerLine, planTotalsLine } from "./shipment-plan-excel";

const ROW_PT = 5.5, QTY_PT = 6;
/** Qty, Balance, Current Dept Qty and Weight a little bigger, as on the Pending order list. */
const QTY_COLS = new Set([11, 12, 14, 15]);
const CENTER_COLS = new Set([0, 1, 2, 3, 4, 5, 11, 12, 14, 15]);

/**
 * Shipment plan PDF (owner 2026-11-28): the Pending order list's look. "SHIPMENT PLAN" on top, all pieces and weight
 * on the left and when it was made on the right; each customer in a grey band with its qty and weight, then its
 * picked orders by section.
 */
export async function shipmentPlanPdf(r: PickedPlan, generatedAt: string): Promise<Buffer> {
  const n = PLAN_HEADERS.length;
  const cell = (c: string | number, k: number): TableCell => {
    const align = CENTER_COLS.has(k) ? { alignment: "center" as const } : {};
    const fontSize = QTY_COLS.has(k) ? QTY_PT : ROW_PT;
    // A little room between the lines of a value that wraps (owner 2026-11-28).
    return { text: String(c), fontSize, lineHeight: 1.3, verticalAlignment: "middle", ...align };
  };

  const head: Content = {
    table: {
      widths: ["*", "auto"],
      body: [
        [{ text: "SHIPMENT PLAN", bold: true, fontSize: 12, alignment: "center", fillColor: BAND, colSpan: 2, margin: [0, 2, 0, 2] }, {}],
        [
          { text: planTotalsLine(r), bold: true, fontSize: 8.5, verticalAlignment: "middle" },
          { text: `Generated: ${generatedLabel(generatedAt)}`, bold: true, fontSize: 8.5, alignment: "right", verticalAlignment: "middle" },
        ],
      ],
    },
    layout: gridLayout(99),
    margin: [0, 0, 0, 12],
  };

  const customers: Content[] = r.customers.map((c, i) => ({
    table: {
      headerRows: 2, keepWithHeaderRows: 1, dontBreakRows: true,
      // Order Name takes the room the shortfall columns had (owner 2026-11-28).
      widths: [38, 32, 30, 32, 40, 34, "*", 34, 34, 70, 36, 26, 26, 52, 28, 32],
      body: [
        band(n, planCustomerLine(c), true, 9),
        headRow(PLAN_HEADERS).map((h, k) => (CENTER_COLS.has(k) ? { ...(h as object), alignment: "center" } : h)) as TableCell[],
        ...c.orders.map((o) => planCells(o).map((x, k) => cell(x, k))),
      ],
    },
    layout: gridLayout(2),
    margin: [0, i ? 16 : 0, 0, 0],
  }) as Content);

  return renderPdf("Shipment plan", [head, ...(customers.length ? customers : [{ text: "No orders picked.", alignment: "center", margin: [0, 20, 0, 0] } as Content])]);
}
