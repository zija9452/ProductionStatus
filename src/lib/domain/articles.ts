/**
 * Article-wise mockups (spec 013). Pure rules for an article's pictures: which a designer may send, which pictures an
 * article shows, and what forwarding an article's pictures does. Where each article is (its stage) and who answers it
 * next are in article-flow.ts (owner 2026-10-28: every article moves on its own).
 */
import { passingBack, type Stage } from "./article-flow";
import { itemTitle } from "./request";
import { kindOf, type HistoryData } from "./history-kind";

/** What the rules need of an article (a mockup request_item). */
export type ArticleRow = {
  id: string; categoryId: string | null; categoryName: string; itemName: string; stage: Stage | null;
 stageNoteBy?: string | null };

export const ART_MSG = {
  needPicture: (article: string) => `${article}: add at least one picture.`,
  notWithYou: (article: string) => `${article} is not with you; it needs no new picture.`,
  noArticle: "Every picture must belong to an article.",
  nothing: "Add a new picture for at least one of your articles.",
} as const;

/**
 * A designer's revision: new pictures for one or more of the articles with the designer (owner 2026-10-28: an article
 * ready goes without waiting for the others), none for anyone else's, and every picture names an article. "" when fine.
 */
export function validateRevisionFiles(items: (ArticleRow & { designerId?: string | null })[], files: { itemId?: string | null }[], designerId?: string): string {
  const byId = new Map(items.map((a) => [a.id, a]));
  // With designers per article (owner 2026-10-28) only the designer's own articles count.
  const isMine = (a: ArticleRow & { designerId?: string | null }) => a.stage === "designer" && (!designerId || a.designerId === designerId);
  if (files.some((f) => !f.itemId || !byId.has(f.itemId))) return ART_MSG.noArticle;
  const other = files.map((f) => byId.get(f.itemId!)!).find((a) => !isMine(a));
  if (other) return ART_MSG.notWithYou(itemTitle(items, other.id));
  return files.length && items.some(isMine) ? "" : ART_MSG.nothing;
}

type RevFile = { itemId?: string | null; rev: number | null; scope: string; isMain?: boolean };

/**
 * An article's pictures as of revision `upto`: those of the last revision (≤ upto) that changed it, the designer's
 * main picture first (owner 2026-11-03).
 */
export function articlePictures<F extends RevFile>(files: F[], itemId: string, upto: number | null): F[] {
  if (upto === null) return [];
  const mine = files.filter((f) => f.scope === "mockup_rev" && f.itemId === itemId && f.rev !== null && f.rev <= upto);
  const last = Math.max(0, ...mine.map((f) => f.rev!));
  const pics = mine.filter((f) => f.rev === last);
  return [...pics.filter((f) => f.isMain), ...pics.filter((f) => !f.isMain)];
}

/** The article's own revision number as of `upto`: how many revisions changed its pictures (0 = none yet). */
export function articleRev(files: RevFile[], itemId: string, upto: number | null): number {
  if (upto === null) return 0;
  return new Set(files.filter((f) => f.scope === "mockup_rev" && f.itemId === itemId && f.rev !== null && f.rev <= upto).map((f) => f.rev)).size;
}

/**
 * Version numbers of an article's pictures (owner 2026-10-28): the whole number counts the customer's redos (1 → 2 →
 * 3), the point counts the Incharge's and Admin's redos and keeps counting across them (1, 1.1, 1.2, then the
 * customer's redo is 2.2), so "3.4" says 3 customer rounds and 4 team redos. Customers only see the whole number.
 * `picRevs` are the request revisions that brought new pictures; `customerAsked` the picture revisions the customer
 * asked changes on.
 */
export function articleVersions(picRevs: number[], customerAsked: number[]): Map<number, string> {
  const revs = [...new Set(picRevs)].sort((x, y) => x - y);
  const out = new Map<number, string>();
  let major = 1;
  let minor = 0;
  revs.forEach((rev, i) => {
    if (i > 0) {
      if (customerAsked.some((c) => c >= revs[i - 1] && c < rev)) major++; else minor++;
    }
    out.set(rev, minor ? `${major}.${minor}` : `${major}`);
  });
  return out;
}

