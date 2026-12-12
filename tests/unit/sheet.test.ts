import { describe, expect, it } from "vitest";
import {
  collapseRows, expandRows, NO_SIZE, normalizeSize, qtyOf, orderedSizes, parseSheetRows, SHEET_MSG, sheetSizes, sizeCounts, totalPieces,
} from "@/lib/domain/sheet";

describe("normalizeSize", () => {
  it.each([["Small", "S"], ["medium", "M"], [" Large ", "L"], ["X-Large", "XL"], ["XXL", "2XL"], ["xxxl", "3XL"], ["S", "S"], ["Youth 10", "Youth 10"]])(
    "%s → %s", (a, b) => expect(normalizeSize(a)).toBe(b));
});

describe("parseSheetRows", () => {
  const template = [
    ["STANDARD ORDER SHEET"],
    ["Size", "Front  Name", "Front Number", "Back Name", "Back Number", "Sr No"],
    ["Large", "ALI", "7", "ALI", "07", "1"],
    ["Medium", "RAZA", "23", "RAZA", "23", "2"],
    ["", "", "", "", "", "3"],
    ["Medium", "USMAN", "5", "USMAN", "05", "4"],
  ];

  it("finds the header row, normalises headers and sizes, keeps text, drops Sr No and empty rows", () => {
    const r = parseSheetRows(template);
    if ("error" in r) throw new Error(r.error);
    expect(r.headers).toEqual(["Size", "Front Name", "Front Number", "Back Name", "Back Number"]);
    expect(r.rows).toHaveLength(3);
    expect(r.rows[0]).toEqual({ Size: "L", "Front Name": "ALI", "Front Number": "7", "Back Name": "ALI", "Back Number": "07" });
  });

  it("maps bare Name/Number only when there are no Front/Back columns", () => {
    const r = parseSheetRows([["size", "Name", "Number"], ["S", "BILAL", "11"]]);
    if ("error" in r) throw new Error(r.error);
    expect(r.rows[0]).toEqual({ Size: "S", "Front Name": "BILAL", "Back Number": "11" });
  });

  it("errors without a Size column or rows", () => {
    expect(parseSheetRows([["Name"], ["ALI"]])).toEqual({ error: SHEET_MSG.noSize });
    expect(parseSheetRows([["Size", "Front Name"], ["", ""]])).toEqual({ error: SHEET_MSG.noRows });
  });

  it("keeps a row without a size, Size empty, counted as No size (owner 2026-11-10)", () => {
    const r = parseSheetRows([["Size", "Front Name"], ["M", "BILAL"], ["", "ALI"]]);
    if ("error" in r) throw new Error(r.error);
    expect(r.rows).toEqual([{ Size: "M", "Front Name": "BILAL" }, { Size: "", "Front Name": "ALI" }]);
    expect(sizeCounts(r.rows)).toEqual({ M: 1, [NO_SIZE]: 1 });
  });

  it("refuses more than 2,000 rows", () =>
    expect(parseSheetRows([["Size"], ...Array.from({ length: 2001 }, () => ["M"])])).toEqual({ error: SHEET_MSG.tooMany }));
});

describe("counts", () => {
  it("counts pieces per size in the sheet's own order (no fixed size list)", () => {
    const c = sizeCounts([{ Size: "M" }, { Size: "S" }, { Size: "M" }, { Size: "Youth 10" }]);
    expect(c).toEqual({ M: 2, S: 1, "Youth 10": 1 });
    expect(orderedSizes(c)).toEqual([["M", 2], ["S", 1], ["Youth 10", 1]]);
    expect(totalPieces(c)).toBe(4);
  });

  it("each category takes the pieces of its own sheet", () => {
    const tops = sheetSizes({ mode: "sheet", sheet: { headers: ["Size"], rows: Array.from({ length: 12 }, () => ({ Size: "M" })) } });
    const bottoms = sheetSizes({ mode: "sizes", sizes: { S: 4, M: 6 } });
    expect(totalPieces(tops)).toBe(12);
    expect(totalPieces(bottoms)).toBe(10);
  });
});

