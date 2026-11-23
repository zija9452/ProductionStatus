import ExcelJS from "exceljs";
import { expect, it } from "vitest";
import { TEMPLATE_HEADERS } from "@/lib/domain/sheet";
import { orderWorkbook } from "@/lib/requests/excel";
import type { RequestDetail } from "@/lib/requests/queries";

const order = {
  code: "OR-2001", customerName: "Lahore Lions CC", title: "Home kit", kind: "new", parentCodes: ["MR-1001"], neededBy: "2026-11-01",
  items: [
    { categoryName: "Jersey", mockupCode: "MR-1001", fabric: "Dri-fit 140gsm", route: "printing", sizes: { L: 1, M: 1 } },
    { categoryName: "Shorts", mockupCode: "MR-1001", fabric: "Micro mesh", route: "cutting", sizes: { S: 4 } },
  ],
  sheets: [{
    mode: "sheet", headers: ["Size", "Front Name", "Back Number", "Player Note"],
    rows: [{ Size: "L", "Front Name": "ALI", "Back Number": "07", "Player Note": "captain" }, { Size: "M", "Front Name": "RAZA", "Back Number": "23", "Player Note": "" }],
  }],
} as unknown as RequestDetail;

it("exports the template format: title, 18 headers + extra columns, text values, info and colors sheets", async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load((await orderWorkbook(order)) as never);
  expect(wb.worksheets.map((w) => w.name)).toEqual(["Orders", "Order info", "Colors"]);
  const ws = wb.getWorksheet("Orders")!;
  expect(ws.getRow(1).getCell(1).text).toBe("STANDARD ORDER SHEET");
  const head = (ws.getRow(2).values as string[]).slice(1);
  expect(head).toEqual([...TEMPLATE_HEADERS, "Player Note"]);
  const backNo = head.indexOf("Back Number") + 1;
  expect(ws.getRow(3).getCell(backNo).value).toBe("07");
  expect(ws.getRow(3).getCell(head.length).value).toBe("captain");
  const info = wb.getWorksheet("Order info")!;
  expect(info.getRow(1).getCell(2).text).toBe("OR-2001");
  expect(info.getRow(10).getCell(4).text).toBe("Normal");
  expect(info.getRow(10).getCell(5).text).toBe("Straight to Cutting");
});
