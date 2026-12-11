import fs from "node:fs";
import { describe, expect, it } from "vitest";
import type { InvoiceDoc } from "@/lib/billing/queries";
import { invoicePdf } from "@/lib/reports/invoice-pdf";

const inv: InvoiceDoc = {
  id: "x", code: "INV-00001", customerId: "c", customer: "Lahore Lions FC", date: "Dec 10, 2026", currency: "USD",
  total: 31600, advance: 5000, paid: 10000, balance: 16600, previous: 20000, status: "partly", orders: "OR-00001, OR-00002", paidOn: [],
  note: "Thank you for the order.", contact: "Ali Khan", phone: "+92 300 0000000", email: "club@example.com",
  lines: [
    { kind: "kit", description: "Kit · Jersey + Shorts (OR-00001-1 + OR-00001-2) · M, L", orderCode: "OR-00001", qty: 10, unit: 2000 },
    { kind: "item", description: "OR-00002-1 · Soccer · Jersey · Round Neck · Poly · S, M", orderCode: "OR-00002", qty: 8, unit: 1300 },
    { kind: "shipping", description: "Shipping", orderCode: null, qty: 1, unit: 2000 },
    { kind: "discount", description: "Discount", orderCode: null, qty: 1, unit: -800 },
  ],
  payments: [{ date: "Dec 10, 2026", amount: 10000, method: "Bank transfer" }],
};

describe("invoice PDF", () => {
  it("renders a PDF", async () => {
    const pdf = await invoicePdf(inv, null);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    if (process.env.INVOICE_PDF_OUT) fs.writeFileSync(process.env.INVOICE_PDF_OUT, pdf);
  });
});
