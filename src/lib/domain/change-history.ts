import { dataOf, kindOf, type HistoryData } from "./history-kind";
/**
 * Decision record of change requests on approved articles (owner 2026-11-06), rebuilt from request_history (no table):
 * per article, in time order, a "Change requested…" row opens a request and Admin's next decision closes it.
 */

export type ChangeHistoryRow = {
  id: string; itemId: string | null; action: string; at: Date; actorId: string | null; note: string;
  /** Approved picture rev when the request was made. */
  rev: number;
  /** The picture rev asked about / decided on. */
  baseRev: number | null;
};

export type ChangeResult = "reopened" | "approved" | "declined" | "replaced";

export type ChangeRecord = {
  itemId: string;
  /** null = Admin reopened without a request. */
  kind: "approve" | "changes" | null;
  askedRev: number | null; approvedRev: number | null; askedNote: string; askedAt: Date | null; askedBy: string | null;
  result: ChangeResult; decidedAt: Date; decidedBy: string | null; decidedNote: string;
  /** The rev that ended up approved ("approved" only). */
  decidedRev: number | null;
};


/** What a history row does to a change request, or null when it does not touch one (by its kind; typed history). */
export function changeStep(h: { action: string; kind?: string | null; data?: HistoryData | null }): { open: "approve" | "changes" } | { close: Exclude<ChangeResult, "replaced"> } | null {
  const k = kindOf(h);
  if (k === "change_requested") return { open: dataOf(h).approve ? "approve" : "changes" };
  if (k === "change_accepted") return { close: dataOf(h).approved ? "approved" : "reopened" };
  if (k === "change_declined") return { close: "declined" };
  if (k === "reopened") return { close: "reopened" };
  return null;
}

/** Every resolved change request (and reopen without one), newest decision first. */
export function resolvedChanges(rows: ChangeHistoryRow[]): ChangeRecord[] {
  const out: ChangeRecord[] = [];
  const open = new Map<string, ChangeHistoryRow & { kind: "approve" | "changes" }>();
  const sorted = rows.filter((r) => r.itemId).sort((a, b) => a.at.getTime() - b.at.getTime() || a.id.localeCompare(b.id));
  for (const r of sorted) {
    const step = changeStep(r);
    if (!step) continue;
    const itemId = r.itemId!;
    const was = open.get(itemId);
    const asked = (o: typeof was) => o
      ? { kind: o.kind, askedRev: o.baseRev, approvedRev: o.rev, askedNote: o.note, askedAt: o.at, askedBy: o.actorId }
      : { kind: null, askedRev: null, approvedRev: r.rev, askedNote: "", askedAt: null, askedBy: null };
    if ("open" in step) {
      // A newer request before a decision: the older one is replaced by it.
      if (was) out.push({ itemId, ...asked(was), result: "replaced", decidedAt: r.at, decidedBy: null, decidedNote: "", decidedRev: null });
      open.set(itemId, { ...r, kind: step.open });
      continue;
    }
    open.delete(itemId);
    out.push({
      itemId, ...asked(was), result: step.close, decidedAt: r.at, decidedBy: r.actorId, decidedNote: r.note,
      decidedRev: step.close === "approved" ? r.baseRev ?? r.rev : null,
    });
  }
  return out.sort((a, b) => b.decidedAt.getTime() - a.decidedAt.getTime());
}

/** "2h", "3d": time between asking and the decision. */
export function tookTime(from: Date, to: Date): string {
  const m = Math.max(1, Math.round((to.getTime() - from.getTime()) / 60000));
  return m < 60 ? `${m}m` : m < 60 * 24 ? `${Math.round(m / 60)}h` : `${Math.round(m / 60 / 24)}d`;
}

/** A test print change request and what Admin decided (owner 2026-11-12: on After approval like mockups). */
export type TpChangeRecord = {
  kind: "approve" | "changes"; n: number | null; askedNote: string; askedAt: Date;
  result: ChangeResult; decidedAt: Date; decidedBy: string | null; decidedNote: string; decidedN: number | null;
};

type TpRow = { action: string; at: Date; note: string | null; actorId: string | null; kind?: string | null; data?: HistoryData | null };

/**
 * One order's test print change requests, paired with the decision, newest decision first. "Test print change
 * requested · Rev n[ · approve]" opens one; "Change accepted · test print" closes it (approved when the next row is
 * "Test print approved · Rev m", else reopened = a new test print); "Change declined" closes it as declined; a second
 * request while one is open replaces the first.
 */
export function tpResolvedChanges(rows: TpRow[]): TpChangeRecord[] {
  const list = [...rows].sort((a, b) => a.at.getTime() - b.at.getTime());
  const out: TpChangeRecord[] = [];
  let open: { kind: "approve" | "changes"; n: number | null; note: string; at: Date } | null = null;
  list.forEach((h, i) => {
    const k = kindOf(h);
    if (k === "tp_change_requested") {
      const d = dataOf(h);
      if (open) out.push({ ...rec(open), result: "replaced", decidedAt: h.at, decidedBy: null, decidedNote: "", decidedN: null });
      open = { kind: d.approve ? "approve" : "changes", n: d.rev ?? null, note: h.note ?? "", at: h.at };
      return;
    }
    if (!open) return;
    if (k === "tp_change_accepted") {
      // Approved when the next row approves a named Rev ("Test print approved · Rev m"), else a new test print.
      const next = list[i + 1];
      const n = next && kindOf(next) === "tp_approved" ? dataOf(next).rev ?? null : null;
      out.push({ ...rec(open), result: n !== null ? "approved" : "reopened", decidedAt: h.at, decidedBy: h.actorId, decidedNote: h.note ?? "", decidedN: n });
      open = null;
    } else if (k === "change_declined") {
      out.push({ ...rec(open), result: "declined", decidedAt: h.at, decidedBy: h.actorId, decidedNote: h.note ?? "", decidedN: null });
      open = null;
    }
  });
  return out.sort((a, b) => b.decidedAt.getTime() - a.decidedAt.getTime());
}
const rec = (o: { kind: "approve" | "changes"; n: number | null; note: string; at: Date }) => ({ kind: o.kind, n: o.n, askedNote: o.note, askedAt: o.at });
