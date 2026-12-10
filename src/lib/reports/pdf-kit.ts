import pdfmake from "pdfmake";
import type { Content, TableCell, TableLayout, TDocumentDefinitions } from "pdfmake/interfaces";

import vfs from "pdfmake/build/vfs_fonts";

// PDF's own fonts, plus Roboto (the app's font, owner 2026-12-09: the Price list PDF looks like the screen) from the
// copy built into pdfmake's code; nothing is fetched from a URL or the disk while building.
const shared = (pdfmake as unknown as { sharedVirtualfs: { writeFileSync: (n: string, c: string, e: string) => void } }).sharedVirtualfs;
const ROBOTO = vfs as unknown as Record<string, string>;
for (const f of ["Roboto-Regular.ttf", "Roboto-Medium.ttf", "Roboto-Italic.ttf", "Roboto-MediumItalic.ttf"]) shared.writeFileSync(f, ROBOTO[f], "base64");
pdfmake.setFonts({
  Helvetica: { normal: "Helvetica", bold: "Helvetica-Bold", italics: "Helvetica-Oblique", bolditalics: "Helvetica-BoldOblique" },
  Roboto: { normal: "Roboto-Regular.ttf", bold: "Roboto-Medium.ttf", italics: "Roboto-Italic.ttf", bolditalics: "Roboto-MediumItalic.ttf" },
});
pdfmake.setUrlAccessPolicy(() => false);
const STD = new Set(["Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-BoldOblique"]);
pdfmake.setLocalAccessPolicy((p) => STD.has(p));

/**
 * The reports' one PDF look (owner 2026-11-21, from their printed report): black text and grid lines, grey heading
 * bands, darker grey column headings; headings 6.5pt, content 5.5pt, all in the middle of their cells.
 */
export const INK = "#000000", GRID = "#000000", BAND = "#d9d9d9", HEAD = "#c9c9c9", MUTED = "#6b6b6b";
export const HEAD_PT = 6.5, BODY_PT = 5.5;

/**
 * Room between the lines of a value that wraps in its box, as in the Shipment plan (lineHeight 1.3), and only there
 * (owner 2026-12-03): the extra 0.3 line that pdfmake leaves under the last line is taken back, so a one-line row keeps
 * its height. 0.925 = Helvetica's line height per point (ascender − descender).
 */
export const wrapGap = (fontSize: number) => ({ lineHeight: 1.3, margin: [0, 0, 0, -0.3 * 0.925 * fontSize] as [number, number, number, number] });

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

/** A4 with the grey page number; returns the PDF. Price list: portrait, in Roboto like the screen. */
/** `margin`: the page's side margin (the invoice uses a wider one, like a letter). */
export function renderPdf(title: string, content: Content[], { portrait = false, font = "Helvetica", margin = 24 }: { portrait?: boolean; font?: "Helvetica" | "Roboto"; margin?: number } = {}): Promise<Buffer> {
  const doc: TDocumentDefinitions = {
    pageSize: "A4", pageOrientation: portrait ? "portrait" : "landscape", pageMargins: [margin, margin, margin, margin + 6],
    defaultStyle: { font, fontSize: 7, color: INK },
    info: { title, author: "J&S Sportswear" },
    footer: (page, pages) => ({ text: `Page ${page} of ${pages}`, alignment: "right", color: MUTED, fontSize: 7, margin: [margin, 10, margin, 0] }),
    content,
  };
  return pdfmake.createPdf(doc).getBuffer();
}
