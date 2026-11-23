import { describe, expect, it } from "vitest";
import { PRINT_MSG, printRunErrors, printRunText, type PrintLists, type PrintRunInput } from "@/lib/domain/printing";

const lists: PrintLists = {
  machines: [{ name: "Mimaki 2-Head", units: 4 }, { name: "Grando 2Pass", units: 0 }],
  operators: ["OWAIS"], ink: ["SHAHID (CMYK)"], paper_brand: ["SEEING", "AMIR"],
  paper: { SEEING: [{ size: "64X300", gsm: ["50 GSM"] }], AMIR: [{ size: "60X200", gsm: ["70 GSM"] }] },
};
const ok: PrintRunInput = { machine: "Mimaki 2-Head", machineNos: [2], operator: "OWAIS", printSize: "12.5", sizeUnit: "m", ink: "SHAHID (CMYK)", paperBrand: "SEEING", paperSize: "64X300", paperGsm: "50 GSM" };

describe("Printing's form (owner 2026-11-12)", () => {
  it("passes when everything is from Admin's lists", () => {
    expect(printRunErrors(ok, lists)).toEqual({});
    // The print size is required (owner 2026-11-13).
    expect(printRunErrors({ ...ok, printSize: "", sizeUnit: null }, lists).printSize).toBe(PRINT_MSG.printSize);
  });
  it("needs Machine # only on a machine with numbers", () => {
    expect(printRunErrors({ ...ok, machineNos: [] }, lists).machineNos).toBe(PRINT_MSG.machineNos);
    expect(printRunErrors({ ...ok, machineNos: [5] }, lists).machineNos).toBe(PRINT_MSG.machineNos);
    expect(printRunErrors({ ...ok, machine: "Grando 2Pass", machineNos: [] }, lists)).toEqual({});
  });
  it("Machine #: one or more, none twice (owner 2026-11-17)", () => {
    expect(printRunErrors({ ...ok, machineNos: [1, 2] }, lists)).toEqual({});
    expect(printRunErrors({ ...ok, machineNos: [2, 2] }, lists).machineNos).toBe(PRINT_MSG.machineNos);
  });
  it("names each missing field", () => {
    const e = printRunErrors({ ...ok, operator: "", ink: "Other", paperGsm: "" }, lists);
    expect(Object.keys(e).sort()).toEqual(["ink", "operator", "paperGsm"]);
  });
  it("paper: the size must be the brand's and the GSM that size's (owner 2026-11-17)", () => {
    expect(printRunErrors({ ...ok, paperBrand: "AMIR" }, lists).paperSize).toBe(PRINT_MSG.paperSize);
    expect(printRunErrors({ ...ok, paperGsm: "70 GSM" }, lists).paperGsm).toBe(PRINT_MSG.paperGsm);
    expect(printRunErrors({ ...ok, paperBrand: "AMIR", paperSize: "60X200", paperGsm: "70 GSM" }, lists)).toEqual({});
  });
  it("print size: a number with a unit", () => {
    expect(printRunErrors({ ...ok, printSize: "abc" }, lists).printSize).toBe(PRINT_MSG.printSize);
    expect(printRunErrors({ ...ok, sizeUnit: null }, lists).printSize).toBe(PRINT_MSG.printSize);
  });
  it("reads as one line", () => {
    expect(printRunText({ ...ok, printSize: "135", sizeUnit: "sqft" })).toBe("Mimaki 2-Head #2 · OWAIS · SHAHID (CMYK) · SEEING · 64X300 · 50 GSM · 135 sq ft");
    expect(printRunText({ ...ok, machineNos: [2, 1], printSize: "135", sizeUnit: "sqft" })).toBe("Mimaki 2-Head #1, #2 · OWAIS · SHAHID (CMYK) · SEEING · 64X300 · 50 GSM · 135 sq ft");
  });
});
