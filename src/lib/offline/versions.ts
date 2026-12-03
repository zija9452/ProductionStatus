import { DESIGNER_PAGE_SET } from "@/lib/domain/nav";

/**
 * What a list row shows of an order or shortfall: its saved detail is downloaded again only when this changes (owner
 * 2026-12-02). One place for the background saving and the open page, so they never disagree and download each
 * other's copies again and again (2026-12-03). Times as numbers: a date read through JSON and one from a Server
 * Action are the same moment but not the same text.
 */
const time = (x: unknown) => (x ? new Date(x as string | number | Date).getTime() || "" : "");

/** Pages kept whole (up to 400), not only their first 50. "to-check": the designer's files to check (owner 2026-12-03). */
export const WORK_PAGES: ReadonlySet<string> = new Set(["queue", "inbox", "tasks", "to-check"]);

/**
 * An order: stage, Rev, last step, last change of the order itself (a chat or edit that is not a step). ".d" on a
 * design page: an Incharge + Designer's copy there is the Designer's view (owner 2026-12-03).
 */
export function reqVer(r: { at: string; rev: number | string; lastAction?: { at?: unknown } | null; updatedAt?: unknown }, page: string): string {
  return `${r.at}.${r.rev}.${time(r.lastAction?.at)}.${time(r.updatedAt)}${DESIGNER_PAGE_SET.has(page) ? ".d" : ""}`;
}

/** A shortfall card. */
export const sfVer = (s: { at: string; qty: number; status: string; fixed: unknown }) => `${s.at}.${s.qty}.${s.status}.${String(s.fixed)}`;
