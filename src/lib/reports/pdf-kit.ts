import pdfmake from "pdfmake";
import type { Content, TableCell, TableLayout, TDocumentDefinitions } from "pdfmake/interfaces";

// PDF's own fonts (no font files to ship); nothing is fetched from a URL or the disk while building.
pdfmake.setFonts({ Helvetica: { normal: "Helvetica", bold: "Helvetica-Bold", italics: "Helvetica-Oblique", bolditalics: "Helvetica-BoldOblique" } });
pdfmake.setUrlAccessPolicy(() => false);
const STD = new Set(["Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-BoldOblique"]);
pdfmake.setLocalAccessPolicy((p) => STD.has(p));

/**
 * The reports' one PDF look (owner 2026-11-21, from their printed report): black text and grid lines, grey heading
 * bands, darker grey column headings; headings 6.5pt, content 5.5pt, all in the middle of their cells.
 */
export const INK = "#000000", GRID = "#000000", BAND = "#d9d9d9", HEAD = "#c9c9c9", MUTED = "#6b6b6b";
export const HEAD_PT = 6.5, BODY_PT = 5.5;

/** A grey band across all `n` columns, centred (a box's or a customer's heading line). */
export const band = (n: number, text: string, bold: boolean, fontSize: number, fill = BAND): TableCell[] =>
  [{ text, bold, fontSize, alignment: "center", verticalAlignment: "middle", fillColor: fill, colSpan: n, margin: [0, 1, 0, 1] }, ...Array.from({ length: n - 1 }, () => ({}))];

/** The column headings row. */
export const headRow = (headers: readonly string[]): TableCell[] =>
  headers.map((h) => ({ text: h, bold: true, fontSize: HEAD_PT, fillColor: HEAD, verticalAlignment: "middle" }));

/** Grid lines; rows from `bodyFrom` on (the content) a little taller (owner 2026-11-21). */
export const gridLayout = (bodyFrom: number): TableLayout => ({
  hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => GRID, vLineColor: () => GRID,
  paddingTop: (row) => (row >= bodyFrom ? 4 : 2.5), paddingBottom: (row) => (row >= bodyFrom ? 4 : 2.5), paddingLeft: () => 3, paddingRight: () => 3,
});

/** A4 landscape with the grey page number; returns the PDF. */
export function renderPdf(title: string, content: Content[]): Promise<Buffer> {
  const doc: TDocumentDefinitions = {
    pageSize: "A4", pageOrientation: "landscape", pageMargins: [24, 24, 24, 30],
    defaultStyle: { font: "Helvetica", fontSize: 7, color: INK },
    info: { title, author: "J&S Sportswear" },
    footer: (page, pages) => ({ text: `Page ${page} of ${pages}`, alignment: "right", color: MUTED, fontSize: 7, margin: [24, 10, 24, 0] }),
    content,
  };
  return pdfmake.createPdf(doc).getBuffer();
}
