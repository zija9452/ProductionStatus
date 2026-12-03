import type { Content } from "pdfmake/interfaces";
import { boxLines, LINE_HEADERS, lineCells, rangeLabel } from "./shipment-excel";
import type { ShipmentReportData, ShipmentReportQuery } from "./shipment-report";
import { band, BODY_PT, gridLayout, headRow, renderPdf, wrapGap } from "./pdf-kit";

/**
 * Shipment report PDF in the owner's format (2026-11-21, from their printed report): each box one bordered grid; on
 * top, centred in grey, "date | customer | Box #", "courier | tracking #", "Total Qty in Box | Box Weight"; then the
 * column headings and one row per order. The box's top rows repeat when it runs onto the next page.
 */
export async function shipmentReportPdf(q: ShipmentReportQuery, r: ShipmentReportData): Promise<Buffer> {
  const n = LINE_HEADERS.length;
  const boxes: Content[] = r.boxes.map((b, i) => {
    const [l1, l2, l3] = boxLines(b);
    return {
      table: {
        // The box heading never sits alone at a page end: it moves with its first order row.
        headerRows: 4, keepWithHeaderRows: 1, dontBreakRows: true,
        // Order name takes all the room left (owner 2026-11-21: wider).
        widths: [44, 32, 48, 58, "*", 42, 56, 48, 80, 54, 56],
        body: [
          band(n, l1, true, 9), band(n, l2, false, 8), band(n, l3, true, 8),
          headRow(LINE_HEADERS),
          ...b.lines.map((l) => lineCells(l).map((c, k) => ({
            text: String(c), fontSize: BODY_PT, verticalAlignment: "middle" as const, ...wrapGap(BODY_PT), ...(k === 5 ? { alignment: "center" as const } : {}),
          }))),
        ],
      },
      layout: gridLayout(4),
      margin: [0, i ? 16 : 0, 0, 0],
    } as Content;
  });
  return renderPdf(`Shipment report · ${r.customerName} · ${rangeLabel(q)}`, boxes);
}
