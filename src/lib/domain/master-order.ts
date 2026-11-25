import { fabricLabel } from "./products";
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

/** `customerId` on products and fabrics (spec 017): whose catalog, null = global; the form offers the client's own and the global ones. */
export type MasterLists = {
  clients: { id: string; name: string }[];
  products: { id: string; name: string; route: "printing" | "cutting"; customerId: string | null }[];
  fabrics: { name: string; gsm: number | null; customerId: string | null }[];
  designers: { id: string; name: string }[]; print: PrintLists; transfer: TransferLists;
};

/**
 * The products and fabrics a master order for one client offers (spec 017, owner 2026-11-24): the client's own first,
 * then the global ones; global products are marked "(Global)" so two of the same name can be told apart.
 */
export function masterChoices(lists: Pick<MasterLists, "products" | "fabrics">, customerId: string) {
  const mine = <T extends { customerId: string | null }>(x: T[]) => [...x.filter((r) => r.customerId === customerId), ...x.filter((r) => r.customerId === null)];
  return {
    products: mine(lists.products).map((p) => ({ ...p, name: p.customerId ? p.name : `${p.name} (Global)` })),
    // "Polyzone 160 GSM" (owner 2026-11-25): one name may have several GSMs, each its own choice.
    fabrics: [...new Set(mine(lists.fabrics).map(fabricLabel))],
  };
}
