/**
 * What Printing fills in before an order goes on to Transfer (owner 2026-11-12, like the old AppSheet form). The lists
 * are Admin's (Administration → Machines, Employees, Printing); these are the pure rules.
 */

/**
 * Printing's own lists in Administration → Printing (table print_option). Paper sizes and GSM are per brand (owner
 * 2026-11-17: tables paper_size, paper_gsm), not lists of their own.
 */
export const PRINT_KINDS = [
  { kind: "ink", label: "Ink brands", one: "Ink brand" },
  { kind: "paper_brand", label: "Paper brands", one: "Paper brand" },
] as const;
export type PrintKind = (typeof PRINT_KINDS)[number]["kind"];
export const isPrintKind = (k: unknown): k is PrintKind => PRINT_KINDS.some((x) => x.kind === k);

/** Print size units (owner 2026-11-12): meter or square feet. */
export const SIZE_UNITS = [{ key: "m", label: "Meter" }, { key: "sqft", label: "Sq ft" }] as const;
export type SizeUnit = (typeof SIZE_UNITS)[number]["key"];

export type PrintLists = {
  machines: { name: string; units: number }[];
  operators: string[];
  ink: string[]; paper_brand: string[];
  /** Each brand's sizes, each with its GSM (owner 2026-11-17); only what Admin added. */
  paper: Record<string, { size: string; gsm: string[] }[]>;
};

/** A brand's sizes, and a size's GSM, from the lists. */
export const brandSizes = (lists: PrintLists, brand: string) => lists.paper[brand] ?? [];
export const sizeGsm = (lists: PrintLists, brand: string, size: string) => brandSizes(lists, brand).find((s) => s.size === size)?.gsm ?? [];

export type PrintRunInput = {
  /** The machine's numbers it ran on (owner 2026-11-17: one or more). */
  machine: string; machineNos: number[]; operator: string; printSize: string; sizeUnit: SizeUnit | null;
  ink: string; paperBrand: string; paperSize: string; paperGsm: string;
};

export type PrintField = "machine" | "machineNos" | "operator" | "printSize" | "ink" | "paperBrand" | "paperSize" | "paperGsm";

export const PRINT_MSG: Record<PrintField, string> = {
  machine: "The designer has not chosen the machine yet.",
  machineNos: "Choose the machine number (one or more).",
  operator: "Choose the operator.",
  printSize: "Write the print size as a number and choose Meter or Sq ft.",
  ink: "Choose the ink brand.",
  paperBrand: "Choose the paper brand.",
  paperSize: "Choose the paper size.",
  paperGsm: "Choose the paper GSM.",
};

/**
 * What is missing or wrong, field by field (each shown under its own box); empty when it can go. Every list value must
 * be in Admin's list; Machine # is needed when the machine has numbers; Print size is optional, but a number needs a unit.
 */
export function printRunErrors(v: PrintRunInput, lists: PrintLists): Partial<Record<PrintField, string>> {
  const e: Partial<Record<PrintField, string>> = {};
  const m = lists.machines.find((x) => x.name === v.machine);
  if (!m) e.machine = PRINT_MSG.machine;
  // A machine with numbers: at least one, each its own, none twice (owner 2026-11-17: a big order on #1 and #2).
  else if (m.units > 0 && !(v.machineNos.length && new Set(v.machineNos).size === v.machineNos.length
    && v.machineNos.every((n) => Number.isInteger(n) && n >= 1 && n <= m.units))) e.machineNos = PRINT_MSG.machineNos;
  if (!lists.operators.includes(v.operator)) e.operator = PRINT_MSG.operator;
  const size = v.printSize.trim();
  // Required (owner 2026-11-13: was optional).
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(size) || Number(size) <= 0 || !v.sizeUnit) e.printSize = PRINT_MSG.printSize;
  if (!lists.ink.includes(v.ink)) e.ink = PRINT_MSG.ink;
  if (!lists.paper_brand.includes(v.paperBrand)) e.paperBrand = PRINT_MSG.paperBrand;
  // The size must be the brand's and the GSM that size's (owner 2026-11-17).
  if (!brandSizes(lists, v.paperBrand).some((s) => s.size === v.paperSize)) e.paperSize = PRINT_MSG.paperSize;
  if (!sizeGsm(lists, v.paperBrand, v.paperSize).includes(v.paperGsm)) e.paperGsm = PRINT_MSG.paperGsm;
  return e;
}

/** "#1, #2", in order. */
export const machineNosText = (nos: number[]) => [...nos].sort((a, b) => a - b).map((n) => `#${n}`).join(", ");

/** "12.5 m", "135 sq ft", or null. */
export const printSizeText = (size: string | null, unit: string | null) =>
  size ? `${size} ${unit === "sqft" ? "sq ft" : "m"}` : null;

/** One line for the panel and the history: "Mimaki 2-Head #2 · OWAIS · SHAHID (CMYK) · SEEING · 64X300 · 50 GSM · 12.5 m". */
export function printRunText(r: { machine: string; machineNos: number[]; operator: string; ink: string; paperBrand: string; paperSize: string; paperGsm: string; printSize: string | null; sizeUnit: string | null }): string {
  return [`${r.machine}${r.machineNos.length ? ` ${machineNosText(r.machineNos)}` : ""}`, r.operator, r.ink, r.paperBrand, r.paperSize, r.paperGsm, printSizeText(r.printSize, r.sizeUnit)]
    .filter(Boolean).join(" · ");
}
