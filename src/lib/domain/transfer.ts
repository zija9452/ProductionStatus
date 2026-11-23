/**
 * What Transfer fills in before an order goes on to Cutting (owner 2026-11-12, like the old AppSheet form): shrinked,
 * test print checked, temperature, speed and the transfer machine. The three lists are Admin's (Administration →
 * Transfer, table print_option); these are the pure rules.
 */

/** Transfer's own lists in Administration → Transfer (table print_option, like Printing's). */
export const TRANSFER_KINDS = [
  { kind: "transfer_temp", label: "Temperatures", one: "Temperature" },
  { kind: "transfer_speed", label: "Speeds", one: "Speed" },
  { kind: "transfer_machine", label: "Transfer machines", one: "Transfer machine" },
] as const;
export type TransferKind = (typeof TRANSFER_KINDS)[number]["kind"];

export type TransferLists = { temperatures: string[]; speeds: string[]; machines: string[] };

export type TransferRunInput = { shrinked: boolean | null; tpChecked: boolean | null; temperature: string; speed: string; machine: string };
export type TransferField = keyof TransferRunInput;

export const TRANSFER_MSG: Record<TransferField, string> = {
  shrinked: "Choose N or Y.",
  tpChecked: "Choose N or Y.",
  temperature: "Choose the temperature.",
  speed: "Choose the speed.",
  machine: "Choose the transfer machine.",
};

/** What is missing, field by field (each shown under its own boxes); empty when it can go. */
/** `testRun`: this run is the test print itself, so no "Test print checked" (owner 2026-11-16). */
export function transferRunErrors(v: TransferRunInput, lists: TransferLists, testRun = false): Partial<Record<TransferField, string>> {
  const e: Partial<Record<TransferField, string>> = {};
  // No operator (owner 2026-11-12): a team of four runs Transfer together.
  if (v.shrinked === null) e.shrinked = TRANSFER_MSG.shrinked;
  if (!testRun && v.tpChecked === null) e.tpChecked = TRANSFER_MSG.tpChecked;
  if (!lists.temperatures.includes(v.temperature)) e.temperature = TRANSFER_MSG.temperature;
  if (!lists.speeds.includes(v.speed)) e.speed = TRANSFER_MSG.speed;
  if (!lists.machines.includes(v.machine)) e.machine = TRANSFER_MSG.machine;
  return e;
}

/** One line for the panel and the history: "Shrinked Y · Test print checked N · 220° · Speed 14 · New Machine". */
export function transferRunText(r: { shrinked: boolean; tpChecked: boolean; temperature: string; speed: string; machine: string; testPrint?: boolean }): string {
  return [`Shrinked ${r.shrinked ? "Y" : "N"}`, r.testPrint ? "" : `Test print checked ${r.tpChecked ? "Y" : "N"}`, `${r.temperature}°`, `Speed ${r.speed}`, r.machine].filter(Boolean).join(" · ");
}
