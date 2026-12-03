import { z } from "zod";
import { printListsFor, transferLists } from "@/lib/admin/queries";
import { printRunErrors, SIZE_UNITS, type PrintLists } from "@/lib/domain/printing";
import { transferRunErrors, type TransferLists } from "@/lib/domain/transfer";

/**
 * Printing's and Transfer's forms, checked on the server against Admin's lists (owner 2026-11-12). Shared by an order's
 * Complete and a shortfall's (owner 2026-11-18: the same forms, the same rules).
 */
const PrintRunBody = z.object({
  machine: z.string().max(60), machineNos: z.array(z.number().int().min(1).max(50)).max(50), operator: z.string().max(80),
  printSize: z.string().trim().max(12), sizeUnit: z.enum(SIZE_UNITS.map((u) => u.key) as ["m", "sqft"]).nullable(),
  ink: z.string().max(60), paperBrand: z.string().max(60), paperSize: z.string().max(60), paperGsm: z.string().max(60),
});

const TransferRunBody = z.object({
  shrinked: z.boolean().nullable(), tpChecked: z.boolean().nullable(),
  temperature: z.string().max(60), speed: z.string().max(60), machine: z.string().max(60),
});

export type PrintRunData = z.infer<typeof PrintRunBody>;
export type TransferRunData = { shrinked: boolean; tpChecked: boolean; temperature: string; speed: string; machine: string };

/** The print run to save, on `machine` (the order's: the designer / Incharge chose it, never Printing). */
export async function checkPrintRun(input: unknown, machine: string, offline = false): Promise<{ run: PrintRunData } | { error: string }> {
  const p = PrintRunBody.safeParse(input);
  if (!p.success) return { error: "Fill in the printing details." };
  const data = { ...p.data, machine };
  const lists = offline ? withPrintValues(await printListsFor(machine || null), data) : await printListsFor(machine || null);
  const bad = Object.values(printRunErrors(data, lists))[0];
  if (bad) return { error: bad };
  return {
    run: { ...data, machineNos: lists.machines.find((m) => m.name === machine)!.units ? [...data.machineNos].sort((a, b) => a - b) : [],
      sizeUnit: data.printSize ? data.sizeUnit : null },
  };
}

/** The transfer run to save; `testRun`: the test print itself (it ticks "TP checked"). */
export async function checkTransferRun(input: unknown, testRun: boolean, offline = false): Promise<{ run: TransferRunData } | { error: string }> {
  const p = TransferRunBody.safeParse(input);
  if (!p.success) return { error: "Fill in the transfer details." };
  const lists = offline ? withTransferValues(await transferLists(), p.data) : await transferLists();
  const bad = Object.values(transferRunErrors(p.data, lists, testRun))[0];
  if (bad) return { error: bad };
  return { run: { ...p.data, shrinked: !!p.data.shrinked, tpChecked: !!p.data.tpChecked } };
}

/**
 * Spec 019 (FR-025): a form filled in while the device was offline keeps a value Admin removed from a list meanwhile
 * (e.g. a machine). The lists get the form's own values added, so only missing or badly shaped fields still fail.
 */
export function withPrintValues(l: PrintLists, v: PrintRunData): PrintLists {
  const add = (xs: string[], x: string) => (x && !xs.includes(x) ? [...xs, x] : xs);
  const units = Math.max(0, ...v.machineNos);
  const sizes = l.paper[v.paperBrand] ?? [];
  const size = sizes.find((x) => x.size === v.paperSize);
  return {
    machines: l.machines.some((m) => m.name === v.machine) || !v.machine ? l.machines : [...l.machines, { name: v.machine, units }],
    operators: add(l.operators, v.operator), ink: add(l.ink, v.ink), paper_brand: add(l.paper_brand, v.paperBrand),
    paper: !v.paperBrand || !v.paperSize ? l.paper : {
      ...l.paper,
      [v.paperBrand]: size ? sizes.map((x) => (x === size ? { ...x, gsm: add(x.gsm, v.paperGsm) } : x)) : [...sizes, { size: v.paperSize, gsm: v.paperGsm ? [v.paperGsm] : [] }],
    },
  };
}

export function withTransferValues(l: TransferLists, v: { temperature: string; speed: string; machine: string }): TransferLists {
  const add = (xs: string[], x: string) => (x && !xs.includes(x) ? [...xs, x] : xs);
  return { temperatures: add(l.temperatures, v.temperature), speeds: add(l.speeds, v.speed), machines: add(l.machines, v.machine) };
}
