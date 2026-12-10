import type { Content, ContentTable, TableCell } from "pdfmake/interfaces";
import type { PriceListRow } from "@/lib/admin/queries";
import { fabricLines, money, pieceLabel, rushLabel, type Rush } from "@/lib/domain/prices";
import { renderPdf, wrapGap } from "./pdf-kit";

/**
 * The PDF looks like the sheet on screen (owner 2026-12-09: "pdf bhi ui ki tarah, same width, borders, name"): A4
 * portrait, the J&S logo and "SS SPORTS PRICE LIST" centred over a thick line, one table with Category | Item | Fabric |
 * Price, a centred mid-grey "SINGLE PIECE" / "KIT" heading row before each part, light lines round every cell, and in the Price cell the normal
 * price with its Oversize prices underneath.
 */
/** As on screen: HEAD the light grey column header; TINT the mid-grey "Single Piece" / "Kit" rows (white letters). */
const LINE = "#8A8F94", HEAD = "#E8E8E8", TINT = "#5F6368";
/** Sizes and room as on screen (owner 2026-12-09: the PDF as attractive as the UI). */
const PT = 10.5;

const th = (text: string): TableCell => ({ text: text.toUpperCase(), bold: true, fontSize: 10, characterSpacing: 0.6, fillColor: HEAD, margin: [0, 2, 0, 2] });
/** A wrapped value gets the same room between its lines as the Shipment and Pending reports (owner 2026-12-09). */
const td = (text: string): TableCell => ({ text, fontSize: PT, ...wrapGap(PT) });

/** "Normal $13.00" bold, then "2XL $15.00"… in grey, prices to the right, as on screen. */
const priceCell = (r: PriceListRow): ContentTable => ({
  table: {
    widths: ["auto", "auto"],
    body: [
      [{ text: "Normal", bold: true, fontSize: PT }, { text: money(r.price, r.currency), bold: true, fontSize: PT, alignment: "right" as const }],
      ...r.sizePrices.map((x) => [{ text: x.size, fontSize: PT }, { text: money(x.price, r.currency), fontSize: PT, alignment: "right" as const }]),
    ],
  },
  layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 10, paddingTop: () => 1.5, paddingBottom: () => 1.5 },
});

/** `logo`: the J&S logo as a PNG data URL (left of the title, as on screen), or null when it could not be read. */
/** `rush`: the customer's rush charge, a line under the table (owner 2026-12-09). */
export function priceListPdf(customerName: string, rows: PriceListRow[], logo: string | null, rush: Rush | null = null): Promise<Buffer> {
  const body: TableCell[][] = [["Category", "Item", "Fabric", "Price"].map(th)];
  for (const [title, list] of [["Single Piece", rows.filter((r) => r.kind === "single")], ["Kit", rows.filter((r) => r.kind === "kit")]] as const) {
    if (!list.length) continue;
    body.push([{ text: title.toUpperCase(), bold: true, fontSize: 10, characterSpacing: 0.8, color: "#ffffff", margin: [0, 2, 0, 2], fillColor: TINT, alignment: "center", colSpan: 4 }, {}, {}, {}]);
    // A kit: each piece on its own line, its fabric named by product (owner 2026-12-09).
    for (const r of list) body.push([td(r.group), td(r.pieces.map(pieceLabel).join("\n")), td(fabricLines(r.pieces).join("\n")), priceCell(r)]);
  }
  const content: Content[] = [
    // The title bar (owner 2026-12-09, like the screen): small logo | "SS SPORTS PRICE LIST" (owner: no company name text).
    {
      table: {
        widths: [50, "*", 50],
        // The J&S logo, the title centred on the page (the empty right cell matches the left).
        body: [[
          logo ? { image: logo, width: 32, margin: [0, 1, 0, 1] } : { text: "" },
          { text: `${customerName} Price List`.toUpperCase(), bold: true, fontSize: 17, characterSpacing: 0.6, alignment: "center", margin: [0, 7, 0, 0] },
          { text: "" },
        ]],
      },
      // No line after the logo, none at the bottom: the table starts right under it (owner 2026-12-09).
      layout: { hLineWidth: (i) => (i === 0 ? 0.6 : 0), vLineWidth: (i, node) => (i === 0 || i === node.table.widths!.length ? 0.6 : 0), hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: (i) => (i === 0 ? 12 : 4) },
      margin: [0, 0, 0, 0],
    },
    {
      table: { headerRows: 1, dontBreakRows: true, widths: ["auto", "*", "*", "auto"], body },
      layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: () => 7, paddingRight: () => 7, paddingTop: () => 5, paddingBottom: () => 5 },
    },
  ];
  if (rush) content.push({
    table: { widths: ["*"], body: [[{ text: [{ text: "Rush charge: ", bold: true }, rushLabel(rush)], fontSize: PT }]] },
    layout: { hLineWidth: (i) => (i === 0 ? 0 : 0.6), vLineWidth: () => 0.6, hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: () => 7, paddingRight: () => 7, paddingTop: () => 5, paddingBottom: () => 5 },
  });
  return renderPdf(`${customerName} Price List`, content, { portrait: true, font: "Roboto" });
}
