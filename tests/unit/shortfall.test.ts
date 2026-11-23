import { describe, expect, it } from "vitest";
import {
  availableGroups, CANCEL_MSG, mistakeRole, sfActionsFor, sfNextLabel, groupsOf, mergeTarget, remainingPieces, validateCancel,
  formatSfCode, nextSfHolder, NOLABEL, pieceGroups, redoOptions, rowsForSizesOnly, SF_MSG, shouldMerge,
  sizeChipsFor, startHolder, summary, validateReport, type ReportInput,
  deptsUpTo, redoAt, sfCodeFor, sheetMarks, validateRows,
} from "@/lib/domain/shortfall";

const rows: Record<string, string>[] = [
  { Size: "Large", "Front Name": "ALI", "Front Number": "7", "Back Name": "ALI", "Back Number": "07", "Front Logo": "Red Logo" },
  { Size: "Medium", "Front Name": "RAZA", "Front Number": "23", "Back Name": "RAZA", "Back Number": "23", "Front Logo": "White Logo" },
  { Size: "Medium", "Front Name": "RAZA", "Front Number": "23", "Back Name": "RAZA", "Back Number": "23", "Front Logo": "White Logo" },
  { Size: "Medium", "Front Name": "USMAN", "Front Number": "5", "Back Name": "USMAN", "Back Number": "05" },
  { Size: "Small" },
];

describe("pieceGroups", () => {
  it("Front shows front name · number · logo; duplicates grouped", () =>
    expect(pieceGroups(rows, "M", "Front")).toEqual([["RAZA · 23 · White Logo", 2], ["USMAN · 5", 1]]));
  it("Back shows back name · number", () => expect(pieceGroups(rows, "L", "Back")).toEqual([["ALI · 07", 1]]));
  it("Sleeve/Neck show the player when there is no own label", () =>
    expect(pieceGroups(rows, "M", "Sleeve")).toEqual([["RAZA · 23", 2], ["USMAN · 05", 1]]));
  it("pieces without personalisation are plain", () => expect(pieceGroups(rows, "S", "Front")).toEqual([[NOLABEL, 1]]));
  it("sizes-only orders become plain pieces", () => {
    const r = rowsForSizesOnly({ S: 2, M: 1 });
    expect(sizeChipsFor(r)).toEqual([["S", 2], ["M", 1]]);
    expect(pieceGroups(r, "S", "Back")).toEqual([[NOLABEL, 2]]);
  });
});

describe("redo department", () => {
  it("options are Designing and stages up to the current one", () =>
    expect(redoOptions("cutting")).toEqual(["designing", "printing", "transfer", "cutting"]));
  it("Designing mistakes go to the Filing Incharge, all others straight to Printing", () => {
    expect(redoAt("Designing")).toBe("designing");
    for (const d of ["Printing", "Transfer", "Cutting", "Stitching", "Finishing"] as const) expect(redoAt(d)).toBe("printing");
  });
});

describe("validateReport", () => {
  const base: ReportInput = { current: "cutting", dept: "Printing", size: "M", part: "Front", sendTo: "printing", pieces: { "RAZA · 23 · White Logo": 2 }, plainQty: 0 };
  const groups = pieceGroups(rows, "M", "Front");
  it("accepts a complete report", () =>
    expect(validateReport(base, groups)).toEqual({ pieces: [{ label: "RAZA · 23 · White Logo", qty: 2 }], qty: 2 }));
  it("needs every step", () => {
    expect(validateReport({ ...base, dept: "" }, groups)).toEqual({ error: SF_MSG.dept });
    expect(validateReport({ ...base, part: "" }, groups)).toEqual({ error: SF_MSG.part });
    expect(validateReport({ ...base, pieces: {} }, groups)).toEqual({ error: SF_MSG.pieces });
    expect(validateReport({ ...base, sendTo: "stitching" }, groups)).toEqual({ error: SF_MSG.sendTo });
  });
  it("never more than the sheet has", () =>
    expect(validateReport({ ...base, pieces: { "RAZA · 23 · White Logo": 3 } }, groups)).toEqual({ error: SF_MSG.tooMany }));
  it("plain pieces use How many?", () => {
    const g = pieceGroups(rows, "S", "Front");
    expect(validateReport({ ...base, size: "S", pieces: {}, plainQty: 0 }, g)).toEqual({ error: SF_MSG.plain });
    expect(validateReport({ ...base, size: "S", pieces: {}, plainQty: 1 }, g)).toEqual({ pieces: [{ label: NOLABEL, qty: 1 }], qty: 1 });
  });
});

it("summary line", () =>
  expect(summary(2, "Jersey", "M", "Front", "Printing", "Imran", "printing")).toBe("2 pieces · Jersey M Front · mistake: Printing (Imran) → redo at Printing"));

