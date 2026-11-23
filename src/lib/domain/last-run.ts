import { machineNosText, type PrintRunInput } from "./printing";
import type { TransferRunInput } from "./transfer";

/**
 * What Printing and Transfer chose last time (owner 2026-11-17): the test print's run for the full order after it, or
 * the earlier order's run for an add-on. A choice that differs shows a warning under it (never blocks). Operator and
 * print size are not compared (they change every time).
 */
export type PrintRef = { machineNos: number[]; ink: string; paperBrand: string; paperSize: string; paperGsm: string };
export type TransferRef = { shrinked: boolean; temperature: string; speed: string; machine: string };
export type RunRef = {
  /** "Test print" or "Last time (OR-1001-1)". */
  label: string;
  print: PrintRef | null;
  transfer: TransferRef | null;
};

export type PrintWarnField = keyof PrintRef;
export type TransferWarnField = keyof TransferRef;

const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Per field, last time's value when this one (already chosen) differs. */
export function printWarnings(v: PrintRunInput, ref: PrintRef | null): Partial<Record<PrintWarnField, string>> {
  if (!ref) return {};
  const w: Partial<Record<PrintWarnField, string>> = {};
  if (v.machineNos.length && ref.machineNos.length && !sameSet(v.machineNos, ref.machineNos)) w.machineNos = machineNosText(ref.machineNos);
  for (const k of ["ink", "paperBrand", "paperSize", "paperGsm"] as const) if (v[k] && ref[k] && v[k] !== ref[k]) w[k] = ref[k];
  return w;
}

export function transferWarnings(v: TransferRunInput, ref: TransferRef | null): Partial<Record<TransferWarnField, string>> {
  if (!ref) return {};
  const w: Partial<Record<TransferWarnField, string>> = {};
  if (v.shrinked !== null && v.shrinked !== ref.shrinked) w.shrinked = ref.shrinked ? "Y" : "N";
  if (v.temperature && v.temperature !== ref.temperature) w.temperature = `${ref.temperature}°`;
  if (v.speed && v.speed !== ref.speed) w.speed = ref.speed;
  if (v.machine && v.machine !== ref.machine) w.machine = ref.machine;
  return w;
}
