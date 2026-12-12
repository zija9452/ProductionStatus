import { and, desc, eq, gt, inArray, isNull, like, ne, or, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import {
  ADMIN_LABEL, CHECKER_LABEL, checkerNotifChat, checkerNotifText, CUSTOMER_LABELS, customerNotifText, designerPrefix, inchargeLabel, NOTIF_DAYS, NOTIF_LIMIT, notifText,
  adminNotifChat, teamNotifText, teamTarget, type Dept, type NotifTone,
} from "@/lib/domain/notifications";
import { submittedArticles } from "@/lib/domain/articles";

const { request, requestHistory, requestItem, requestFile, notificationRead, customer } = schema;

export type Notif = {
  id: string; code: string; title: string; customerName: string; at: Date; text: string; tone: NotifTone; note: string; read: boolean;
  href: string;
};

/**
 * Admin: history rows to Admin. Customer: rows to that customer + dispatch of their orders (spec 009).
 * Team: rows to their department's Incharge (`incharge`) and/or to them as the designer of the job (`designer`).
 */
export type Audience =
  | { kind: "admin"; userId: string }
  | { kind: "customer"; userId: string; customerId: string }
  | { kind: "team"; userId: string; dept: Dept; incharge: boolean; designer: boolean }
  // The Filing Checker (owner 2026-11-07): rows to "Filing Checker".
  | { kind: "checker"; userId: string }
  // Camera (owner 2026-11-11): rows to "Camera", a printed test print to photograph.
  | { kind: "camera"; userId: string };

const notMine = (userId: string) => or(isNull(requestHistory.actorId), ne(requestHistory.actorId, userId));

const recent = gt(requestHistory.at, sql`now() - make_interval(days => ${NOTIF_DAYS})`);

/**
 * One bell per order (014, owner 2026-11-06): of an order's parts only the first one submitted to Admin rings;
 * the others' "Submitted" rows stay in their history.
 */
const laterPartSubmitted = sql`(${requestHistory.kind} = 'submitted' and ${request.groupCode} is not null and exists (
  select 1 from request r2 join request_history h2 on h2.request_id = r2.id
  where r2.group_code = ${request.groupCode} and r2.part_no < ${request.partNo} and h2.kind = 'submitted' and h2.to_label = ${ADMIN_LABEL}))`;

function whereFor(a: Audience) {
  if (a.kind === "admin") return and(eq(requestHistory.toLabel, ADMIN_LABEL), recent, notMine(a.userId), sql`not ${laterPartSubmitted}`);
  if (a.kind === "customer") return and(inArray(requestHistory.toLabel, CUSTOMER_LABELS), recent, eq(request.customerId, a.customerId));
  if (a.kind === "camera") return and(recent, notMine(a.userId), eq(requestHistory.toLabel, "Camera"));
  if (a.kind === "checker") {
    return and(recent, notMine(a.userId), or(eq(requestHistory.toLabel, CHECKER_LABEL),
      and(like(requestHistory.toLabel, `${CHECKER_LABEL} · %`), eq(requestHistory.peerId, a.userId))));
  }
  return and(recent, notMine(a.userId), or(
    // Rows to their Incharge label (owner 2026-11-03: a mockup article can also go to the Filing Incharge for review).
    a.incharge ? eq(requestHistory.toLabel, inchargeLabel(a.dept)) : undefined,
    // Each designer's own rows (owner 2026-10-28: articles of one request can be with different designers), from any
    // department (owner 2026-11-03: a filing designer can get mockup articles).
    a.designer ? and(or(like(requestHistory.toLabel, `${designerPrefix("mockup")}%`), like(requestHistory.toLabel, `${designerPrefix("filing")}%`)),
      sql`coalesce(${requestHistory.peerId}, ${request.designerId}) = ${a.userId}`) : undefined,
    // Sent to them to check (owner 2026-11-07: the Checker is off).
    a.designer ? and(like(requestHistory.toLabel, `${CHECKER_LABEL} · %`), eq(requestHistory.peerId, a.userId)) : undefined,
  ));
}

const readJoin = (userId: string) => and(eq(notificationRead.historyId, requestHistory.id), eq(notificationRead.userId, userId));

export async function listNotifications(a: Audience): Promise<{ items: Notif[]; unread: number }> {
  const [rows, [{ unread }]] = await Promise.all([
    db().select({
      id: requestHistory.id, requestId: requestHistory.requestId, at: requestHistory.at, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, fromLabel: requestHistory.fromLabel, toLabel: requestHistory.toLabel,
      note: requestHistory.note, designerId: request.designerId, articleWise: request.articleWise,
      code: request.code, type: request.type, holder: request.at, groupCode: request.groupCode, sample: request.sample,
      // The order's parts and how many wait on hold (014), for "New order request · 3 parts (1 on hold)".
      parts: sql<number>`(select count(*)::int from request r2 where r2.group_code = "request"."group_code")`,
      held: sql<number>`(select count(*)::int from request r2 where r2.group_code = "request"."group_code" and r2.at = 'hold')`, openMessage: request.openMessage, inchargeMessage: request.inchargeMessage, adminWaiting: request.adminWaiting, peerId: requestHistory.peerId, title: request.title, customerName: customer.clubName, readAt: notificationRead.readAt,
    }).from(requestHistory)
      .innerJoin(request, eq(request.id, requestHistory.requestId))
      .innerJoin(customer, eq(customer.id, request.customerId))
      .leftJoin(notificationRead, readJoin(a.userId))
      .where(whereFor(a)).orderBy(desc(requestHistory.at)).limit(NOTIF_LIMIT),
    db().select({ unread: sql<number>`count(*)::int` }).from(requestHistory)
      .innerJoin(request, eq(request.id, requestHistory.requestId))
      .leftJoin(notificationRead, readJoin(a.userId))
      .where(and(whereFor(a), isNull(notificationRead.historyId))),
  ]);
  // Article-wise "Submitted Rev N" rows: each article's own version instead of the request's N.
  const subs = rows.filter((r) => r.articleWise && r.kind === "rev_submitted" && r.data.rev !== undefined);
  const ids = [...new Set(subs.map((r) => r.requestId))];
  const [items, files, asked] = ids.length ? await Promise.all([
    db().select({ id: requestItem.id, requestId: requestItem.requestId }).from(requestItem)
      .where(inArray(requestItem.requestId, ids)).orderBy(requestItem.position),
    db().select({ requestId: requestFile.requestId, itemId: requestFile.itemId, rev: requestFile.rev, scope: requestFile.scope }).from(requestFile)
      .where(and(inArray(requestFile.requestId, ids), eq(requestFile.scope, "mockup_rev"))),
    db().select({ requestId: requestHistory.requestId, itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev }).from(requestHistory)
      .where(and(inArray(requestHistory.requestId, ids), eq(requestHistory.kind, "customer_changes"))),
  ]) : [[], [], []];
  const mine = <T extends { requestId: string }>(list: T[], id: string) => list.filter((x) => x.requestId === id);
  const arts = new Map(subs.map((r) => [r.id,
    submittedArticles(mine(items, r.requestId), mine(files, r.requestId), mine(asked, r.requestId), r.data.rev!)]));
  /** "Rev 5 ready …" / "New pictures ready …" → "A1 · Rev 3.2 ready …" (kept when the articles are not known). */
  const withArts = (id: string, text: string) => (arts.get(id) ? text.replace(/^(Rev \d+|New pictures) ready/, `${arts.get(id)} ready`) : text);
  return {
    unread,
    items: rows.map((r) => {
      const common = { id: r.id, code: r.code, title: r.title, customerName: r.customerName, at: r.at, read: r.readAt !== null };
      if (a.kind === "admin") {
        // In the Inbox (Admin's turn or an open customer message) → Inbox; otherwise open it from Mockups / Orders.
        const page = r.holder === "admin" || r.openMessage || r.inchargeMessage || r.adminWaiting.length ? "inbox" : r.sample ? "samples" : r.type === "mockup" ? "mockups" : "orders";
        // From an Incharge (message, ready for review…) → the Incharge chat tab; customer events → the customer tab.
        // From a designer → that designer's Admin chat tab.
        const base = adminNotifChat(r.fromLabel);
        const chat = base === "admin_designer" && r.peerId ? `admin_designer:${r.peerId}` : base;
        // A change request on an approved article opens "After approval" (owner 2026-11-05).
        if (r.kind === "change_requested") return { ...common, ...notifText(r, r.type), note: r.note, href: `/app/after-approval?q=${encodeURIComponent(r.code)}` };
        // A new order of several parts (014): one bell naming the order and its parts.
        if (r.kind === "submitted" && r.groupCode && r.parts > 1) {
          const t = notifText(r, r.type);
          return { ...common, code: r.groupCode, ...t, text: `${t.text} · ${r.parts} articles${r.held ? ` (${r.held} on hold)` : ""}`, note: r.note, href: `/app/${page}?open=${encodeURIComponent(r.code)}&chat=${chat}` };
        }
        const t = notifText(r, r.type);
        // Article-wise: no request-wide revision number (each article has its own, e.g. 3.2).
        if (r.articleWise) t.text = withArts(r.id, t.text.replace(/^Rev \d+ ready/, "New pictures ready"));
        return { ...common, ...t, note: r.note, href: `/app/${page}?open=${encodeURIComponent(r.code)}&chat=${chat}` };
      }
      if (a.kind === "camera") {
        return { ...common, text: "Test print ready for photos", tone: "review" as const, note: r.note, href: `/app/${r.holder === "camera" ? "queue" : "sent"}?open=${encodeURIComponent(r.code)}` };
      }
      if (a.kind === "checker") {
        const t = checkerNotifText(r);
        return { ...common, ...t, note: r.note, href: `/app/${r.holder === "checker" ? "queue" : "all"}?open=${encodeURIComponent(r.code)}&chat=${checkerNotifChat(r.fromLabel)}` };
      }
      if (a.kind === "team" && r.toLabel.startsWith(`${CHECKER_LABEL} · `)) {
        return { ...common, ...checkerNotifText(r), note: r.note, href: `/app/${r.holder === "checker" ? "to-check" : "submitted"}?open=${encodeURIComponent(r.code)}&chat=${checkerNotifChat(r.fromLabel)}` };
      }
      if (a.kind === "team") {
        // Incharge rows open their Inbox (or All work); designer rows open My tasks (or Submitted by me).
        const forRole = teamTarget(r.toLabel)?.role ?? "incharge";
        const t = teamNotifText(r, forRole);
        // Article-wise: no request-wide revision number (each article has its own).
        if (r.articleWise) t.text = withArts(r.id, t.text.replace(/^Rev \d+ ready/, "New pictures ready"));
        // A mockup sent to the Filing Incharge for review is in their Inbox (not in "All filing work").
        const page = forRole === "incharge"
          ? (r.holder === "incharge" || r.type !== (a.dept === "mockup" ? "mockup" : "order") ? "queue" : "all")
          : (r.holder === "designer" ? "tasks" : "submitted");
        return { ...common, text: t.text, tone: t.tone, note: r.note, href: `/app/${page}?open=${encodeURIComponent(r.code)}&chat=${t.chat}` };
      }
      const t = customerNotifText(r, r.type);
      return { ...common, text: t.text, tone: t.tone, note: t.showNote ? r.note : "", href: `/portal/${r.sample ? "sample" : r.type}/${encodeURIComponent(r.code)}#conversation` };
    }),
  };
}

/**
 * Marks one notification (or every unread one) as read for this user; only rows of their audience. `code`: only that
 * request's (owner 2026-11-03: opening a request yourself counts as seeing its notifications). Returns how many.
 */
export async function markNotificationsRead(a: Audience, historyId?: string, code?: string): Promise<number> {
  const unread = await db().select({ id: requestHistory.id }).from(requestHistory)
    .innerJoin(request, eq(request.id, requestHistory.requestId))
    .leftJoin(notificationRead, readJoin(a.userId))
    .where(and(whereFor(a), isNull(notificationRead.historyId), historyId ? eq(requestHistory.id, historyId) : undefined,
      code ? eq(request.code, code) : undefined));
  if (unread.length) await db().insert(notificationRead).values(unread.map((u) => ({ userId: a.userId, historyId: u.id }))).onConflictDoNothing();
  return unread.length;
}