describe("movement and merge", () => {
  it("designing starts at the Filing Incharge; after the fix it goes to Printing", () => {
    expect(startHolder("designing")).toBe("incharge");
    expect(nextSfHolder("incharge")).toBe("printing");
  });
  it("stages move on; the last stage (Shipment) stays", () => {
    expect(nextSfHolder("printing")).toBe("transfer");
    expect(nextSfHolder("packing")).toBe("shipment");
    expect(nextSfHolder("shipment")).toBe("shipment");
  });
  it("merges only at the order's production stage", () => {
    expect(shouldMerge("cutting", "cutting")).toBe(true);
    expect(shouldMerge("printing", "cutting")).toBe(false);
    expect(shouldMerge("incharge", "incharge")).toBe(false);
  });
  it("codes", () => expect(formatSfCode(3)).toBe("SF-003"));
});

describe("re-report and child shortfalls", () => {
  const groups = pieceGroups(rows, "M", "Front");
  const open = [{ article: "Jersey", size: "M", part: "Front", label: "RAZA · 23 · White Logo", qty: 1 }];
  it("only the quantity of the same piece is blocked", () => {
    expect(availableGroups(groups, open, "Jersey", "M", "Front")).toEqual([["RAZA · 23 · White Logo", 1], ["USMAN · 5", 1]]);
    expect(availableGroups(groups, open, "Shorts", "M", "Front")).toEqual(groups);
    expect(availableGroups(groups, open, "Jersey", "M", "Back")).toEqual(groups);
    expect(availableGroups(groups, [{ ...open[0], qty: 2 }], "Jersey", "M", "Front")).toEqual([["USMAN · 5", 1]]);
  });
  it("a child takes pieces from its parent; the rest move on", () => {
    const parent = [{ label: "A", qty: 3 }, { label: "B", qty: 2 }];
    expect(groupsOf(parent)).toEqual([["A", 3], ["B", 2]]);
    expect(remainingPieces(parent, [{ label: "B", qty: 2 }])).toEqual([{ label: "A", qty: 3 }]);
    expect(remainingPieces(parent, [{ label: "A", qty: 3 }, { label: "B", qty: 2 }])).toEqual([]);
  });
  it("a child merges with its open parent first, else the order", () => {
    expect(mergeTarget("stitching", "stitching", "packing")).toBe("parent");
    expect(mergeTarget("stitching", "finishing", "stitching")).toBe("order");
    expect(mergeTarget("stitching", null, "stitching")).toBe("order");
    expect(mergeTarget("printing", "stitching", "cutting")).toBe(null);
  });
  it("cancel needs a note", () => {
    expect(validateCancel("  ")).toBe(CANCEL_MSG);
    expect(validateCancel("customer dropped the size")).toBe(null);
  });
});

describe("who can act on a shortfall", () => {
  const sf = { at: "incharge" as const, status: "open", fixed: false, designerId: "d1" };
  const inc = { role: "incharge", department: "filing", userId: "i1" };
  it("Filing Incharge assigns, then approves or sends back after the fix", () => {
    expect(sfActionsFor(inc, sf)).toEqual(["assign"]);
    expect(sfActionsFor(inc, { ...sf, fixed: true })).toEqual(["approve", "back"]);
    expect(sfActionsFor({ ...inc, department: "mockup" }, sf)).toEqual([]);
  });
  it("only the assigned Filing Designer fixes", () => {
    const d = { ...sf, at: "designer" as const };
    expect(sfActionsFor({ role: "designer", department: "filing", userId: "d1" }, d)).toEqual(["fix"]);
    expect(sfActionsFor({ role: "designer", department: "filing", userId: "d2" }, d)).toEqual([]);
  });
  // Owner 2026-11-21: the fix is checked first, as on an order.
  it("the fix at the Checker: any Filing Checker when nobody was picked", () => {
    const c = { ...sf, at: "checker" as const, fixed: true, checkerId: null };
    expect(sfActionsFor({ role: "checker", department: "filing", userId: "k1" }, c)).toEqual(["checked", "back"]);
    expect(sfActionsFor({ role: "designer", department: "filing", userId: "d2" }, c)).toEqual([]);
    expect(sfActionsFor({ role: "incharge", department: "filing", userId: "i1" }, c)).toEqual([]);
  });
  it("the fix at the Checker: only the designer picked to check it", () => {
    const c = { ...sf, at: "checker" as const, fixed: true, checkerId: "d2" };
    expect(sfActionsFor({ role: "designer", department: "filing", userId: "d2" }, c)).toEqual(["checked", "back"]);
    expect(sfActionsFor({ role: "designer", department: "filing", userId: "d3" }, c)).toEqual([]);
    expect(sfActionsFor({ role: "checker", department: "filing", userId: "k1" }, c)).toEqual([]);
  });
  it("the stage user completes; Admin cancels; closed ones have no actions", () => {
    const c = { ...sf, at: "cutting" as const };
    expect(sfActionsFor({ role: "cutting", department: null, userId: "u" }, c)).toEqual(["next"]);
    expect(sfActionsFor({ role: "printing", department: null, userId: "u" }, c)).toEqual([]);
    expect(sfActionsFor({ role: "admin", department: null, userId: "a" }, c)).toEqual(["cancel"]);
    expect(sfActionsFor({ role: "admin", department: null, userId: "a" }, { ...c, status: "merged" })).toEqual([]);
  });
  it("labels and mistake people", () => {
    expect(sfNextLabel("cutting")).toBe("Complete · send to Receiving");
    expect(sfNextLabel("packing")).toBe("Complete · send to Shipment");
    expect(mistakeRole("Designing")).toEqual({ role: "designer", department: "filing" });
    expect(mistakeRole("Printing")).toEqual({ role: "printing", department: null });
  });
});