describe("Qty", () => {
  it("counts a row's Qty (required when the sheet has the column), refuses a bad one, and expands for staff", () => {
    expect(qtyOf({ Size: "M" })).toBe(1);
    expect(qtyOf({ Size: "M", Qty: "" })).toBeNull();
    expect(qtyOf({ Size: "M", Qty: "3" })).toBe(3);
    expect(qtyOf({ Size: "M", Qty: "0" })).toBeNull();
    expect(qtyOf({ Size: "M", Qty: "2.5" })).toBeNull();
    expect(sizeCounts([{ Size: "M", Qty: "3" }, { Size: "M" }, { Size: "L" }])).toEqual({ M: 4, L: 1 });
    expect(parseSheetRows([["Size", "Quantity", "Name"], ["M", "x", "ALI"]])).toEqual({ error: SHEET_MSG.qty(1) });
    const s = { headers: ["Size", "Qty", "Front Name"], rows: [{ Size: "M", Qty: "2", "Front Name": "" }, { Size: "L", Qty: "1", "Front Name": "ALI" }] };
    expect(expandRows(s)).toEqual({ headers: ["Size", "Front Name"], rows: [{ Size: "M", "Front Name": "" }, { Size: "M", "Front Name": "" }, { Size: "L", "Front Name": "ALI" }] });
  });
});

describe("collapseRows: the sheet as the customer gave it (owner 2026-11-06)", () => {
  it("joins the same rows one after another into one row with its Qty", () => {
    const flat = { headers: ["Size", "Back Name"], rows: [{ Size: "M", "Back Name": "" }, { Size: "M", "Back Name": "" }, { Size: "L", "Back Name": "ALI" }, { Size: "M", "Back Name": "" }] };
    expect(collapseRows(flat)).toEqual({
      headers: ["Size", "Qty", "Back Name"],
      rows: [{ Size: "M", Qty: "2", "Back Name": "" }, { Size: "L", Qty: "1", "Back Name": "ALI" }, { Size: "M", Qty: "1", "Back Name": "" }],
    });
  });
  it("a sheet that already has Qty stays as it is", () => {
    const s = { headers: ["Size", "Qty"], rows: [{ Size: "M", Qty: "3" }] };
    expect(collapseRows(s)).toEqual(s);
  });
});

describe("parseSheetRows: a sheet in parts (owner 2026-11-11)", () => {
  const raw = [
    ["JERSEY", "JERSEY", "JERSEY"],
    ["NAME", "NUMBER", "SIZE"],
    ["Meyers", "", "Y-L"],
    ["Rambo", "", "3XL"],
    ["", "", ""],
    ["1/4 ZIP JERSEY", "1/4 ZIP JERSEY", "1/4 ZIP JERSEY"],
    ["NAME", "NUMBER", "SIZE"],
    ["Aldrich", "", "L"],
    ["Brown", "", "2XL"],
  ];
  it("keeps only the players as rows; titles and repeated headings are parts of the preview", () => {
    const r = parseSheetRows(raw);
    if ("error" in r) throw new Error(r.error);
    expect(r.rows.map((x) => x["Front Name"])).toEqual(["Meyers", "Rambo", "Aldrich", "Brown"]);
    expect(r.exact?.top).toEqual(["JERSEY", "JERSEY", "JERSEY"]);
    expect(r.exact?.headers).toEqual(["NAME", "NUMBER", "SIZE"]);
    expect(r.exact?.sections).toEqual([{ at: 2, title: ["1/4 ZIP JERSEY", "1/4 ZIP JERSEY", "1/4 ZIP JERSEY"], header: ["NAME", "NUMBER", "SIZE"] }]);
  });
  it("a player whose cells are all the same is still a player", () => {
    const r = parseSheetRows([["Name", "Size"], ["XL", "XL"], ["Ali", "M"]]);
    if ("error" in r) throw new Error(r.error);
    expect(r.rows).toHaveLength(2);
  });
});
