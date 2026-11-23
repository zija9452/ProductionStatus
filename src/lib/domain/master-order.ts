import { STAGE_NAME } from "./roles";
import type { PrintLists } from "./printing";
import type { TransferLists } from "./transfer";

/** The steps to Packed, in order, each with its date (owner 2026-11-17: "cutting date, stitching date"). */
export const MASTER_STEPS = ["designing", "printing", "transfer", "cutting", "received", "stitching", "finishing", "packing"] as const;
export type MasterStep = (typeof MASTER_STEPS)[number];
export const STEP_LABEL: Record<MasterStep, string> = { designing: "Designing", ...STAGE_NAME };

/** Dates must follow the steps (a later step not before an earlier one) and not be in the future. */
export function masterDateError(dates: Record<MasterStep, string>, steps: readonly MasterStep[], today: string): string | null {
  let prev = "";
  for (const s of steps) {
    const d = dates[s];
    if (!d) return `Choose the ${STEP_LABEL[s]} date.`;
    if (d > today) return `${STEP_LABEL[s]} date can't be in the future.`;
    if (prev && d < prev) return `${STEP_LABEL[s]} date can't be before the step before it.`;
    prev = d;
  }
  return null;
}

export type MasterLists = { clients: { id: string; name: string }[]; products: { id: string; name: string; route: "printing" | "cutting" }[]; fabrics: string[]; designers: { id: string; name: string }[]; print: PrintLists; transfer: TransferLists };
