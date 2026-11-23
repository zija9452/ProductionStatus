/**
 * The From–To dates of Admin's reports (owner 2026-11-21), by calendar day in Pakistan time. Pure, so the Generate
 * dialog and the server read the same range.
 */

/**
 * Longer ranges get no PDF (owner 2026-11-21: "sal bhar ka data" is too heavy for a PDF; take the Excel).
 */
export const PDF_MAX_DAYS = 31;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const at = (s: string) => new Date(`${s}T00:00:00Z`);

/** Today's date in Pakistan (YYYY-MM-DD), the same on the server and in the browser. */
export const todayPk = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(now);

/** A valid YYYY-MM-DD (a real day), else null. */
export const validDay = (s: unknown): string | null => (typeof s === "string" && ISO.test(s) && iso(at(s)) === s ? s : null);

/** Days in a range, both ends counted. */
export const daysIn = (from: string, to: string) => Math.round((at(to).getTime() - at(from).getTime()) / 86_400_000) + 1;

/** From–To as given: both real days, From not after To; else the message to show. */
export function checkRange(from: unknown, to: unknown): { ok: true; from: string; to: string } | { ok: false; error: string } {
  const f = validDay(from), t = validDay(to);
  if (!f || !t) return { ok: false, error: "Choose the From and To dates." };
  if (f > t) return { ok: false, error: "From date is after the To date." };
  return { ok: true, from: f, to: t };
}
