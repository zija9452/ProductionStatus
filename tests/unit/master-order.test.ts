import { describe, expect, it } from "vitest";
import { MASTER_STEPS, masterDateError } from "@/lib/domain/master-order";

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
