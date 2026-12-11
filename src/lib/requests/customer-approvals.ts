import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import { searchWhere } from "@/lib/search-where";
import { REQUEST_PREFIXES } from "@/lib/domain/search";
import { articlePictures, articleVersion } from "@/lib/domain/articles";
import { withUrl } from "./queries";
import { itemTitle, WAITING_LIMIT } from "@/lib/domain/request";
import { resolvedChanges, tpResolvedChanges, type ChangeResult } from "@/lib/domain/change-history";
import { testPrintRounds, tpApproved, tpChangePending, tpPhotos } from "@/lib/domain/order-flow";
import { kindOf } from "@/lib/domain/history-kind";

const { request, requestItem, requestFile, requestHistory, customer, user } = schema;

export type WaitingArticle = { id: string; n: number; title: string; style: string | null; rev: string | null };
/** A request with articles waiting for the customer's answer, as a search result. */
export type WaitingRequest = { code: string; title: string; customerName: string; waiting: number };


/** Article-wise mockups with at least one article waiting for the customer. */
const waitingWhere = and(eq(request.type, "mockup"), eq(request.articleWise, true), sql`'client' = any(${request.stages})`);

/** How many articles wait for a customer's answer (the count on "With customers"). */
export async function waitingCount(): Promise<number> {
  const [r] = await db().select({ n: sql<number>`count(*)::int` }).from(requestItem)
    .innerJoin(request, eq(request.id, requestItem.requestId))
    .where(and(waitingWhere, eq(requestItem.stage, "client")));
  return r?.n ?? 0;
}

/**
 * Requests waiting for a customer's answer whose customer name, code or order name matches `q` (all when empty),
 * oldest first, at most WAITING_LIMIT. Only counts are read here; the articles load for the one request chosen.
 */
export async function searchWaiting(q: string): Promise<WaitingRequest[]> {
  const waiting = sql<number>`(select count(*)::int from ${requestItem} i where i.request_id = "request"."id" and i.stage = 'client')`;
  return db().select({ code: request.code, title: request.title, customerName: customer.clubName, waiting })
    .from(request).innerJoin(customer, eq(customer.id, request.customerId))
    .where(and(waitingWhere, searchWhere(q, { codes: [request.code], prefixes: REQUEST_PREFIXES, text: [customer.clubName, request.title] })))
    .orderBy(asc(request.updatedAt)).limit(WAITING_LIMIT);
}

/** The articles of one request that are waiting for the customer's answer. */
export async function waitingArticles(code: string): Promise<WaitingArticle[]> {
  const r = await db().query.request.findFirst({ where: and(eq(request.code, code), waitingWhere) });
  if (!r) return [];
  const [items, files, history] = await Promise.all([
    db().select().from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(requestItem.position),
    db().select().from(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "mockup_rev"))),
    db().select().from(requestHistory).where(eq(requestHistory.requestId, r.id)),
  ]);
  return items.flatMap((it, i) => it.stage !== "client" ? [] : [{
    id: it.id, n: i + 1, title: itemTitle(items, it.id), style: it.neckStyle, rev: articleVersion(files, history, it.id, r.rev),
  }]);
}

/** A customer's change request on an approved article, for "After approval changes" on With customers (owner 2026-11-05). */
export type ChangeAsk = {
  code: string; customerName: string; requestTitle: string; itemId: string; n: number; title: string;
  kind: "approve" | "changes"; rev: string | null; approved: string | null; note: string; ordered: boolean; at: Date | null;
  /** Main pictures of the approved Rev and the Rev asked about, for a side-by-side look. */
  approvedPic: string | null; askedPic: string | null;
};

/** Every open change request on approved articles, oldest first. */
export async function changeRequests(): Promise<ChangeAsk[]> {
  const asks = await db().select({ itemId: requestItem.id, requestId: requestItem.requestId }).from(requestItem)
    .where(sql`${requestItem.changeReqRev} is not null`);
  if (!asks.length) return [];
  const out: ChangeAsk[] = [];
  for (const requestId of [...new Set(asks.map((a) => a.requestId))]) {
    const [r] = await db().select({ code: request.code, title: request.title, customerName: customer.clubName })
      .from(request).innerJoin(customer, eq(customer.id, request.customerId)).where(eq(request.id, requestId));
    const [items, files, history] = await Promise.all([
      db().select().from(requestItem).where(eq(requestItem.requestId, requestId)).orderBy(requestItem.position),
      db().select().from(requestFile).where(and(eq(requestFile.requestId, requestId), eq(requestFile.scope, "mockup_rev"))),
      db().select().from(requestHistory).where(eq(requestHistory.requestId, requestId)),
    ]);
    const ordered = new Set((await db().select({ id: requestItem.sourceItemId }).from(requestItem)
      .where(sql`${requestItem.sourceItemId} in (select id from ${requestItem} x where x.request_id = ${requestId})`)).map((x) => x.id));
    const pic = async (itemId: string, rev: number | null) => {
      const f = articlePictures(files, itemId, rev)[0];
      return f ? (await withUrl(f)).url : null;
    };
    for (const [i, it] of items.entries()) {
      if (it.changeReqRev === null || !it.changeReqKind) continue;
      const [approvedPic, askedPic] = await Promise.all([pic(it.id, it.approvedRev), pic(it.id, it.changeReqRev)]);
      const asked = history.filter((h) => h.itemId === it.id && kindOf(h) === "change_requested").at(-1);
      out.push({ approvedPic, askedPic,
        code: r.code, customerName: r.customerName, requestTitle: r.title, itemId: it.id, n: i + 1, title: itemTitle(items, it.id),
        kind: it.changeReqKind, rev: articleVersion(files, history, it.id, it.changeReqRev), approved: articleVersion(files, history, it.id, it.approvedRev),
        note: it.changeReqNote, ordered: ordered.has(it.id), at: asked?.at ?? null,
      });
    }
  }
  return out.sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));
}

