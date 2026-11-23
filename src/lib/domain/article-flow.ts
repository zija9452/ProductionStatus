/**
 * Article-wise flow (spec 013, owner 2026-10-28): every article of a mockup request moves on its own. After the
 * designer submits it, the Incharge, Admin and the customer each answer it: ✓ sends it on, ↩ changes (with a note)
 * sends it back one step. A request is then with several people at once; its holder is its earliest article.
 */
import type { Holder } from "./request";

export type Stage = "designer" | "incharge" | "admin" | "client" | "approved";
export type Reviewer = "incharge" | "admin" | "customer";

/** Earliest first: the request's holder is its earliest open article. */
const ORDER: Stage[] = ["designer", "incharge", "admin", "client", "approved"];

/** Who holds an article at each stage (history labels; "Customer" rings the customer's bell). */
export const STAGE_LABEL: Record<Stage, string> = {
  designer: "Mockup Designer", incharge: "Mockup Incharge", admin: "Admin", client: "Customer", approved: "Done",
};

/** Where each reviewer's ✓ and ↩ send an article, from the stage they review. */
const REVIEW: Record<Reviewer, { at: Stage; ok: Stage; back: Stage }> = {
  incharge: { at: "incharge", ok: "admin", back: "designer" },
  admin: { at: "admin", ok: "client", back: "incharge" },
  customer: { at: "client", ok: "approved", back: "admin" },
};

export const FLOW_MSG = {
  note: "Write what to change.",
  notYours: "This article is not waiting for you. Refresh to see where it is.",
  notToAssign: "is not waiting for a designer. Refresh to see where it is.",
} as const;

/**
 * Whether the Incharge may give an article to a designer (owner 2026-10-28: articles of one request can go to
 * different designers): a new article still with the Incharge (no pictures yet), or one with a designer (change of
 * designer). Articles under review or further on are not reassigned. Owner 2026-11-03: Admin may also give a new
 * article (still with Admin, no pictures) to anyone: the Incharge as before, or a designer directly.
 */
export const canAssign = (a: { stage: Stage | null; hasPictures: boolean }, by: "incharge" | "admin" = "incharge") =>
  a.stage === "designer" || (a.stage === by && !a.hasPictures);

/**
 * Changes asked on an article that are still going down to the designer (owner 2026-10-28): the pictures are the old
 * ones, so Admin / the Incharge can only pass the changes on (↩), never approve or send them again.
 */
export const passingBack = (a: { stage: Stage | null; stageNoteBy?: string | null }) =>
  !!a.stageNoteBy && (a.stage === "incharge" || a.stage === "admin");

/** The stage an article's reviewer works on, e.g. the Incharge reviews articles at "incharge". */
export const reviewStage = (who: Reviewer): Stage => REVIEW[who].at;

/** One answer on one article: where it goes, or why not. */
export function planStage(stage: Stage | null, who: Reviewer, decision: "ok" | "changes", note: string): { to: Stage } | { error: string } {
  const r = REVIEW[who];
  if (stage !== r.at) return { error: FLOW_MSG.notYours };
  // Only the customer must say what to change; the Incharge and Admin may have explained by phone and write in the
  // chat if they want (owner 2026-10-28).
  if (decision === "changes" && who === "customer" && !note.trim()) return { error: FLOW_MSG.note };
  return { to: decision === "ok" ? r.ok : r.back };
}

/**
 * The request's holder and the stages it is at, from its articles: the earliest open article holds it (so the
 * designer's Submit works whenever any article is with them); "done" when every article is approved.
 */
export function requestStages(stages: (Stage | null)[]): { at: Holder; stages: Stage[] } {
  const open = [...new Set(stages.filter((s): s is Stage => !!s && s !== "approved"))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  if (!open.length) return { at: "done", stages: [] };
  return { at: open[0] as Exclude<Stage, "approved">, stages: open };
}

/** A request-level hand-over (forward, assign) moves the open articles that were with the giver to the receiver. */
export const STAGE_OF: Partial<Record<Holder, Stage>> = { designer: "designer", incharge: "incharge", admin: "admin", client: "client" };

/**
 * Chip for an article in chats and panels: where it is now, from the viewer's side. Each has its own colour (owner
 * 2026-11-03): with designer amber, Incharge review blue, not assigned yet red. `designerId` null with the Incharge =
 * not given to a designer yet.
 */
export function stageChip(stage: Stage | null, designerId?: string | null, designerName?: string | null, reviewDept?: string | null): { label: string; tone: "ok" | "bad" | "prog" | "new" | "info" } | null {
  switch (stage) {
    // Role and name when known (owner 2026-11-03), e.g. "✏ Designer · Muskan".
    case "designer": return { label: designerName ? `✏ Designer · ${designerName}` : "✏ With designer", tone: "new" };
    case "incharge": return designerId === null ? { label: "Not assigned yet", tone: "bad" } : { label: reviewDept === "filing" ? "🔒 Filing Incharge review" : "🔒 Incharge review", tone: "info" };
    case "admin": return { label: "Admin review", tone: "prog" };
    case "client": return { label: "📤 With customer", tone: "prog" };
    case "approved": return { label: "✓ Approved", tone: "ok" };
    default: return null;
  }
}

/** One holder of an article-wise request and the articles (1-based numbers) they have now. */
export type HolderGroup = { holder: Holder; label: string; articles: number[]; note: string };

/**
 * Who has which articles of an article-wise request (owner 2026-10-28: "Now with" shows every holder): each designer
 * with their articles, the Incharge (not assigned yet / review), Admin, the customer, then the approved ones.
 */
export function articleHolders(items: { stage: Stage | null; designerId?: string | null }[], names: Record<string, string>): HolderGroup[] {
  const groups = new Map<string, HolderGroup & { order: number }>();
  items.forEach((it, i) => {
    const st = it.stage;
    if (!st) return;
    const g = st === "designer"
      ? { key: `d:${it.designerId ?? ""}`, holder: "designer" as Holder, label: `✏ ${names[it.designerId ?? ""] ?? "Designer"}`, note: "" }
      : st === "incharge"
        ? it.designerId
          ? { key: "inc:review", holder: "incharge" as Holder, label: "Mockup Incharge", note: "review" }
          : { key: "inc:new", holder: "incharge" as Holder, label: "Mockup Incharge", note: "not assigned" }
        : st === "admin" ? { key: "admin", holder: "admin" as Holder, label: "Admin", note: "review" }
          : st === "client" ? { key: "client", holder: "client" as Holder, label: "Customer", note: "" }
            : { key: "done", holder: "done" as Holder, label: "✓ Approved", note: "" };
    const was = groups.get(g.key);
    if (was) was.articles.push(i + 1);
    else groups.set(g.key, { holder: g.holder, label: g.label, note: g.note, articles: [i + 1], order: ORDER.indexOf(st) });
  });
  return [...groups.values()].sort((a, b) => a.order - b.order).map((g) => ({ holder: g.holder, label: g.label, articles: g.articles, note: g.note }));
}

/**
 * Where an article is, as the customer sees it (owner 2026-11-03: each article has its own status): waiting for their
 * answer, approved, or still in design (anything with J&S).
 */
export function customerArticleChip(stage: Stage | null): { label: string; tone: "ok" | "prog" | "new" } {
  if (stage === "client") return { label: "Waiting for your answer", tone: "new" };
  if (stage === "approved") return { label: "✓ Approved", tone: "ok" };
  return { label: "✏ In design", tone: "prog" };
}
