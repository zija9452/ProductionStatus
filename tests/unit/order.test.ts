import { describe, expect, it } from "vitest";
import { addSheet, categorySizes, sheetPerArticle, OLD_DESIGN, ORDER_MSG, orderTitle, pickName, removeSheet, validateOrderStep, type OrderDraft, type Pick } from "@/lib/domain/order";

const rows = (n: number, size = "M") => Array.from({ length: n }, () => ({ Size: size }));
const pick = (): Pick => ({
  code: "MR-1001",
  categories: [
    { itemId: "a", categoryName: "Jersey", fabric: "Dri-fit", sheetNo: 1 },
    { itemId: "b", categoryName: "Hoodie", fabric: "Fleece", sheetNo: 1 },
    { itemId: "c", categoryName: "Shorts", fabric: "Micro mesh", sheetNo: 2 },
  ],
  sheets: [
    { no: 1, mode: "sheet", sheet: { headers: ["Size"], rows: rows(12) } },
    { no: 2, mode: "sizes", sizes: { S: 4, M: 6 } },
  ],
});
const draft = (p: Pick[] = [pick()]): OrderDraft => ({ id: "o", kind: "new", picks: p, rush: false, notes: "" });

describe("validateOrderStep", () => {
  it("needs a kind and a mockup", () => {
    expect(validateOrderStep({ ...draft(), kind: null }, 0)).toBe(ORDER_MSG.kind);
    expect(validateOrderStep(draft([]), 1)).toBe(ORDER_MSG.pick);
  });
  it("needs a fabric for every category", () => {
    const p = pick(); p.categories[1].fabric = "";
    expect(validateOrderStep(draft([p]), 2)).toBe("MR-1001: choose a fabric for Hoodie.");
  });
  it("needs pieces on every used sheet", () => {
    const p = pick(); p.sheets[0] = { no: 1, mode: "sheet", sheet: null };
    expect(validateOrderStep(draft([p]), 2)).toBe("MR-1001: upload the order sheet (Jersey).");
    const q = pick(); q.sheets[1] = { no: 2, mode: "sizes", sizes: {} };
    expect(validateOrderStep(draft([q]), 2)).toBe("MR-1001: enter at least one size (Shorts).");
  });
  it("an old design needs a picture for each article and is named \"Old design\"", () => {
    const old: Pick = { ...pick(), code: OLD_DESIGN, categories: [{ itemId: "o1", categoryName: "Jersey", fabric: "", sheetNo: 1, categoryId: "c", files: [] }] };
    expect(validateOrderStep(draft([old]), 1)).toBe("Old design: add a picture for Jersey.");
    old.categories[0].files = [{ id: "f", provider: "dev-local", key: "k", name: "old.png", mime: "image/png", size: 1 }];
    expect(validateOrderStep(draft([old]), 1)).toBe("Old design: write the team name for Jersey (remove it and add it again).");
    old.categories[0].team = "Lahore Lions";
    expect(validateOrderStep(draft([old]), 1)).toBe("");
    expect(validateOrderStep(draft([old]), 2)).toBe("Old design: choose a fabric for Jersey.");
    expect(pickName(OLD_DESIGN)).toBe("Old design");
    expect(pickName("MR-1001")).toBe("MR-1001");
  });
  it("the form: every row needs a size, and at least one row", () => {
    const p = pick();
    p.sheets[0] = { no: 1, mode: "sheet", entry: "form", sheet: { headers: ["Size"], rows: [{ Size: "M", Qty: "1" }, { Size: "", Qty: "1", "Front Name": "ALI" }] } };
    expect(validateOrderStep(draft([p]), 2)).toBe("MR-1001: choose the size on row 2 (Jersey).");
    p.sheets[0] = { no: 1, mode: "sheet", entry: "form", sheet: { headers: ["Size"], rows: [{ Size: "M", Qty: "1" }, { Size: "L" }] } };
    expect(validateOrderStep(draft([p]), 2)).toBe("MR-1001: Row 2: write the Qty, a whole number from 1 to 500. (Jersey)");
    p.sheets[0] = { no: 1, mode: "sheet", entry: "form", sheet: { headers: ["Size"], rows: [] } };
    expect(validateOrderStep(draft([p]), 2)).toBe("MR-1001: fill at least one row (Jersey).");
  });
  it("needs the terms on review", () => {
    expect(validateOrderStep(draft(), 3)).toBe(ORDER_MSG.terms);
    expect(validateOrderStep(draft(), 3, true)).toBe("");
  });
});

it("tops share Sheet 1, bottoms use Sheet 2", () => {
  const p = pick();
  expect(categorySizes(p, p.categories[0])).toEqual({ M: 12 });
  expect(categorySizes(p, p.categories[1])).toEqual({ M: 12 });
  expect(categorySizes(p, p.categories[2])).toEqual({ S: 4, M: 6 });
});

describe("sheets", () => {
  it("adds Sheet 3", () => expect(addSheet(pick()).sheets.map((s) => s.no)).toEqual([1, 2, 3]));
  it("removing a sheet moves its categories to Sheet 1 and renumbers", () => {
    const p = removeSheet(addSheet(pick()), 2);
    expect(p.sheets.map((s) => s.no)).toEqual([1, 2]);
    expect(p.categories.map((c) => c.sheetNo)).toEqual([1, 1, 1]);
  });
  it("every article gets its own sheet; a shared one stays with the first article only", () => {
    const p = sheetPerArticle(pick());
    expect(p.categories.map((c) => c.sheetNo)).toEqual([1, 2, 3]);
    expect(p.sheets.map((s) => [s.no, s.mode, "sheet" in s ? s.sheet?.rows.length ?? null : "sizes"])).toEqual([[1, "sheet", 12], [2, "sheet", null], [3, "sizes", "sizes"]]);
    expect(sheetPerArticle(p)).toEqual(p);
  });
  it("never removes the last sheet", () => {
    const p = { ...pick(), sheets: [pick().sheets[0]] };
    expect(removeSheet(p, 1).sheets).toHaveLength(1);
  });
});

it("titles like the prototype", () => {
  expect(orderTitle(["Home kit", "Away kit"], "new")).toBe("Home kit + Away kit");
  expect(orderTitle(["Home kit"], "addon")).toBe("Home kit · add-on");
});

describe("order deadline (owner 2026-11-10: Rush or Normal, no date)", () => {
  it("never blocks a step: Normal unless Rush is picked", () => {
    expect(validateOrderStep(draft(), 2)).toBe("");
    expect(validateOrderStep({ ...draft(), rush: true }, 2)).toBe("");
  });
});
