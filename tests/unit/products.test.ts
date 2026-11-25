import { describe, expect, it } from "vitest";
import {
  CHART_MSG, clearSameAs, designKeys, fabricLabel, isEmptyChart, pickDoc, pickDocs, SAME_AS_MSG, validateChart, validateSameAs, type DocRef, type SizeChart,
} from "@/lib/domain/products";

describe("pickDoc", () => {
  const d = (id: string, customerId: string | null, categoryId: string | null, active = true, sortOrder = 0): DocRef => ({ id, customerId, categoryId, active, sortOrder });
  it("prefers the customer's own active doc for the product", () => {
    expect(pickDoc([d("co", null, "p"), d("own", "c1", "p")], "c1", "p")?.id).toBe("own");
  });
  it("falls back to the company default", () => {
    expect(pickDoc([d("co", null, "p"), d("other", "c2", "p")], "c1", "p")?.id).toBe("co");
  });
  it("ignores hidden docs and other products", () => {
    expect(pickDoc([d("co", null, "p"), d("own", "c1", "p", false), d("x", "c1", "q")], "c1", "p")?.id).toBe("co");
    expect(pickDoc([d("x", null, "q")], "c1", "p")).toBeNull();
  });
  it("takes the first by order", () => {
    expect(pickDoc([d("b", null, "p", true, 2), d("a", null, "p", true, 1)], "c1", "p")?.id).toBe("a");
  });
});

describe("same design as", () => {
  it("allows copying a card with its own design", () => {
    expect(validateSameAs([{ id: "a", sameAs: null }, { id: "b", sameAs: "a" }, { id: "c", sameAs: "a" }])).toBe("");
  });
  it("rejects self, missing cards and chains", () => {
    expect(validateSameAs([{ id: "a", sameAs: "a" }])).toBe(SAME_AS_MSG);
    expect(validateSameAs([{ id: "a", sameAs: "zz" }])).toBe(SAME_AS_MSG);
    expect(validateSameAs([{ id: "a", sameAs: null }, { id: "b", sameAs: "a" }, { id: "c", sameAs: "b" }])).toBe(SAME_AS_MSG);
  });
  it("clears copies when the card is removed", () => {
    expect(clearSameAs([{ id: "a", sameAs: null }, { id: "b", sameAs: "a" }], "a")).toEqual([{ id: "b", sameAs: null }]);
  });
  it("numbers own designs and gives copies the same key", () => {
    expect(designKeys([{ id: "a", sameAs: null }, { id: "b", sameAs: "a" }, { id: "c", sameAs: null }])).toEqual({ a: 1, b: 1, c: 2 });
  });
});

describe("validateChart", () => {
  const ok: SizeChart = { unit: "in", columns: ["Chest", "Length"], rows: [{ size: "S", values: ["18", "27.5"] }, { size: "M", values: ["20", ""] }] };
  it("accepts numbers and empty values", () => expect(validateChart(ok)).toBe(""));
  it("needs columns and rows", () => {
    expect(validateChart({ ...ok, columns: [] })).toBe(CHART_MSG.columns);
    expect(validateChart({ ...ok, rows: [] })).toBe(CHART_MSG.rows);
  });
  it("rejects repeated or empty sizes", () => {
    expect(validateChart({ ...ok, rows: [{ size: "s", values: ["1", "2"] }, { size: "S", values: ["1", "2"] }] })).toBe(CHART_MSG.size);
    expect(validateChart({ ...ok, rows: [{ size: " ", values: ["1", "2"] }] })).toBe(CHART_MSG.size);
  });
  it("rejects text values and wrong counts", () => {
    expect(validateChart({ ...ok, rows: [{ size: "S", values: ["big", "2"] }] })).toBe(CHART_MSG.values);
    expect(validateChart({ ...ok, rows: [{ size: "S", values: ["1"] }] })).toBe(CHART_MSG.values);
  });
});

describe("isEmptyChart", () => {
  it("a table without sizes or values is no table", () => {
    expect(isEmptyChart({ unit: "in", columns: ["Chest"], rows: [] })).toBe(true);
    expect(isEmptyChart({ unit: "in", columns: ["Chest"], rows: [{ size: "M", values: [" "] }] })).toBe(true);
    expect(isEmptyChart({ unit: "in", columns: ["Chest"], rows: [{ size: "M", values: ["20"] }] })).toBe(false);
  });
});

describe("pattern by neck style and several size charts", () => {
  const d = (id: string, customerId: string | null, neckStyle: string | null, sortOrder = 0): DocRef =>
    ({ id, customerId, categoryId: "p", active: true, sortOrder, neckStyle });
  const docs = [d("co-any", null, null), d("co-v", null, "V-neck"), d("co-round", null, "Round neck"), d("own-v", "c1", "V-neck")];
  it("prefers the customer's own picture for the neck style, then the company's", () => {
    expect(pickDoc(docs, "c1", "p", "V-neck")?.id).toBe("own-v");
    expect(pickDoc(docs, "c1", "p", "round neck")?.id).toBe("co-round");
    expect(pickDoc(docs, "c2", "p", "V-neck")?.id).toBe("co-v");
  });
  it("falls back to a picture without a neck style, never to another neck style's picture", () => {
    expect(pickDoc(docs, "c1", "p", "Scoop neck")?.id).toBe("co-any");
    expect(pickDoc([d("co-round", null, "Round neck")], "c1", "p", "V-neck")).toBeNull();
    expect(pickDoc([d("co-round", null, "Round neck")], "c1", "p")?.id).toBe("co-round");
  });
  it("size charts follow the style: own, company, then the whole article", () => {
    const s = (id: string, customerId: string | null, style: string | null): DocRef =>
      ({ id, customerId, categoryId: "p", active: true, sortOrder: 0, neckStyle: style });
    const charts = [s("co-all", null, null), s("co-v", null, "V-neck"), s("own-round", "c1", "Round neck")];
    expect(pickDocs(charts, "c1", "p", "round neck").map((x) => x.id)).toEqual(["own-round"]);
    expect(pickDocs(charts, "c1", "p", "V-neck").map((x) => x.id)).toEqual(["co-v"]);
    expect(pickDocs(charts, "c2", "p", "Round neck").map((x) => x.id)).toEqual(["co-all"]);
    expect(pickDocs([s("co-v", null, "V-neck")], "c1", "p", "Round neck")).toEqual([]);
  });
  it("shows every size chart of the customer, else every company one", () => {
    const charts = [d("co1", null, null, 1), d("co2", null, null, 2), d("own1", "c1", null, 1), d("own2", "c1", null, 2)];
    expect(pickDocs(charts, "c1", "p").map((x) => x.id)).toEqual(["own1", "own2"]);
    expect(pickDocs(charts, "c2", "p").map((x) => x.id)).toEqual(["co1", "co2"]);
  });
});

it("fabricLabel shows the GSM after the name (spec 017)", () => {
  expect(fabricLabel({ name: "Polyzone", gsm: 160 })).toBe("Polyzone 160 GSM");
  expect(fabricLabel({ name: "Micro mesh", gsm: null })).toBe("Micro mesh");
});
