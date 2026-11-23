import { describe, expect, it } from "vitest";
import { TRANSFER_MSG, transferRunErrors, transferRunText, type TransferLists, type TransferRunInput } from "@/lib/domain/transfer";

const lists: TransferLists = { temperatures: ["200", "220"], speeds: ["10", "14"], machines: ["Old Machine", "New Machine"] };
const ok: TransferRunInput = { shrinked: true, tpChecked: false, temperature: "220", speed: "14", machine: "New Machine" };

describe("Transfer's form (owner 2026-11-12)", () => {
  it("passes when everything is chosen from Admin's lists", () => {
    expect(transferRunErrors(ok, lists)).toEqual({});
  });
  it("needs N or Y on both questions", () => {
    expect(transferRunErrors({ ...ok, shrinked: null, tpChecked: null }, lists)).toEqual({ shrinked: TRANSFER_MSG.shrinked, tpChecked: TRANSFER_MSG.tpChecked });
  });
  it("needs values from the lists", () => {
    expect(Object.keys(transferRunErrors({ ...ok, temperature: "300", speed: "", machine: "X" }, lists)).sort()).toEqual(["machine", "speed", "temperature"]);
  });
  it("reads as one line", () => {
    expect(transferRunText({ ...ok, shrinked: true, tpChecked: false })).toBe("Shrinked Y · Test print checked N · 220° · Speed 14 · New Machine");
  });
});
