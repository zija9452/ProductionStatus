import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { getUser } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { toWire } from "@/lib/offline/wire";
import { offlineListPage, staffRequestDetail } from "@/app/(staff)/app/work-actions";
import { moreShortfalls, shortfallDetail, shortfallFormData } from "@/app/(staff)/app/shortfall-actions";
import { confirmationDetailAction, confirmationsAction } from "@/app/(staff)/app/confirmation-actions";

/**
 * Spec 019 (R8d, owner 2026-12-03 "site slow", "Vercel / Neon kam se kam"): what the background offline saving reads.
 * A plain GET, not a Server Action: Next.js runs a page's Server Actions one at a time, so background reads made every
 * click wait. Read only (nothing is written or marked read), so a link from another site changes nothing; no CORS
 * headers, so no other site can read the answer. Each kind calls the same function the screens use, with the same
 * permission checks (page, role, "may this user see this order").
 *
 * Kinds: `changed` (has anything changed?), `lists` / `sf-lists` (first page of many lists in one call), `list` (a
 * further page of one), `details` (up to 50 in one call), and one item (`detail`, `form`, `sf-detail`, `cf-detail`).
 * Answers: 200 `{ user, data }` (`user` = who asked, so a device whose account changed meanwhile saves nothing); in
 * `details` a code with `null` is gone or no longer this user's (the device drops its copy) and a missing code was
 * left for next time (answer size); one item that is gone → 404; 401 / 403 = stop saving. Dates survive (`toWire`).
 */
const Page = z.string().min(1).max(60).regex(/^[a-z0-9@/_-]+$/i);
const Code = z.string().min(1).max(40).regex(/^[A-Za-z0-9._-]+$/);
const list = (one: z.ZodString, max: number) => z.string().max(4000).transform((s) => s.split(",").filter(Boolean))
  .pipe(z.array(one).min(1).max(max));
const ItemKind = z.enum(["detail", "form", "sf-detail", "cf-detail"]);
const Query = z.discriminatedUnion("what", [
  z.object({ what: z.literal("changed") }),
  z.object({ what: z.literal("lists"), pages: list(Page, 40) }),
  z.object({ what: z.literal("sf-lists"), pages: list(Page, 40) }),
  z.object({ what: z.literal("list"), page: Page, offset: z.coerce.number().int().min(0).max(1_000_000).optional() }),
  z.object({ what: z.literal("details"), kind: ItemKind, page: Page.optional(), codes: list(Code, 50) }),
  z.object({ what: z.literal("detail"), code: Code, page: Page.optional() }),
  z.object({ what: z.literal("form"), code: Code }),
  z.object({ what: z.literal("sf-list"), page: Page }),
  z.object({ what: z.literal("sf-detail"), page: Page, code: Code }),
  z.object({ what: z.literal("cf-list") }),
  z.object({ what: z.literal("cf-detail"), id: z.string().uuid() }),
]);

/** An answer bigger than this leaves the rest for next time (Vercel answers are limited to 4.5 MB). */
const MAX_BYTES = 3_000_000;
const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new NextResponse(toWire(body), { status, headers: { ...NO_STORE, "Content-Type": "application/json" } });

function one(kind: z.infer<typeof ItemKind>, code: string, page?: string): Promise<unknown> {
  if (kind === "detail") return staffRequestDetail(code, page);
  if (kind === "form") return shortfallFormData(code);
  if (kind === "sf-detail") return page ? shortfallDetail(page, code) : Promise.resolve(null);
  return z.string().uuid().safeParse(code).success ? confirmationDetailAction(code) : Promise.resolve(null);
}

/** In order, 4 at a time (a burst of 50 would hit the database at once), until the answer is big enough. */
async function many<T>(keys: string[], load: (k: string) => Promise<T>, keep: (v: T) => boolean = () => true) {
  const out: Record<string, T> = {};
  let bytes = 0;
  for (let i = 0; i < keys.length && bytes < MAX_BYTES; i += 4) {
    const part = keys.slice(i, i + 4);
    const got = await Promise.all(part.map(load));
    part.forEach((k, j) => {
      if (bytes >= MAX_BYTES || !keep(got[j])) return;
      out[k] = got[j];
      bytes += toWire(got[j] ?? null).length;
    });
  }
  return out;
}

/**
 * "Has anything changed?" (T066): Postgres's own count of rows added, changed and removed in the app's tables. Any
 * change anywhere moves it, a chat message or an edit as well as a step, so nothing has to remember to mark a time.
 * Sign-in bookkeeping and the device sync ledger are left out. After the database wakes the count starts again, which
 * only means one extra save.
 */
async function stamp(): Promise<string> {
  const r = await db().execute(sql`select coalesce(sum(n_tup_ins + n_tup_upd + n_tup_del), 0)::text as n
    from pg_stat_user_tables where relname not in ('session', 'rate_limit', 'verification', 'account', 'offline_op', 'notification_read')`);
  const rows = (Array.isArray(r) ? r : (r as { rows: unknown[] }).rows) as { n: string }[];
  return rows[0]?.n ?? "";
}

export async function GET(req: Request) {
  // Checked here first: the shared functions redirect a signed-out user to the login page, a route answers 401.
  const u = await getUser();
  if (!u || u === "disabled") return json({ error: "Signed out" }, 401);
  if (u.kind !== "staff") return json({ error: "Staff only" }, 403);
  const q = Query.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!q.success) return json({ error: "Invalid query" }, 400);
  const p = q.data;
  const ok = (data: unknown) => json({ user: u.id, data: data ?? null });
  switch (p.what) {
    case "changed": return ok(await stamp());
    // Lists with nothing for this user (not their page) are left out.
    case "lists": return ok(await many(p.pages, (page) => offlineListPage(page, {}), (v) => v != null));
    case "sf-lists": return ok(await many(p.pages, (page) => moreShortfalls(page, {}), (v) => v != null));
    case "list": return ok(await offlineListPage(p.page, p.offset ? { offset: p.offset } : {}));
    case "details": return ok(await many(p.codes, async (code) => (await one(p.kind, code, p.page)) ?? null));
    case "sf-list": return ok(await moreShortfalls(p.page, {}));
    case "cf-list": return ok(await confirmationsAction("open"));
  }
  const data = p.what === "detail" ? await one("detail", p.code, p.page)
    : p.what === "form" ? await one("form", p.code)
    : p.what === "sf-detail" ? await one("sf-detail", p.code, p.page)
    : await one("cf-detail", p.id);
  return data == null ? json({ error: "Not found" }, 404) : ok(data);
}
