import { describe, expect, it } from "vitest";
import { SAME_AS_MSG } from "@/lib/domain/products";
import {
  customerStatus, formatCode, itemTitle, MSG, newItem, nowWith, removeItem, stageIndex, validateMockupStep, type DraftItem, type MockupDraft,
} from "@/lib/domain/request";

const file = { id: "f", provider: "cloudinary", key: "k", name: "a.png", mime: "image/png", size: 10, side: "ideal" as const };
const base = (): MockupDraft => ({ id: "r", title: "Home kit", notes: "", items: [] });
const item = (id: string, over: Partial<DraftItem> = {}): DraftItem => ({ ...newItem("c", "Jersey"), itemName: "Home", id, ...over });

describe("validateMockupStep", () => {
  it("needs a team or request name", () => expect(validateMockupStep({ ...base(), title: " " }, 0)).toBe(MSG.title));
  it("needs a product", () => expect(validateMockupStep(base(), 0)).toBe(MSG.category));
  it("needs no name on a card (owner 2026-11-03: no Name field)", () => {
    const d = { ...base(), items: [item("a", { notes: "x", itemName: "" }), item("b", { notes: "y", itemName: "" })] };
    expect(validateMockupStep(d, 0)).toBe("");
    expect(itemTitle(d.items, "b")).toBe("Jersey #2");
    const styled = [item("a", { itemName: "", neckStyle: "V-Neck" }), item("b", { itemName: "", neckStyle: "V-Neck" }), item("c", { itemName: "", neckStyle: "Round Neck" })];
    expect(itemTitle(styled, "b")).toBe("Jersey · V-Neck #2");
    expect(itemTitle(styled, "c")).toBe("Jersey · Round Neck");
  });
  it("needs a picture or a description on every card", () => {
    const d = { ...base(), items: [item("i")] };
    expect(validateMockupStep(d, 0)).toBe(MSG.art("Jersey · Home"));
    expect(validateMockupStep({ ...d, items: [item("i", { files: [file] })] }, 0)).toBe("");
    expect(validateMockupStep({ ...d, items: [item("i", { frontDesc: "Crest left chest" })] }, 0)).toBe("");
    expect(validateMockupStep({ ...d, items: [item("i", { notes: "Like our 2025 kit" })] }, 0)).toBe("");
    // Jersey Home has a picture, Jersey Away is empty: the second one is named.
    expect(validateMockupStep({ ...d, items: [item("a", { files: [file] }), item("b", { itemName: "Away" })] }, 0)).toBe(MSG.art("Jersey · Away"));
  });
  it("rejects a card copying a card that copies", () => {
    const d = { ...base(), items: [item("a", { notes: "x" }), item("b", { sameAs: "a" }), item("c", { sameAs: "b" })] };
    expect(validateMockupStep(d, 0)).toBe(SAME_AS_MSG);
  });
  it("needs the terms on review", () => {
    const d = { ...base(), items: [item("i", { notes: "x" })] };
    expect(validateMockupStep(d, 1, false)).toBe(MSG.terms);
    expect(validateMockupStep(d, 1, true)).toBe("");
  });
});

describe("product cards", () => {
  it("removing a card frees the cards that copied it", () => {
    const d = removeItem({ ...base(), items: [item("a"), item("b", { sameAs: "a" })] }, "a");
    expect(d.items).toEqual([item("b")]);
  });
  it("numbers an article added twice when it has no name yet", () => {
    const items = [item("a", { itemName: "" }), item("b", { itemName: "" }), item("c", { categoryId: "s", categoryName: "Shorts", itemName: "" })];
    expect(itemTitle(items, "b")).toBe("Jersey #2");
    expect(itemTitle(items, "c")).toBe("Shorts");
    expect(itemTitle([item("a"), item("b", { itemName: "Away" })], "b")).toBe("Jersey · Away");
  });
});

it("formats codes", () => {
  expect(formatCode("mockup", 1)).toBe("MR-00001");
  expect(formatCode("order", 2001)).toBe("OR-02001");
  expect(formatCode("mockup", 99999)).toBe("MR-99999");
  expect(formatCode("mockup", 100000)).toBe("MR-100000");
});

describe("customer status", () => {
  it("mockup stages", () => {
    expect(customerStatus("mockup", "admin", false)).toEqual(["Submitted", "new"]);
    expect(customerStatus("mockup", "designer", true)).toEqual(["Mockup design", "prog"]);
    expect(customerStatus("mockup", "client", true)).toEqual(["Awaiting your approval", "prog"]);
    expect(customerStatus("mockup", "done", true)).toEqual(["Approved", "ok"]);
    expect(customerStatus("mockup", "client_q", false)).toEqual(["Reply needed", "bad"]);
  });
  it("order stages", () => {
    // Production stages are one customer step, "In production".
    expect(stageIndex("order", "printing", true)).toBe(2);
    expect(stageIndex("order", "cutting", true)).toBe(2);
    expect(stageIndex("order", "packing", true)).toBe(2);
    expect(stageIndex("order", "designer", true)).toBe(1);
    expect(customerStatus("order", "stitching", true)).toEqual(["In production", "prog"]);
    expect(customerStatus("order", "done", true)).toEqual(["Dispatched", "ok"]);
  });
});

it("now with", () => {
  expect(nowWith("mockup", "admin")).toBe("Admin");
  expect(nowWith("mockup", "designer", "Ali")).toBe("Mockup Designer · Ali");
  expect(nowWith("order", "incharge")).toBe("Filing Incharge");
  expect(nowWith("order", "cutting")).toBe("Cutting");
});

describe("customer steps with a test print (spec 012)", () => {
  it("Submitted → Test print → Your approval → In production → Dispatched", async () => {
    const { stageIndex: si, customerStatus: cs, customerStages: st } = await import("@/lib/domain/request");
    expect(st("order", "needed")).toEqual(["Submitted", "Test print", "Your approval", "In production", "Dispatched"]);
    expect(st("order", "none")).toEqual(["Submitted", "Preparing print files", "In production", "Dispatched"]);
    expect(si("order", "admin", false, "needed")).toBe(0);
    expect(si("order", "printing", true, "printing")).toBe(1);
    expect(si("order", "incharge", true, "ready")).toBe(1);
    expect(si("order", "client", true, "customer")).toBe(2);
    expect(si("order", "designer", true, "approved")).toBe(3);
    expect(si("order", "cutting", true, "approved")).toBe(3);
    expect(si("order", "done", true, "approved")).toBe(4);
    expect(cs("order", "client", true, "customer")).toEqual(["🧪 Test print · waiting for your approval", "bad"]);
  });
});

describe("itemTitle: a style named like its product", () => {
  it("says the product once (owner 2026-11-06)", () => {
    const items = [{ id: "a", categoryId: "s", categoryName: "Short", itemName: "Short", neckStyle: "Short" }];
    expect(itemTitle(items, "a")).toBe("Short");
  });
});

describe("order parts on hold or cancelled (014)", () => {
  it("customer status and staff 'now with'", () => {
    expect(customerStatus("order", "hold", false)).toEqual(["⏳ Mockup not approved yet", "new"]);
    expect(customerStatus("order", "cancelled", true)).toEqual(["Cancelled", "bad"]);
    expect(nowWith("order", "hold")).toBe("⏳ On hold · design not approved");
    expect(nowWith("order", "cancelled")).toBe("Cancelled");
  });
});
