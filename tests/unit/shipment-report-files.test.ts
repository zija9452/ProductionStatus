import { writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { shipmentReportPdf } from "@/lib/reports/shipment-pdf";
import { shipmentReportWorkbook, reportDate } from "@/lib/reports/shipment-excel";
import { orderTypeLabel } from "@/lib/domain/order-type-label";

const line = (code: string, over = {}) => ({
  shipmentId: "b1", code, orderDate: "2026-11-15T07:00:00.000Z", rush: code.endsWith("1"), name: "Lions home kit", qty: 24,
  categories: "BasketBall", products: "Jersey", style: "Crew Neck Jersey 1", fabric: "Dri-fit 140gsm",
  type: "New", status: "Shipped" as const, ...over,
});
const data = {
  customerName: "Test Club",
  boxes: Array.from({ length: 6 }, (_, i) => ({
    id: `b${i}`, code: `SH-1000${i + 1}`, date: "2026-11-21", customerName: "Test Club", boxNo: i + 1, courier: "Fedex",
    trackingNo: `77${i}12345`, weight: 12.5, qty: 48,
    lines: [line("OR-1001-1"), line("OR-1001-2", { status: "Partially shipped", type: "Add-on · Redo" })],
  })),
  summary: { boxes: 6, pieces: 288, orders: 2, weight: 75 },
};
const q = { from: "2026-11-01", to: "2026-11-21", customerId: "x", boxIds: [] };

describe("shipment report files", () => {
  it("builds a PDF", async () => {
    const pdf = await shipmentReportPdf(q, data);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    if (process.env.REPORT_PDF_OUT) await writeFile(process.env.REPORT_PDF_OUT, pdf);
  });
  it("builds the Excel", async () => {
    const x = await shipmentReportWorkbook(q, data);
    expect(x.subarray(0, 2).toString()).toBe("PK");
  });
  it("dates as 18/11/2026, day first", () => {
    expect(reportDate("2026-11-18")).toBe("18/11/2026");
    expect(reportDate("2026-11-17T20:30:00.000Z")).toBe("18/11/2026");
  });
  it("order type shows everything", () => {
    expect(orderTypeLabel({ kind: "new", compensation: "none", discountType: null, discount: null })).toBe("New Order");
    expect(orderTypeLabel({ kind: "addon", compensation: "redo", discountType: null, discount: null })).toBe("Add-on Order · Redo");
    expect(orderTypeLabel({ kind: "new", compensation: "discounted", discountType: "percentage", discount: "10.00" })).toBe("New Order · Discounted 10%");
    expect(orderTypeLabel({ kind: "new", compensation: "discounted", discountType: "flat", discount: "1500" })).toBe("New Order · Discounted Rs 1,500");
  });
});