describe("piece-by-piece report (owner 2026-11-06)", () => {
  const sheet = [
    { Size: "M", "Back Name": "RAZA", "Back Number": "23" },
    { Size: "M", "Back Name": "ALI", "Back Number": "7" },
    { Size: "L", "Back Name": "OMAR", "Back Number": "9" },
  ];
  it("Printing can only blame Designing or Printing", () => {
    expect(deptsUpTo("printing")).toEqual(["Designing", "Printing"]);
    expect(deptsUpTo("cutting")).toEqual(["Designing", "Printing", "Transfer", "Cutting"]);
    expect(redoAt("Cutting")).toBe("printing");
    expect(redoAt("Designing")).toBe("designing");
  });
  it("is numbered after its order", () => expect(sfCodeFor("OR-1001-1", 2)).toBe("OR-1001-1-S2"));
  it("takes the ticked rows with a part each", () => {
    const v = validateRows([{ rowNo: 1, part: "Front" }, { rowNo: 3, part: "Back" }], sheet, [], ["Front", "Back"]);
    expect(v).toEqual({ pieces: [
      { label: "#1 · M · RAZA · 23 · Front", qty: 1, rowNo: 1, part: "Front" },
      { label: "#3 · L · OMAR · 9 · Back", qty: 1, rowNo: 3, part: "Back" },
    ], parts: "Front, Back", sizes: "M, L" });
  });
  it("rejects a missing row, a piece already out, or nothing ticked", () => {
    expect(validateRows([{ rowNo: 9, part: "Front" }], sheet, [], ["Front", "Back"])).toEqual({ error: SF_MSG.tooMany });
    // Several parts of one piece (owner 2026-11-12), kept in the product's order.
    const both = validateRows([{ rowNo: 1, part: "Back, Front" }], sheet, [], ["Front", "Back"]);
    expect("error" in both ? both.error : both.pieces[0].part).toBe("Front, Back");
    expect(validateRows([{ rowNo: 1, part: "Front, Collar" }], sheet, [], ["Front", "Back"])).toEqual({ error: SF_MSG.part });
    expect(validateRows([{ rowNo: 1, part: "Front" }], sheet, [1], ["Front", "Back"])).toEqual({ error: SF_MSG.tooMany });
    expect(validateRows([], sheet, [], ["Front", "Back"])).toEqual({ error: SF_MSG.pieces });
    // Only the article's own parts (owner 2026-11-06).
    expect(validateRows([{ rowNo: 1, part: "Sleeve" }], sheet, [], ["Front", "Back"])).toEqual({ error: SF_MSG.part });
  });
  it("marks the customer's rows (with Qty) from piece row numbers", () => {
    const given = [{ Size: "M", Qty: "2" }, { Size: "L", Qty: "1" }];
    expect(sheetMarks(given, [{ rowNo: 2, code: "OR-1-S1" }])).toEqual([{ codes: ["OR-1-S1"], n: 1, of: 2 }, null]);
    expect(sheetMarks(given, [{ rowNo: 3, code: "OR-1-S1" }])).toEqual([null, { codes: ["OR-1-S1"], n: 1, of: 1 }]);
  });
});

describe("who reports shortfalls where (owner 2026-11-18)", () => {
  it("stages Printing to Finishing; Admin also at Packing; nobody at Shipment", async () => {
    const { reportsShortfalls, adminReportsShortfalls } = await import("@/lib/domain/production");
    for (const s of ["printing", "transfer", "cutting", "received", "stitching", "finishing"]) expect(reportsShortfalls(s)).toBe(true);
    expect(reportsShortfalls("packing")).toBe(false);
    expect(adminReportsShortfalls("packing")).toBe(true);
    expect(adminReportsShortfalls("shipment")).toBe(false);
  });
});
