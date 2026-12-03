import type { Content, TableCell } from "pdfmake/interfaces";
import { customerLine, generatedLabel, orderCells, PENDING_HEADERS, totalsLine } from "./pending-excel";
import type { PendingReportData } from "./pending-report";
import { band, BAND, gridLayout, headRow, renderPdf, wrapGap } from "./pdf-kit";
/** Row content (owner 2026-11-24): 5.5pt, normal weight (bold was tried and dropped). */
const ROW_PT = 5.5;
/** Qty, Balance, Current Dept Qty and Shortfall Dept Qty a little bigger (owner 2026-11-24). */
const QTY_COLS = new Set([9, 10, 12, 14]);
const QTY_PT = 6;
/** Centred, heading and rows: the qty columns, and Order Date, Priority, Deadline, Order # (owner 2026-11-24). */
const CENTER_COLS = new Set([0, 1, 2, 3, 9, 10, 12, 14]);
/** Shortfall dept and its qty: one line per department, kept on one line so each qty sits beside its department. */
const LINE_COLS = new Set([13, 14]);

/**
 * Pending order list PDF (owner 2026-11-21): "PENDING ORDER LIST" on top; under it all pending quantity on the left and
 * when it was made on the right; then each customer (newest order first) with its name and qty in a grey band, the
 * column headings, its orders, each with its shortfall / confirmation entries in its last two columns. In the Shipment report's
 * look (black text and lines, grey bands).
 */
export async function pendingReportPdf(r: PendingReportData): Promise<Buffer> {
  const n = PENDING_HEADERS.length;
  const cell = (c: string | number, k: number): TableCell => {
    const align = CENTER_COLS.has(k) ? { alignment: "center" as const } : {};
    const fontSize = QTY_COLS.has(k) ? QTY_PT : ROW_PT;
    // A small gap between two entries (owner 2026-11-24), the same in both columns so each qty stays beside its dept:
    // the smaller dept lines get the qty lines' height.
    if (LINE_COLS.has(k)) {
      const lines = String(c).split("\n");
      const lineHeight = QTY_PT / fontSize;
      return { stack: lines.map((t, i) => ({ text: t, noWrap: true, lineHeight, margin: [0, 0, 0, i < lines.length - 1 ? 3 : 0], ...align })), fontSize, verticalAlignment: "middle" };
    }
    return { text: String(c), fontSize, verticalAlignment: "middle", ...wrapGap(fontSize), ...align };
  };

  const head: Content = {
    table: {
      widths: ["*", "*"],
      body: [
        [{ text: "PENDING ORDER LIST", bold: true, fontSize: 12, alignment: "center", fillColor: BAND, colSpan: 2, margin: [0, 2, 0, 2] }, {}],
        [
          { text: totalsLine(r), bold: true, fontSize: 8.5, verticalAlignment: "middle" },
          { text: `Generated: ${generatedLabel(r.generatedAt)}`, bold: true, fontSize: 8.5, alignment: "right", verticalAlignment: "middle" },
        ],
      ],
    },
    layout: gridLayout(99),
    margin: [0, 0, 0, 12],
  };

  const customers: Content[] = r.customers.map((c, i) => ({
    table: {
      // The customer's band and headings repeat on a new page, and never sit alone at a page end.
      headerRows: 2, keepWithHeaderRows: 1, dontBreakRows: true,
      // Order date, Priority, Deadline and Order # the same width; Order name takes the room left, about twice what it had (owner 2026-11-24).
      widths: [34, 34, 34, 34, "*", 36, 36, 88, 38, 28, 28, 58, 30, 62, 30],
      body: [
        band(n, customerLine(c), true, 9),
        // Centred headings over centred columns (owner 2026-11-24).
        headRow(PENDING_HEADERS).map((h, k) => (CENTER_COLS.has(k) ? { ...(h as object), alignment: "center" } : h)) as TableCell[],
        ...c.orders.map((o) => orderCells(o).map((x, k) => cell(x, k))),
      ],
    },
    layout: gridLayout(2),
    margin: [0, i ? 16 : 0, 0, 0],
  }) as Content);

  return renderPdf("Pending order list", [head, ...(customers.length ? customers : [{ text: "No pending orders.", alignment: "center", margin: [0, 20, 0, 0] } as Content])]);
}
