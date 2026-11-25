import { describe, expect, it } from "vitest";
import { MASTER_STEPS, masterDateError, masterChoices } from "@/lib/domain/master-order";

const all = (d: string) => Object.fromEntries(MASTER_STEPS.map((s) => [s, d])) as Record<(typeof MASTER_STEPS)[number], string>;

describe("masterDateError (owner 2026-11-17: each step's date)", () => {
  it("accepts dates in step order, same day allowed", () => {
    expect(masterDateError(all("2026-11-10"), MASTER_STEPS, "2026-11-17")).toBeNull();
  });
  it("refuses a later step before an earlier one", () => {
    expect(masterDateError({ ...all("2026-11-10"), stitching: "2026-11-09" }, MASTER_STEPS, "2026-11-17")).toBe("Stitching date can't be before the step before it.");
  });
  it("refuses a future date and a missing one", () => {
    expect(masterDateError({ ...all("2026-11-10"), packing: "2026-11-20" }, MASTER_STEPS, "2026-11-17")).toBe("Packed date can't be in the future.");
    expect(masterDateError({ ...all("2026-11-10"), cutting: "" }, MASTER_STEPS, "2026-11-17")).toBe("Choose the Cutting date.");
  });
  it("skips Printing and Transfer for a product cut straight from fabric", () => {
    const steps = MASTER_STEPS.filter((s) => s !== "printing" && s !== "transfer");
    expect(masterDateError({ ...all("2026-11-10"), printing: "" }, steps, "2026-11-17")).toBeNull();
  });
});

describe("Spec 017: masterChoices", () => {
  const lists = {
    products: [
      { id: "g1", name: "Baseball · Jersey", route: "printing" as const, customerId: null },
      { id: "a1", name: "Football · Jersey", route: "printing" as const, customerId: "A" },
      { id: "b1", name: "Cricket · Shirt", route: "printing" as const, customerId: "B" },
    ],
    fabrics: [
      { name: "Mesh", gsm: 160, customerId: null }, { name: "Interlock", gsm: null, customerId: "A" }, { name: "Mesh", gsm: 160, customerId: "A" },
      { name: "Mesh", gsm: 200, customerId: "A" }, { name: "Silk", gsm: 120, customerId: "B" },
    ],
  };
  it("offers the client's own first, then global (marked), never another client's", () => {
    const c = masterChoices(lists, "A");
    expect(c.products.map((p) => p.name)).toEqual(["Football · Jersey", "Baseball · Jersey (Global)"]);
    expect(c.fabrics).toEqual(["Interlock", "Mesh 160 GSM", "Mesh 200 GSM"]);
    expect(masterChoices(lists, "C").products.map((p) => p.id)).toEqual(["g1"]);
  });
});
