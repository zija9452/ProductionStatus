"use client";

import { STAGES } from "@/lib/domain/roles";
import { DESIGNER_PAGE_SET } from "@/lib/domain/nav";
import type { RequestPage } from "@/lib/requests/queries";
import type { SfPage } from "@/lib/requests/shortfalls";
import type { CfRow } from "@/lib/requests/confirmations";
import { isOffline } from "./connectivity";
import { keepPictures } from "./pictures";
import { cfKey, sfKey, warmDetails, type WarmItem } from "./details";
import { readList, StopSaving, type ReadKind } from "./read";
import { waitForWho } from "./runner";
import { reqVer, sfVer, WORK_PAGES } from "./versions";

/**
 * Spec 019 (owner 2026-12-02: "every page pr 1-50 ki complete details saved ho"): for every page of the account, the
 * first 50 rows' full details are kept on the device; the work page (Inbox / queue / My tasks / To check) keeps all its
 * rows (up to 400); confirmations and shortfalls too (the Inbox's as well). Only new or changed ones are downloaded
 * (`ver`), with "Syncing…" showing.
 *
 * Calls (owner 2026-12-03, "Vercel / Neon kam se kam"): every list's first page in one call, every shortfall list in
 * one call, the open confirmations in one, a work page's further pages one each, then the copies 50 per call. Plain
 * GETs, not Server Actions, so the user's clicks never wait behind this.
 */
const MAX_WORK = 400;
/** Shortfall lists that live inside other pages (the Inbox's, the Checker's, a stage's Completed). */
const SF_KEYS = ["shortfalls", "shortfalls-check", "shortfall-fixes", "confirmations-check", "shortfalls-done", ...STAGES.map((s) => `shortfalls@${s}`)];

/** `pages`: the account's menu pages ("/app/inbox", …). True when every list was read (not cut short). */
export async function warmAllLists(pages: string[], alive: () => boolean): Promise<boolean> {
  if (!(await waitForWho())) return false;
  let stop = false;
  const list = <T,>(what: ReadKind, params: Record<string, string | number | undefined> = {}) =>
    readList<T>(what, params).catch((e: unknown) => { if (e instanceof StopSaving) stop = true; return null; });
  const going = () => !stop && alive() && !isOffline();

  const items: WarmItem[] = [];
  const seen = new Set<string>();
  const add = (x: WarmItem) => { if (!seen.has(x.key)) { seen.add(x.key); items.push(x); } };

  // Design pages first: an order on both "Designers" (Incharge) and "My tasks" is kept as the Designer sees it, the hat
  // that works on it (owner 2026-12-03). Each page is read in its own hat (`page` → roleOnPage on the server).
  const names = pages.map((p) => p.replace(/^\/app\//, "")).sort((a, b) => Number(DESIGNER_PAGE_SET.has(b)) - Number(DESIGNER_PAGE_SET.has(a)));
  if (!going()) return false;
  // Request lists (orders, mockups, test prints…): every page's first 50 in one call; the work page all of it.
  const firsts = (await list<Record<string, RequestPage>>("lists", { pages: names.join(",") })) ?? {};
  for (const page of names) {
    let r: RequestPage | null = firsts[page] ?? null;
    let offset = 0;
    while (r) {
      for (const row of r.rows) add({ key: row.code, ver: reqVer(row, page), what: "detail", code: row.code, page });
      offset += r.rows.length;
      if (!WORK_PAGES.has(page) || !r.rows.length || offset >= r.total || offset >= MAX_WORK || !going()) break;
      r = await list<RequestPage>("list", { page, offset });
    }
  }
  if (!going()) return false;
  // Shortfall lists (their own pages and the ones inside the Inbox / queues): one call; the server leaves out the ones
  // this account does not have.
  const sfs = (await list<Record<string, SfPage>>("sf-lists", { pages: [...new Set([...names, ...SF_KEYS])].join(",") })) ?? {};
  for (const [page, r] of Object.entries(sfs)) {
    for (const s of r.rows) add({ key: sfKey(page, s.code), ver: sfVer(s), what: "sf-detail", code: s.code, page });
  }
  if (!going()) return false;
  // Open confirmations (the Inbox's and the Confirmations page).
  const cfs = (await list<CfRow[]>("cf-list")) ?? [];
  for (const c of cfs.slice(0, 50)) {
    add({ key: cfKey(c.id), ver: `${c.holder}.${c.dir}.${c.status}.${String(c.answeredAt ?? "")}.${c.customerReplied}`, what: "cf-detail", code: c.id });
  }
  if (!going()) return false;

  await warmDetails(items, alive);
  if (!going()) return false;
  // Owner 2026-12-09: the pictures of the work page's orders (Inbox / My tasks / queue / To check) and of the open
  // shortfalls and confirmations, kept on the device so work goes on with no internet. Only after every list was read,
  // because pictures not in this set are dropped.
  await keepPictures(items.filter((x) => x.what !== "detail" || (x.page && WORK_PAGES.has(x.page))).map((x) => x.key));
  return going();
}
