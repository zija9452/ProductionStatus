import { describe, expect, it } from "vitest";
import { printRunErrors } from "@/lib/domain/printing";
import { transferRunErrors } from "@/lib/domain/transfer";
import { withPrintValues, withTransferValues } from "@/lib/requests/runs";

const lists = { machines: [{ name: "Epson", units: 0 }], operators: ["OWAIS"], ink: ["CMYK"], paper_brand: ["SEEING"], paper: { SEEING: [{ size: "64X300", gsm: ["50"] }] } };
const run = { machine: "Mimaki", machineNos: [2], operator: "SHAHID", printSize: "12.5", sizeUnit: "m" as const, ink: "Old ink", paperBrand: "Gone", paperSize: "44X100", paperGsm: "45" };

describe("offline forms keep values Admin removed meanwhile (FR-025)", () => {
  it("print: removed machine, operator, ink and paper are accepted", () => {
    expect(printRunErrors(run, lists)).not.toEqual({});
    expect(printRunErrors(run, withPrintValues(lists, run))).toEqual({});
  });
  it("print: a missing or badly shaped field still fails", () => {
    expect(printRunErrors({ ...run, printSize: "" }, withPrintValues(lists, { ...run, printSize: "" }))).toHaveProperty("printSize");
    expect(printRunErrors({ ...run, operator: "" }, withPrintValues(lists, { ...run, operator: "" }))).toHaveProperty("operator");
  });
  it("transfer: removed temperature, speed and machine are accepted; Y/N still required", () => {
    const t = { shrinked: true, tpChecked: false, temperature: "230", speed: "9", machine: "Old press" };
    const l = { temperatures: ["220"], speeds: ["14"], machines: ["New"] };
    expect(transferRunErrors(t, withTransferValues(l, t))).toEqual({});
    expect(transferRunErrors({ ...t, shrinked: null }, withTransferValues(l, t))).toHaveProperty("shrinked");
  });
});
