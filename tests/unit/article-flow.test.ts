import { describe, expect, it } from "vitest";
import { articleHolders, canAssign, passingBack, FLOW_MSG, planStage, requestStages, stageChip } from "@/lib/domain/article-flow";

describe("planStage (each article on its own)", () => {
  it("✓ sends the article one step on", () => {
    expect(planStage("incharge", "incharge", "ok", "")).toEqual({ to: "admin" });
    expect(planStage("admin", "admin", "ok", "")).toEqual({ to: "client" });
    expect(planStage("client", "customer", "ok", "")).toEqual({ to: "approved" });
  });
  it("↩ changes sends it one step back, with a note", () => {
    expect(planStage("incharge", "incharge", "changes", "Red base")).toEqual({ to: "designer" });
    expect(planStage("admin", "admin", "changes", "Bigger logo")).toEqual({ to: "incharge" });
    expect(planStage("client", "customer", "changes", "Navy collar")).toEqual({ to: "admin" });
    expect(planStage("client", "customer", "changes", " ")).toEqual({ error: FLOW_MSG.note });
    // The team's ↩ goes back at once; the note is optional (written in the chat).
    expect(planStage("incharge", "incharge", "changes", "")).toEqual({ to: "designer" });
  });
  it("only the article's own reviewer answers it", () => {
    expect(planStage("admin", "incharge", "ok", "")).toEqual({ error: FLOW_MSG.notYours });
    expect(planStage("approved", "customer", "ok", "")).toEqual({ error: FLOW_MSG.notYours });
    expect(planStage(null, "admin", "ok", "")).toEqual({ error: FLOW_MSG.notYours });
  });
});

describe("requestStages", () => {
  it("is held by its earliest open article and lists every stage it is at", () => {
    expect(requestStages(["admin", "designer", "approved", "incharge"])).toEqual({ at: "designer", stages: ["designer", "incharge", "admin"] });
    expect(requestStages(["client", "approved"])).toEqual({ at: "client", stages: ["client"] });
  });
  it("is done when every article is approved", () => {
    expect(requestStages(["approved", "approved"])).toEqual({ at: "done", stages: [] });
  });
});

describe("stageChip", () => {
  it("says where the article is", () => {
    expect(stageChip("incharge")?.label).toBe("🔒 Incharge review");
    expect(stageChip("approved")?.tone).toBe("ok");
    expect(stageChip(null)).toBeNull();
  });
});

describe("canAssign", () => {
  it("new articles with the Incharge and articles with a designer", () => {
    expect(canAssign({ stage: "incharge", hasPictures: false })).toBe(true);
    expect(canAssign({ stage: "designer", hasPictures: true })).toBe(true);
    expect(canAssign({ stage: "incharge", hasPictures: true })).toBe(false);
    expect(canAssign({ stage: "admin", hasPictures: true })).toBe(false);
    expect(canAssign({ stage: "approved", hasPictures: true })).toBe(false);
    // Admin (owner 2026-11-03): a new article still with Admin, or a designer change; never one under review.
    expect(canAssign({ stage: "admin", hasPictures: false }, "admin")).toBe(true);
    expect(canAssign({ stage: "admin", hasPictures: true }, "admin")).toBe(false);
    expect(canAssign({ stage: "designer", hasPictures: false }, "admin")).toBe(true);
    expect(canAssign({ stage: "incharge", hasPictures: false }, "admin")).toBe(false);
    expect(canAssign({ stage: "admin", hasPictures: false })).toBe(false);
  });
});

describe("passingBack", () => {
  it("changes on their way to the designer can only be passed on", () => {
    expect(passingBack({ stage: "admin", stageNoteBy: "customer" })).toBe(true);
    expect(passingBack({ stage: "incharge", stageNoteBy: "admin" })).toBe(true);
    expect(passingBack({ stage: "incharge", stageNoteBy: null })).toBe(false);
    expect(passingBack({ stage: "designer", stageNoteBy: "incharge" })).toBe(false);
  });
});

describe("articleHolders", () => {
  it("groups the articles by who has them, earliest first", () => {
    const g = articleHolders([
      { stage: "designer", designerId: "d1" }, { stage: "designer", designerId: "d2" }, { stage: "designer", designerId: "d1" },
      { stage: "incharge", designerId: null }, { stage: "approved", designerId: "d2" },
    ], { d1: "Ali", d2: "Sara" });
    expect(g.map((x) => [x.label, x.articles, x.note])).toEqual([
      ["✏ Ali", [1, 3], ""], ["✏ Sara", [2], ""], ["Mockup Incharge", [4], "not assigned"], ["✓ Approved", [5], ""],
    ]);
  });
});
