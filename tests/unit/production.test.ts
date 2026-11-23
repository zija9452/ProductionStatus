import { expect, it } from "vitest";
import { canDispatch, completeLabel, nextStage, planComplete, PROD_MSG } from "@/lib/domain/production";

it("stages follow Printing → … → Shipment → Dispatched (owner 2026-11-12)", () => {
  expect(nextStage("printing")).toBe("transfer");
  expect(nextStage("transfer")).toBe("cutting");
  expect(nextStage("cutting")).toBe("received");
  expect(nextStage("received")).toBe("stitching");
  expect(nextStage("finishing")).toBe("packing");
  expect(nextStage("packing")).toBe("shipment");
  expect(nextStage("shipment")).toBe("done");
});

it("labels follow the prototype", () => {
  expect(completeLabel("cutting")).toBe("Complete · send to Receiving");
  expect(completeLabel("packing")).toBe("Complete · send to Shipment");
  expect(completeLabel("shipment")).toBe("Complete · mark dispatched");
});

it("only the stage itself can complete", () => {
  expect(planComplete("cutting", "printing", 0)).toEqual({ error: PROD_MSG.notYours });
  expect(planComplete("admin", "printing", 0)).toEqual({ error: PROD_MSG.notYours });
  expect(planComplete("printing", "admin", 0)).toEqual({ error: PROD_MSG.notYours });
  expect(planComplete("printing", "printing", 0)).toEqual({ to: "transfer", kind: "stage_completed", data: { stage: "printing" }, action: "Printing completed", fromLabel: "Printing", toLabel: "Transfer" });
});

it("Shipment cannot dispatch with open shortfalls; other stages can move on", () => {
  expect(canDispatch(0)).toBe(true);
  expect(planComplete("shipment", "shipment", 2)).toEqual({ error: PROD_MSG.shortfalls(2) });
  expect(planComplete("shipment", "shipment", 0)).toMatchObject({ to: "done", toLabel: "Dispatched" });
  // Packed waits for its shortfalls to merge (owner 2026-11-12).
  expect(planComplete("packing", "packing", 2)).toEqual({ error: PROD_MSG.shortfalls(2) });
  expect(planComplete("packing", "packing", 0)).toMatchObject({ to: "shipment", toLabel: "Shipment" });
  expect(planComplete("finishing", "finishing", 2)).toMatchObject({ to: "packing" });
  expect(planComplete("cutting", "cutting", 3)).toMatchObject({ to: "received" });
});
