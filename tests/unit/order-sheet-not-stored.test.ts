/**
 * Owner 2026-12-11: the customer's order Excel is read in the browser (rows saved in the database) and never uploaded.
 * The server's upload input refuses the old "sheets" folder and any spreadsheet file in the other folders.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RequestUpload } from "@/lib/requests/schemas";

const base = { requestId: "7f0c2b8e-4c1a-4b8e-9f1a-2b3c4d5e6f70", mime: "image/png", size: 1000 };

describe("order Excel is never stored", () => {
  it("refuses the sheets folder", () => {
    expect(RequestUpload.safeParse({ ...base, folder: "sheets", fileName: "order.png" }).success).toBe(false);
  });

  it.each(["order.xlsx", "ORDER.XLSX", "a.xls", "a.xlsm", "a.xlsb", "a.xltx", "a.csv", "a.ods", "boy christmas Hoody Order.xlsx", "x.xlsx "])(
    "refuses %s in designs and items", (fileName) => {
      for (const folder of ["designs", "items"]) {
        const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        expect(RequestUpload.safeParse({ ...base, folder, fileName, mime }).success).toBe(false);
      }
    });

  it.each(["front.png", "logo.ai", "art.pdf", "files.zip", "xlsx-logo.png", "design.psd"])("still accepts %s", (fileName) => {
    expect(RequestUpload.safeParse({ ...base, folder: "designs", fileName }).success).toBe(true);
  });

  it("the order form does not upload the Excel", () => {
    const src = readFileSync("src/components/requests/OrderWizard.tsx", "utf8");
    const fn = src.slice(src.indexOf("async function upload("), src.indexOf("const sheetBox"));
    expect(fn).toContain("readOrderSheet(file)");
    expect(fn).not.toMatch(/createUpload|uploadToTarget|original/);
  });
});
