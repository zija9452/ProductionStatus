import { describe, expect, it } from "vitest";
import { printWarnings, transferWarnings } from "@/lib/domain/last-run";
import type { PrintRunInput } from "@/lib/domain/printing";

const ref = { machineNos: [1, 2], ink: "SHAHID (CMYK)", paperBrand: "SEEING", paperSize: "64X300", paperGsm: "50 GSM" };
const v: PrintRunInput = { machine: "Mimaki 2-Head", machineNos: [], operator: "", printSize: "", sizeUnit: "m", ink: "", paperBrand: "", paperSize: "", paperGsm: "" };

describe("Last time's choices (owner 2026-11-17)", () => {
  it("warns only on a chosen value that differs", () => {
    expect(printWarnings(v, ref)).toEqual({});
    expect(printWarnings({ ...v, ink: "SHAHID (CMYK)", paperBrand: "AMIR", machineNos: [2, 1] }, ref)).toEqual({ paperBrand: "SEEING" });
    expect(printWarnings({ ...v, machineNos: [1] }, ref)).toEqual({ machineNos: "#1, #2" });
  });
  it("nothing to compare with: no warnings", () => {
    expect(printWarnings({ ...v, ink: "X" }, null)).toEqual({});
    expect(transferWarnings({ shrinked: true, tpChecked: null, temperature: "200", speed: "12", machine: "Old" }, null)).toEqual({});
  });
  it("transfer: shrinked, temperature, speed, machine", () => {
    const t = { shrinked: false, temperature: "200", speed: "12", machine: "Old Machine" };
    expect(transferWarnings({ shrinked: true, tpChecked: null, temperature: "220", speed: "12", machine: "" }, t)).toEqual({ shrinked: "N", temperature: "200°" });
  });
});