/** How many approved articles have a change request waiting (the count on "After approval"). */
export async function changeRequestCount(): Promise<number> {
  const [r] = await db().select({ n: sql<number>`count(*)::int` }).from(requestItem).where(sql`${requestItem.changeReqRev} is not null`);
  return r?.n ?? 0;
}

/** A resolved change request (or a reopen without one), for the "Resolved" tab of After approval (owner 2026-11-06). */
export type ChangeDone = {
  key: string; code: string; customerName: string; requestTitle: string; itemId: string; n: number; title: string;
  kind: "approve" | "changes" | null; result: ChangeResult;
  /** Versions: approved when asked, asked about, approved by the decision. */
  approved: string | null; rev: string | null; decidedRev: string | null;
  note: string; askedAt: Date | null; decidedAt: Date; decidedBy: string | null; reason: string;
  approvedPic: string | null; askedPic: string | null;
};

/** How many resolved rows a page shows (newest first, "Load more" for the rest). */
export const RESOLVED_PAGE = 200;

/**
 * Resolved change requests, newest decision first, `RESOLVED_PAGE` from `offset`, with the total. Built from history
 * (see resolvedChanges); pictures are signed only for the rows returned.
 */
export async function resolvedChangePage(offset = 0): Promise<{ rows: ChangeDone[]; total: number }> {
  const hist = await db().select({
    id: requestHistory.id, requestId: requestHistory.requestId, itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, at: requestHistory.at,
    actorId: requestHistory.actorId, note: requestHistory.note, rev: requestHistory.rev, baseRev: requestHistory.baseRev,
  }).from(requestHistory)
    .where(and(sql`${requestHistory.itemId} is not null`, inArray(requestHistory.kind, ["change_requested", "change_accepted", "change_declined", "reopened"])));
  const all = resolvedChanges(hist);
  const page = all.slice(offset, offset + RESOLVED_PAGE);
  if (!page.length) return { rows: [], total: all.length };
  const reqOf = new Map(hist.map((h) => [h.itemId!, h.requestId]));
  const reqIds = [...new Set(page.map((x) => reqOf.get(x.itemId)!))];
  const actorIds = [...new Set(page.map((x) => x.decidedBy).filter((x): x is string => !!x))];
  const [reqs, items, files, history, actors] = await Promise.all([
    db().select({ id: request.id, code: request.code, title: request.title, customerName: customer.clubName })
      .from(request).innerJoin(customer, eq(customer.id, request.customerId)).where(inArray(request.id, reqIds)),
    db().select().from(requestItem).where(inArray(requestItem.requestId, reqIds)).orderBy(requestItem.position),
    db().select().from(requestFile).where(and(inArray(requestFile.requestId, reqIds), eq(requestFile.scope, "mockup_rev"))),
    db().select().from(requestHistory).where(inArray(requestHistory.requestId, reqIds)),
    actorIds.length ? db().select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, actorIds)) : Promise.resolve([]),
  ]);
  const reqById = new Map(reqs.map((r) => [r.id, r]));
  const name = new Map(actors.map((a) => [a.id, a.name]));
  const pic = async (itemId: string, rev: number | null) => {
    const f = articlePictures(files, itemId, rev)[0];
    return f ? (await withUrl(f)).url : null;
  };
  const rows = await Promise.all(page.map(async (x, i): Promise<ChangeDone> => {
    const reqId = reqOf.get(x.itemId)!;
    const r = reqById.get(reqId)!;
    const mine = items.filter((it) => it.requestId === reqId);
    const ver = (rev: number | null) => rev === null ? null : articleVersion(files, history, x.itemId, rev);
    const [approvedPic, askedPic] = await Promise.all([pic(x.itemId, x.approvedRev), x.askedRev === null ? null : pic(x.itemId, x.askedRev)]);
    return {
      key: `${x.itemId}:${x.decidedAt.getTime()}:${offset + i}`, code: r.code, customerName: r.customerName, requestTitle: r.title,
      itemId: x.itemId, n: mine.findIndex((it) => it.id === x.itemId) + 1, title: itemTitle(mine, x.itemId),
      kind: x.kind, result: x.result, approved: ver(x.approvedRev), rev: ver(x.askedRev), decidedRev: ver(x.decidedRev),
      note: x.askedNote, askedAt: x.askedAt, decidedAt: x.decidedAt, decidedBy: x.decidedBy ? name.get(x.decidedBy) ?? null : null, reason: x.decidedNote,
      approvedPic, askedPic,
    };
  }));
  return { rows, total: all.length };
}