/** The version the next pictures of an article will get (after its last ones). */
export function nextArticleVersion(picRevs: number[], customerAsked: number[]): string {
  if (!picRevs.length) return "1";
  const last = Math.max(...picRevs);
  return articleVersions([...picRevs, last + 1], customerAsked).get(last + 1)!;
}

/** What a customer sees of a version: the whole number only (the team's redos stay inside). */
export const customerVersion = (v: string | null) => (v ? v.split(".")[0] : v);

type VersionHistory = { itemId?: string | null; action: string; rev: number; kind?: string | null; data?: HistoryData | null };

const versionInputs = (files: RevFile[], history: VersionHistory[], itemId: string, upto: number | null) => ({
  picRevs: files.filter((f) => f.scope === "mockup_rev" && f.itemId === itemId && f.rev !== null && (upto === null || f.rev <= upto)).map((f) => f.rev!),
  customerAsked: history.filter((h) => h.itemId === itemId && kindOf(h) === "customer_changes").map((h) => h.rev),
});

/**
 * An article's mockup version as of revision `upto` ("1", "2"), or null before its first pictures. Mockups count only
 * the customer's rounds (owner 2026-11-12, like test prints): an internal back (Incharge / Admin before the customer)
 * replaces that round's pictures, so staff and customer see the same whole number. Mockup Revs start at 0 (owner
 * 2026-11-12: Rev 0, Rev 1, Rev 2…).
 */
export function articleVersion(files: RevFile[], history: VersionHistory[], itemId: string, upto: number | null): string | null {
  const { picRevs, customerAsked } = versionInputs(files, history, itemId, upto);
  return picRevs.length ? fromZero(articleVersions(picRevs, customerAsked).get(Math.max(...picRevs))!) : null;
}

/** A customer round counted from 1 ("1", "2.3") as the mockup Rev shown, from 0 ("0", "1"). */
const fromZero = (v: string) => String(Number(v.split(".")[0]) - 1);

/** The version an article's next pictures will get. */
export function nextVersionOf(files: RevFile[], history: VersionHistory[], itemId: string): string {
  const { picRevs, customerAsked } = versionInputs(files, history, itemId, null);
  return fromZero(nextArticleVersion(picRevs, customerAsked));
}

/** The version the pictures after revision `upto` got / will get (e.g. changes on Rev 1 passed down → "2"). */
export function nextVersionAfter(files: RevFile[], history: VersionHistory[], itemId: string, upto: number): string {
  const { picRevs, customerAsked } = versionInputs(files, history, itemId, upto);
  return fromZero(nextArticleVersion(picRevs, customerAsked));
}

/** Provider of a picture an internal back replaced (owner 2026-11-12): the row stays for the chats, the file is gone. */
export const REPLACED = "replaced";
export const isReplaced = (f: { provider?: string }) => f.provider === REPLACED;

/**
 * The picture rows a designer's new pictures replace (owner 2026-11-12): the article's pictures of revisions after the
 * last one the customer was sent (or all, before the first send), i.e. what only J&S saw and sent back. Never a Rev
 * the customer got, so never one approved or ordered from.
 */
export function replacedByNew<F extends RevFile & { id: string; provider?: string }>(files: F[], history: VersionHistory[], itemId: string): F[] {
  const sent = lastSentRev(history, itemId) ?? 0;
  return files.filter((f) => f.scope === "mockup_rev" && f.itemId === itemId && f.rev !== null && f.rev > sent && !isReplaced(f));
}

/**
 * Internal backs per article and designer (owner 2026-11-12): "A1 · 3 · Hira". A back counts for the designer whose
 * pictures went back (also after the article went to someone else); none when no article was sent back.
 */
