import { writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { buildPendingList, deptLabel, shortfallCells, type PendingPart } from "@/lib/domain/pending-report";
import { pendingReportPdf } from "@/lib/reports/pending-pdf";
import { pendingReportWorkbook } from "@/lib/reports/pending-excel";

const part = (over: Partial<PendingPart>): PendingPart => ({
  id: "p1", code: "OR-1005-1", customerId: "c1", customerName: "Dustin", orderDate: "2026-11-20T07:00:00.000Z", rush: false, deadline: "2026-11-30",
  type: "New Order", name: "Home kit", categories: "Baseball", products: "Jersey", style: "Crew Neck", fabric: "Polyzone",
  at: "finishing", designer: null, total: 10, shipped: 0, ...over,
});

describe("pending order list", () => {
  it("owner's example: 10 pieces, 2 on confirmation, 2 shortfall at Printing, 6 in Finishing", () => {
    const r = buildPendingList([part({})], [
      { requestId: "p1", code: "OR-1005-1-S1", kind: "shortfall", qty: 2, at: "printing", confirmHolder: null },
      { requestId: "p1", code: "OR-1005-1-C1", kind: "confirmation", qty: 2, at: "designer", confirmHolder: "admin" },
    ], []);
    expect(r.qty).toBe(10);
    const o = r.customers[0].orders[0];
    expect(o).toMatchObject({ qty: 10, total: 10, balance: 0, dept: "Finishing", deptQty: 6 });
    expect(o.children).toEqual([
      { code: "OR-1005-1-C1", type: "Confirmation", qty: 2, dept: "Conf. · Admin" },
      { code: "OR-1005-1-S1", type: "Shortfall", qty: 2, dept: "Printing" },
    ]);
  });
  it("entries show as two columns, one line per department, same department added up", () => {
    expect(shortfallCells([])).toEqual({ dept: "—", qty: "—" });
    expect(shortfallCells([
      { code: "C1", type: "Confirmation", qty: 2, dept: "Conf. · Admin" },
      { code: "S1", type: "Shortfall", qty: 2, dept: "Printing" },
      { code: "S2", type: "Shortfall", qty: 3, dept: "Printing" },
    ])).toEqual({ dept: "Conf. · Admin\nPrinting", qty: "2\n5" });
  });
  it("shipped pieces are not pending; fully shipped parts are left out", () => {
    const r = buildPendingList([part({ shipped: 4, at: "packing" }), part({ id: "p2", code: "OR-1006-1", shipped: 10, at: "packing" })], [], []);
    expect(r.orders).toBe(1);
    expect(r.customers[0].orders[0]).toMatchObject({ qty: 6, total: 10, balance: 6, dept: "Packed", deptQty: 6 });
  });
  it("a whole-part confirmation shows as the department", () => {
    const r = buildPendingList([part({ at: "designer", designer: "Ali" })], [], [{ requestId: "p1", holder: "incharge" }]);
    expect(r.customers[0].orders[0].dept).toBe("Conf. · Filing Incharge");
  });
  it("customers with the newest order first, newest order first inside", () => {
    const r = buildPendingList([
      part({ id: "a", customerId: "old", customerName: "Old", orderDate: "2026-10-01T00:00:00Z" }),
      part({ id: "b", code: "OR-2-1", customerId: "new", customerName: "New", orderDate: "2026-11-01T00:00:00Z" }),
      part({ id: "c", code: "OR-3-1", customerId: "new", customerName: "New", orderDate: "2026-11-15T00:00:00Z" }),
    ], [], []);
    expect(r.customers.map((c) => c.name)).toEqual(["New", "Old"]);
    expect(r.customers[0].orders.map((o) => o.code)).toEqual(["OR-3-1", "OR-2-1"]);
    expect(r.customers[0].qty).toBe(20);
  });
  it("department names", () => {
    expect(deptLabel("received")).toBe("Receiving");
    expect(deptLabel("hold")).toBe("On hold · design not approved");
    expect(deptLabel("admin")).toBe("Admin");
  });
  it("builds the PDF and Excel", async () => {
    const list = buildPendingList(Array.from({ length: 14 }, (_, i) => part({ id: `p${i}`, code: `OR-${1000 + i}-1`, customerId: `c${i % 3}`, customerName: ["Dustin", "Lions FC", "Eagles"][i % 3], rush: i % 4 === 0 })),
      [{ requestId: "p0", code: "OR-1000-1-S1", kind: "shortfall", qty: 2, at: "printing", confirmHolder: null },
        { requestId: "p0", code: "OR-1000-1-C1", kind: "confirmation", qty: 2, at: "designer", confirmHolder: "admin" }], []);
    const data = { ...list, generatedAt: "2026-11-21T11:35:00.000Z" };
    const pdf = await pendingReportPdf(data);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    if (process.env.REPORT_PDF_OUT) await writeFile(process.env.REPORT_PDF_OUT.replace(/\.pdf$/, "-pending.pdf"), pdf);
    expect((await pendingReportWorkbook(data)).subarray(0, 2).toString()).toBe("PK");
  });
});
