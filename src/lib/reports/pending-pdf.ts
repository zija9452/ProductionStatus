import type { Content, TableCell } from "pdfmake/interfaces";
import { childCells, customerLine, generatedLabel, orderCells, PENDING_HEADERS, totalsLine } from "./pending-excel";
import type { PendingReportData } from "./pending-report";
import { band, BAND, BODY_PT, gridLayout, headRow, renderPdf } from "./pdf-kit";

/** A shortfall / confirmation row under its order, lightly shaded so it reads as part of it. */
const CHILD_FILL = "#f2f2f2";
const QTY_COLS = new Set([10, 12]);

/**
 * Pending order list PDF (owner 2026-11-21): "PENDING ORDER LIST" on top; under it all pending quantity on the left and
 * when it was made on the right; then each customer (newest order first) with its name and qty in a grey band, the
 * column headings, its orders, and each order's shortfall / confirmation entries under it. In the Shipment report's
 * look (black text and lines, grey bands).
 */
export async function pendingReportPdf(r: PendingReportData): Promise<Buffer> {
  const n = PENDING_HEADERS.length;
  const cell = (c: string | number, k: number, extra: object = {}): TableCell => ({
    text: String(c), fontSize: BODY_PT, verticalAlignment: "middle", ...(QTY_COLS.has(k) ? { alignment: "center" } : {}), ...extra,
  });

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
      // Order name takes the room left.
      widths: [40, 30, 40, 54, 58, "*", 50, 44, 72, 50, 24, 74, 34],
      body: [
        band(n, customerLine(c), true, 9),
        headRow(PENDING_HEADERS),
        ...c.orders.flatMap((o) => [
          orderCells(o).map((x, k) => cell(x, k)),
          ...o.children.map((ch) => childCells(ch).map((x, k) => cell(x, k, { fillColor: CHILD_FILL }))),
        ]),
      ],
    },
    layout: gridLayout(2),
    margin: [0, i ? 16 : 0, 0, 0],
  }) as Content);

  return renderPdf("Pending order list", [head, ...(customers.length ? customers : [{ text: "No pending orders.", alignment: "center", margin: [0, 20, 0, 0] } as Content])]);
}
