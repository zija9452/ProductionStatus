import { z } from "zod";
import { printListsFor, transferLists } from "@/lib/admin/queries";
import { printRunErrors, SIZE_UNITS } from "@/lib/domain/printing";
import { transferRunErrors } from "@/lib/domain/transfer";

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
export async function checkPrintRun(input: unknown, machine: string): Promise<{ run: PrintRunData } | { error: string }> {
  const p = PrintRunBody.safeParse(input);
  if (!p.success) return { error: "Fill in the printing details." };
  const lists = await printListsFor(machine || null);
  const data = { ...p.data, machine };
  const bad = Object.values(printRunErrors(data, lists))[0];
  if (bad) return { error: bad };
  return {
    run: { ...data, machineNos: lists.machines.find((m) => m.name === machine)!.units ? [...data.machineNos].sort((a, b) => a - b) : [],
      sizeUnit: data.printSize ? data.sizeUnit : null },
  };
}

/** The transfer run to save; `testRun`: the test print itself (it ticks "TP checked"). */
export async function checkTransferRun(input: unknown, testRun: boolean): Promise<{ run: TransferRunData } | { error: string }> {
  const p = TransferRunBody.safeParse(input);
  if (!p.success) return { error: "Fill in the transfer details." };
  const bad = Object.values(transferRunErrors(p.data, await transferLists(), testRun))[0];
  if (bad) return { error: bad };
  return { run: { ...p.data, shrinked: !!p.data.shrinked, tpChecked: !!p.data.tpChecked } };
}