/** An open change request on an approved test print (owner 2026-11-12: on After approval like mockups). */
export type TpAsk = {
  code: string; customerName: string; requestTitle: string; article: string;
  kind: "approve" | "changes"; n: number | null; approvedN: number | null; note: string; at: Date | null;
  approvedPic: string | null; askedPic: string | null;
};
/** A decided test print change request, for the Resolved tab. */
export type TpDone = Omit<TpAsk, "at"> & {
  key: string; result: ChangeResult; askedAt: Date; decidedAt: Date; decidedBy: string | null; reason: string; decidedN: number | null;
};

/** Orders whose history has a test print change request (open or decided). */
async function tpAskOrders() {
  const ids = (await db().selectDistinct({ id: requestHistory.requestId }).from(requestHistory)
    .where(eq(requestHistory.kind, "tp_change_requested"))).map((x) => x.id);
  if (!ids.length) return [];
  const [reqs, items, files, history] = await Promise.all([
    db().select({ id: request.id, code: request.code, title: request.title, customerName: customer.clubName })
      .from(request).innerJoin(customer, eq(customer.id, request.customerId)).where(inArray(request.id, ids)),
    db().select().from(requestItem).where(inArray(requestItem.requestId, ids)).orderBy(requestItem.position),
    db().select().from(requestFile).where(and(inArray(requestFile.requestId, ids), eq(requestFile.scope, "tp_photo"))),
    db().select().from(requestHistory).where(inArray(requestHistory.requestId, ids)).orderBy(asc(requestHistory.at)),
  ]);
  return reqs.map((r) => {
    const it = items.find((x) => x.requestId === r.id);
    const mine = files.filter((f) => f.requestId === r.id);
    const pic = async (n: number | null) => { const f = n ? tpPhotos(mine, n)[0] : null; return f ? (await withUrl(f)).url : null; };
    return { r, article: it ? [it.categoryName, it.itemName].filter(Boolean).join(" ") : "", history: history.filter((h) => h.requestId === r.id), pic };
  });
}

/** Open test print change requests, oldest first. */
export async function tpChangeRequests(): Promise<TpAsk[]> {
  const out: TpAsk[] = [];
  for (const o of await tpAskOrders()) {
    const asked = tpChangePending(o.history);
    if (!asked) continue;
    const approvedN = tpApproved(testPrintRounds(o.history))?.n ?? null;
    const [approvedPic, askedPic] = await Promise.all([o.pic(approvedN), asked.n !== approvedN ? o.pic(asked.n) : Promise.resolve(null)]);
    out.push({ code: o.r.code, customerName: o.r.customerName, requestTitle: o.r.title, article: o.article, kind: asked.kind, n: asked.n, approvedN,
      note: asked.note, at: new Date(asked.at), approvedPic, askedPic });
  }
  return out.sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));
}

/** Decided test print change requests, newest decision first. */
export async function tpResolvedChangeList(): Promise<TpDone[]> {
  const orders = await tpAskOrders();
  const recs = orders.flatMap((o) => tpResolvedChanges(o.history).map((x) => ({ o, x })));
  const actorIds = [...new Set(recs.map((y) => y.x.decidedBy).filter((x): x is string => !!x))];
  const actors = actorIds.length ? await db().select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, actorIds)) : [];
  const name = new Map(actors.map((a) => [a.id, a.name]));
  const rows = await Promise.all(recs.map(async ({ o, x }, i): Promise<TpDone> => {
    const approvedN = tpApproved(testPrintRounds(o.history.filter((h) => h.at < x.askedAt)))?.n ?? null;
    const [approvedPic, askedPic] = await Promise.all([o.pic(approvedN), x.n !== approvedN ? o.pic(x.n) : Promise.resolve(null)]);
    return { key: `${o.r.code}:${x.decidedAt.getTime()}:${i}`, code: o.r.code, customerName: o.r.customerName, requestTitle: o.r.title, article: o.article,
      kind: x.kind, n: x.n, approvedN, note: x.askedNote, askedAt: x.askedAt, decidedAt: x.decidedAt, decidedBy: x.decidedBy ? name.get(x.decidedBy) ?? null : null,
      reason: x.decidedNote, result: x.result, decidedN: x.decidedN, approvedPic, askedPic };
  }));
  return rows.sort((a, b) => b.decidedAt.getTime() - a.decidedAt.getTime());
}

/** How many test print change requests wait for Admin (added to the After approval count). */
export async function tpChangeRequestCount(): Promise<number> {
  return (await tpAskOrders()).filter((o) => tpChangePending(o.history)).length;
}