export function sentBackByDesigner(items: { id: string; designerId?: string | null }[], files: (RevFile & { uploadedBy?: string | null })[],
  history: VersionHistory[]): { n: number; designerId: string | null; backs: number }[] {
  const sent = (id: string) => sentRevs(history, id);
  const rows: { n: number; designerId: string | null; backs: number }[] = [];
  items.forEach((it, i) => {
    const counts = new Map<string | null, number>();
    for (const h of history.filter((x) => x.itemId === it.id && kindOf(x) === "sent_back")) {
      const pic = articlePictures(files, it.id, h.rev)[0];
      if (pic && sent(it.id).includes(pic.rev!)) continue;
      const who = pic?.uploadedBy ?? it.designerId ?? null;
      counts.set(who, (counts.get(who) ?? 0) + 1);
    }
    if (!counts.size && it.designerId) counts.set(it.designerId, 0);
    for (const [designerId, backs] of counts) rows.push({ n: i + 1, designerId, backs });
  });
  return rows.some((x) => x.backs) ? rows : [];
}

type FwdFile = { scope: string; itemId?: string | null };

/** The articles whose revision pictures are being forwarded. */
const forwardedArticles = <I extends { id: string }>(items: I[], files: FwdFile[]) =>
  items.filter((a) => files.some((f) => f.scope === "mockup_rev" && f.itemId === a.id));

/**
 * Forwarding an article's pictures to the next person moves that article on, like its ✓ (owner 2026-10-28): the
 * Incharge to Admin, Admin to the customer. The articles that move (only those waiting for the forwarder).
 */
export function forwardMoves<I extends ArticleRow>(viewer: string, to: string, r: { type: string; items: I[] }, files: FwdFile[]): I[] {
  if (r.type !== "mockup") return [];
  const wait: Stage | null = viewer === "incharge" && to === "admin_incharge" ? "incharge" : viewer === "admin" && to === "customer" ? "admin" : null;
  // Changes on their way down are passed on, not forwarded on (passingBack).
  return wait ? forwardedArticles(r.items, files).filter((a) => a.stage === wait && !passingBack(a)) : [];
}

/**
 * Pictures can't skip a review (owner 2026-10-27): Admin can't send an article to the customer before the Incharge
 * passed it on. The reason, or null when it's fine.
 */
export function forwardLock<I extends ArticleRow>(viewer: string, to: string, r: { type: string; items: I[] }, files: FwdFile[]): string | null {
  if (r.type !== "mockup" || to !== "customer") return null;
  const fwd = forwardedArticles(r.items, files);
  const early = fwd.find((a) => a.stage === "designer" || a.stage === "incharge");
  if (early) return `${itemTitle(r.items, early.id)}: the Incharge hasn't approved it yet.`;
  const asked = fwd.find((a) => passingBack(a));
  return asked ? `${itemTitle(r.items, asked.id)}: changes were asked on it; it goes to the designer first.` : null;
}

/** The revisions (picture revs) of an article that were sent to the customer, oldest first. */
export const sentRevs = (history: { itemId?: string | null; action: string; rev: number; kind?: string | null }[], itemId: string): number[] =>
  [...new Set(history.filter((h) => h.itemId === itemId && kindOf(h) === "sent_to_customer").map((h) => h.rev))].sort((a, b) => a - b);

export const REV_MSG = {
  done: "This article is already approved.",
  notSent: "This revision was not sent to you.",
  note: "Write what to change.",
} as const;

/**
 * The customer's answer on a revision they were sent (owner 2026-11-04/05), from its card or "Earlier revisions":
 * - ✓ any sent Rev, any time (also while newer pictures are being made): the article is approved with that Rev.
 * - Changes when it waits for them: the article goes to Admin as usual. While it is being designed (not sent to them
 *   yet), more changes join the round in progress and count in the same Rev (the next pictures get no new number).
 * `logRev` is the revision the customer last saw (the version count follows it); `baseRev` is set only for an older Rev.
 */
