import type { Content, ContentText, TableCell } from "pdfmake/interfaces";
import { totalsText, type Estimate } from "@/lib/domain/estimate";
import { money } from "@/lib/domain/prices";
import { renderPdf, wrapGap } from "./pdf-kit";

/**
 * An order's price summary as a document (owner 2026-12-09: "Not invoiced yet", opened and downloaded like an invoice):
 * the price list's look (logo title bar, grey grid, Roboto): the customer and order, one row per size group of each
 * article (qty × price per piece), the rush charge, the subtotal, and the note that the invoice comes from us.
 */
const LINE = "#8A8F94", HEAD = "#E8E8E8", MUTED = "#5F6368";
const PT = 10;

const th = (text: string, right = false): TableCell => ({ text: text.toUpperCase(), bold: true, fontSize: 9, characterSpacing: 0.6, fillColor: HEAD, alignment: right ? "right" : "left", margin: [0, 2, 0, 2] });
const td = (text: string, o: Partial<{ right: boolean; bold: boolean; color: string }> = {}): ContentText =>
  ({ text, fontSize: PT, bold: o.bold, color: o.color, alignment: o.right ? "right" : "left", ...wrapGap(PT) });
const grid = { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: () => 7, paddingRight: () => 7, paddingTop: () => 5, paddingBottom: () => 5 };

export type EstimateDoc = { customerName: string; orderCode: string; date: string; estimate: Estimate };

export function estimatePdf(doc: EstimateDoc, logo: string | null): Promise<Buffer> {
  const { estimate: e } = doc;
  const body: TableCell[][] = [[th("Article"), th("Fabric"), th("Sizes"), th("Qty", true), th("Price / piece", true), th("Amount", true)]];
  for (const l of e.lines) {
    // Sizes grouped by price, as on screen: "S, M, L, XL" 16 × $13.00.
    const groups: { sizes: string[]; qty: number; unit: number }[] = [];
    for (const s of l.sizes) {
      const g = groups.find((x) => x.unit === s.unit);
      if (g) { g.sizes.push(s.size); g.qty += s.qty; } else groups.push({ sizes: [s.size], qty: s.qty, unit: s.unit });
    }
    if (!l.currency) {
      body.push([td(`${l.part ? `${l.part}\n` : ""}${l.label}`, { bold: true }), td(l.fabric), td("Price on request", { color: MUTED }), td(String(l.pieces), { right: true }), td("–", { right: true }), td("–", { right: true })]);
      continue;
    }
    groups.forEach((g, i) => body.push([
      i === 0 ? { ...td(`${l.part ? `${l.part}\n` : ""}${l.label}`, { bold: true }), rowSpan: groups.length } : {},
      i === 0 ? { ...td(l.fabric), rowSpan: groups.length } : {},
      td(g.sizes.join(", ")), td(String(g.qty), { right: true }), td(money(g.unit, l.currency!), { right: true }), td(money(g.qty * g.unit, l.currency!), { right: true }),
    ]));
  }
  for (const r of e.rush) body.push([{ ...td(r.label), colSpan: 5 }, {}, {}, {}, {}, td(money(r.amount, r.currency), { right: true, bold: true })]);
  body.push([{ ...td("SUBTOTAL", { bold: true, right: true }), colSpan: 5, fillColor: "#FFF6E0" }, {}, {}, {}, {}, { ...td(totalsText(e.totals), { right: true, bold: true }), fillColor: "#FFF6E0" }]);

  const content: Content[] = [
    {
      table: {
        widths: [50, "*", 50],
        body: [[
          logo ? { image: logo, width: 32, margin: [0, 1, 0, 1] } : { text: "" },
          { text: "PRICE SUMMARY", bold: true, fontSize: 17, characterSpacing: 0.6, alignment: "center", margin: [0, 7, 0, 0] },
          { text: "" },
        ]],
      },
      layout: { hLineWidth: (i) => (i === 0 ? 0.6 : 0), vLineWidth: (i, node) => (i === 0 || i === node.table.widths!.length ? 0.6 : 0), hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: (i) => (i === 0 ? 12 : 4) },
    },
    // Who and which order, in two columns under the title.
    {
      table: {
        widths: ["*", "*"],
        body: [[
          { stack: [{ text: "CUSTOMER", fontSize: 8, bold: true, color: MUTED, characterSpacing: 0.6 }, { text: doc.customerName, fontSize: 11, bold: true, margin: [0, 2, 0, 0] }] },
          { stack: [{ text: "ORDER", fontSize: 8, bold: true, color: MUTED, characterSpacing: 0.6, alignment: "right" }, { text: `${doc.orderCode} · ${doc.date}`, fontSize: 11, bold: true, alignment: "right", margin: [0, 2, 0, 0] }] },
        ]],
      },
      layout: { ...grid, hLineWidth: (i) => (i === 0 ? 0 : 0.6), vLineWidth: (i, node) => (i === 0 || i === node.table.widths!.length ? 0.6 : 0), paddingTop: () => 7, paddingBottom: () => 7 },
    },
    { table: { headerRows: 1, dontBreakRows: true, widths: ["*", "auto", "*", "auto", "auto", "auto"], body }, layout: { ...grid, hLineWidth: (i) => (i === 0 ? 0 : 0.6) } },
    { text: "Shipping costs or discounts, if any, will be shown on your invoice.", fontSize: 9, color: MUTED, margin: [0, 8, 0, 0] },
  ];
  return renderPdf(`Price summary ${doc.orderCode}`, content, { portrait: true, font: "Roboto" });
}
