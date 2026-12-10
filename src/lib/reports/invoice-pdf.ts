import type { Content, TableCell } from "pdfmake/interfaces";
import type { InvoiceDoc } from "@/lib/billing/queries";
import { lineAmount, lineOrder } from "@/lib/domain/invoice";
import { money } from "@/lib/domain/prices";
import { renderPdf } from "./pdf-kit";

/**
 * An invoice as a document (owner 2026-12-10: "a professional US format, like Google's"): white page, logo and company
 * top-left, INVOICE with its number and date top-right (no status: owner 2026-12-10, the invoice says what to pay), Bill to, one table of lines (Description · Qty · Unit price ·
 * Amount), then Subtotal / Shipping / Discount / Total / Advance / Paid / Balance due on the right. No due date.
 */
const INK = "#202124", MUTED = "#5F6368", RULE = "#DADCE0", SOFT = "#F8F9FA";
const COMPANY = "J&S Sportswear";

const label = (text: string, alignment: "left" | "right" = "left") => ({ text: text.toUpperCase(), fontSize: 8, bold: true, color: MUTED, characterSpacing: 0.8, alignment });

export function invoicePdf(inv: InvoiceDoc, logo: string | null): Promise<Buffer> {
  const m = (cents: number) => money(cents, inv.currency);
  const items = inv.lines.filter((l) => l.kind !== "shipping" && l.kind !== "discount");
  const shipping = inv.lines.filter((l) => l.kind === "shipping").reduce((n, l) => n + lineAmount(l), 0);
  const discount = inv.lines.filter((l) => l.kind === "discount").reduce((n, l) => n + lineAmount(l), 0);
  const subtotal = items.reduce((n, l) => n + lineAmount(l), 0);

  const th = (t: string, right = false): TableCell => ({ text: t.toUpperCase(), fontSize: 8, bold: true, color: MUTED, characterSpacing: 0.6, alignment: right ? "right" : "left", margin: [0, 0, 0, 2] });
  const body: TableCell[][] = [[th("Order"), th("Description"), th("Qty", true), th("Unit price", true), th("Amount", true)]];
  for (const l of items) {
    const { order, text } = lineOrder(l);
    body.push([
      { text: order, fontSize: 9.5, color: INK, noWrap: true },
      { stack: [{ text, fontSize: 9.5, color: INK }, ...(l.kind === "kit" ? [{ text: "Kit price", fontSize: 8, color: MUTED }] : [])] },
      { text: String(l.qty), alignment: "right", fontSize: 9.5 },
      { text: m(l.unit), alignment: "right", fontSize: 9.5 },
      { text: m(lineAmount(l)), alignment: "right", fontSize: 9.5 },
    ]);
  }

  const sum = (k: string, v: string, o: { bold?: boolean; big?: boolean; fill?: string } = {}): TableCell[] => [
    { text: k, fontSize: o.big ? 11 : 9.5, bold: o.bold, color: o.bold ? INK : MUTED, fillColor: o.fill },
    { text: v, fontSize: o.big ? 11 : 9.5, bold: o.bold, alignment: "right", fillColor: o.fill },
  ];
  const totals: TableCell[][] = [sum("Subtotal", m(subtotal))];
  if (shipping) totals.push(sum("Shipping", m(shipping)));
  if (discount) totals.push(sum("Discount", `−${m(-discount)}`));
  totals.push(sum("Total", m(inv.total), { bold: true }));
  // Money received shows as plain amounts (owner 2026-12-10: no minus with Paid); the discount keeps its minus.
  if (inv.advance) totals.push(sum("Advance", m(inv.advance)));
  if (inv.paid) totals.push(sum("Paid", m(inv.paid)));
  // Owner 2026-12-10: only this invoice's own amount; older unpaid invoices (previous balance) are not on the PDF.
  totals.push(sum(`Amount due (${inv.currency})`, m(inv.balance), { bold: true, big: true, fill: SOFT }));

  const content: Content[] = [
    {
      columns: [
        {
          width: "*",
          stack: [
            ...(logo ? [{ image: logo, width: 46, margin: [0, 0, 0, 6] as [number, number, number, number] }] : []),
            { text: COMPANY, fontSize: 12, bold: true, color: INK },
          ],
        },
        {
          width: "auto",
          stack: [
            { text: "Invoice", fontSize: 26, color: INK, alignment: "right" },
            {
              margin: [0, 8, 0, 0],
              table: {
                widths: [80, 80],
                body: [
                  [{ text: "Invoice number", color: MUTED, fontSize: 9 }, { text: inv.code, bold: true, fontSize: 9, alignment: "right" }],
                  [{ text: "Date of issue", color: MUTED, fontSize: 9 }, { text: inv.date, fontSize: 9, alignment: "right" }],
                ],
              },
              layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: (i) => (i === 0 ? 0 : 16), paddingRight: () => 0, paddingTop: () => 1.5, paddingBottom: () => 1.5 },
            },
          ],
        },
      ],
    },
    { canvas: [{ type: "line", x1: 0, y1: 0, x2: 499, y2: 0, lineWidth: 0.8, lineColor: RULE }], margin: [0, 18, 0, 14] },
    {
      columns: [
        {
          width: "*",
          stack: [
            label("Bill to"),
            { text: inv.customer, fontSize: 11, bold: true, color: INK, margin: [0, 4, 0, 1] },
            ...(inv.contact ? [{ text: inv.contact, fontSize: 9.5, color: INK }] : []),
            ...(inv.email ? [{ text: inv.email, fontSize: 9.5, color: MUTED }] : []),
            ...(inv.phone ? [{ text: inv.phone, fontSize: 9.5, color: MUTED }] : []),
          ],
        },
        {
          width: "auto",
          stack: [
            label(inv.balance ? `Amount due (${inv.currency})` : `Paid in full (${inv.currency})`, "right"),
            { text: m(inv.balance ? inv.balance : inv.total), fontSize: 20, bold: true, color: INK, alignment: "right", margin: [0, 2, 0, 0] },
          ],
        },
      ],
      margin: [0, 0, 0, 22],
    },
    {
      table: { headerRows: 1, dontBreakRows: true, widths: ["auto", "*", 34, 68, 72], body },
      layout: {
        hLineWidth: (i, node) => (i === 1 ? 1 : i === node.table.body.length ? 0.8 : i > 1 ? 0.4 : 0),
        vLineWidth: () => 0, hLineColor: (i) => (i === 1 ? INK : RULE),
        paddingLeft: (i) => (i === 0 ? 0 : 6), paddingRight: (i, node) => (i === (node.table.widths?.length ?? 1) - 1 ? 0 : 6),
        paddingTop: () => 7, paddingBottom: () => 7,
      },
    },
    {
      columns: [
        { width: "*", text: "" },
        {
          width: 230,
          table: { widths: ["*", "auto"], body: totals },
          layout: { hLineWidth: (i, node) => (i === node.table.body.length - 1 ? 0.8 : 0), vLineWidth: () => 0, hLineColor: () => RULE, paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 5, paddingBottom: () => 5 },
        },
      ],
      margin: [0, 10, 0, 0],
    },
    ...(inv.payments.length ? [
      { ...label("Payments"), margin: [0, 24, 0, 4] as [number, number, number, number] },
      ...inv.payments.map((p) => ({ text: `${p.date} · ${m(p.amount)}${p.method ? ` · ${p.method}` : ""}`, fontSize: 9, color: INK })),
    ] : []),
    ...(inv.note ? [{ ...label("Note"), margin: [0, 18, 0, 4] as [number, number, number, number] }, { text: inv.note, fontSize: 9, color: INK }] : []),
    { text: "Thank you for your business.", fontSize: 9, color: MUTED, margin: [0, 28, 0, 0] },
  ];
  return renderPdf(`Invoice ${inv.code}`, content, { portrait: true, font: "Roboto", margin: 48 });
}