export function planCustomerOnRev(a: { stage: Stage | null }, decision: "ok" | "changes", rev: number, sent: number[], note: string):
  { error: string } | { approve: true; baseRev: number } | { approve: false; to: Stage; add: boolean; logRev: number; baseRev: number | null } {
  if (!a.stage || a.stage === "approved") return { error: REV_MSG.done };
  if (!sent.includes(rev)) return { error: REV_MSG.notSent };
  if (decision === "ok") return { approve: true, baseRev: rev };
  if (!note.trim()) return { error: REV_MSG.note };
  const last = Math.max(...sent);
  const add = a.stage !== "client";
  return { approve: false, to: add ? a.stage : "admin", add, logRev: last, baseRev: rev === last ? null : rev };
}

export const CHANGE_MSG = {
  notApproved: "This article is not approved yet. Answer it on its card.",
  sameRev: "This Rev is already the approved one.",
  none: "There is no change request on this article.",
  reason: "Write the reason for the customer.",
  reopen: "Reopen this MR to work on the changes.",
} as const;

/**
 * A change request on an approved article (owner 2026-11-05, "Change Request"): the customer asks to approve another
 * Rev they were sent, or for changes on one. Nothing changes until Admin decides; a new request replaces an open one.
 */
export function planChangeRequest(a: { stage: Stage | null; approvedRev: number | null }, kind: "approve" | "changes", rev: number, sent: number[], note: string):
  { error: string } | { ok: true } {
  if (a.stage !== "approved") return { error: CHANGE_MSG.notApproved };
  if (!sent.includes(rev)) return { error: REV_MSG.notSent };
  if (kind === "approve" && rev === a.approvedRev) return { error: CHANGE_MSG.sameRev };
  if (kind === "changes" && !note.trim()) return { error: REV_MSG.note };
  return { ok: true };
}

/**
 * Admin's decision on a change request: accept → the other Rev is approved, or the article goes back to the Incharge
 * with the changes (its old approval stays as the order's pictures until a new one); decline → nothing changes and the
 * customer gets the reason.
 */
export function planChangeDecision(a: { stage: Stage | null; changeReqRev: number | null; changeReqKind: "approve" | "changes" | null }, accept: boolean, note: string):
  { error: string } | { set: "approve" | "reopen" | "decline" } {
  if (a.stage !== "approved" || a.changeReqRev === null || !a.changeReqKind) return { error: CHANGE_MSG.none };
  if (!accept) return note.trim() ? { set: "decline" } : { error: CHANGE_MSG.reason };
  // Changes are never sent straight on (owner 2026-11-05): Admin reopens the MR instead.
  return a.changeReqKind === "approve" ? { set: "approve" } : { error: CHANGE_MSG.reopen };
}

/** The last revision (picture rev) of an article sent to the customer, or null (owner 2026-11-05: what they answer). */
export const lastSentRev = (history: { itemId?: string | null; action: string; rev: number; kind?: string | null }[], itemId: string): number | null => {
  const s = sentRevs(history, itemId);
  return s.length ? s[s.length - 1] : null;
};

/**
 * The articles a "Submitted Rev N" brought pictures for, with their own versions (owner 2026-11-10: the bell said the
 * request's "Rev 5" on an article at 3.2): "A1 · Rev 3.2", "A1 · Rev 3.2, A2 · Rev 1", or "3 articles". `items` in MR order.
 */
export function submittedArticles(items: { id: string }[], files: RevFile[], history: VersionHistory[], rev: number): string | null {
  const got = items.flatMap((it, i) => (files.some((f) => f.scope === "mockup_rev" && f.itemId === it.id && f.rev === rev)
    ? [`A${i + 1} · Rev ${articleVersion(files, history, it.id, rev)}`] : []));
  return !got.length ? null : got.length > 2 ? `${got.length} articles` : got.join(", ");
}
