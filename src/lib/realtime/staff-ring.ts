import { after } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { pickAudience, type AudienceFact, type StaffUser } from "@/lib/domain/audience";
import { signal, staffSignalId } from "./signal";

/**
 * Offline saving signals (owner 2026-12-04, "Vercel / Neon / Firestore kam se kam"): after every add, edit or delete,
 * only the staff accounts the change shows to are told to save their offline copies again, each on its own
 * Firestore document (`signals/u_<hash>`). A read rings nothing.
 *
 * Every function that writes an order's rows calls `ringStaff(requestId)`; settings, catalog and account changes
 * call `ringAllStaff()` (rare, and every page may show them). tests/unit/staff-ring-coverage.test.ts fails the build
 * when a write has no ring. Rung after the response (after the commit): a write that rolled back only costs one
 * extra save. Calls made by one request are sent together, each account once.
 */
type Batch = { ids: Set<string>; all: boolean; done: Promise<void> };
let batch: Batch | null = null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** An order's id, code ("OR-12-1") or group code ("OR-12"): letters, digits, "-" and "_" only (safe in an array literal). */
const KEY = /^[\w-]{1,64}$/;

function enqueue(ids: string[], all: boolean): Promise<void> {
  if (!batch) {
    const b: Batch = { ids: new Set(), all: false, done: Promise.resolve() };
    // The `after` callbacks of one request run one after another: a macrotask later they are all in this batch.
    b.done = new Promise<void>((r) => setTimeout(r, 0)).then(() => { batch = null; return ringNow(b); });
    batch = b;
  }
  for (const id of ids) batch.ids.add(id);
  if (all) batch.all = true;
  return batch.done;
}

function schedule(ids: string[], all: boolean) {
  // Outside a request (a script, a test) there is no one to tell.
  try { after(() => enqueue(ids, all)); } catch { /* not in a request */ }
}

/**
 * Tells the accounts that may show these orders to save again. Each key is a request id or code, a group code
 * ("OR-12"), or a shortfall's, confirmation's or shipment's id (their orders are meant), or a shortfall's code. The order's other parts are
 * included anyway. Nulls are skipped.
 */
export function ringStaff(...keys: (string | null | undefined | readonly (string | null | undefined)[])[]): void {
  const ids = keys.flat().filter((x): x is string => typeof x === "string" && KEY.test(x));
  if (ids.length) schedule(ids, false);
}

/** Tells every staff account to save again: settings, catalog lists and accounts (shown on many pages). */
export function ringAllStaff(): void {
  schedule([], true);
}

const rowsOf = <T,>(r: unknown) => (Array.isArray(r) ? r : (r as { rows: unknown[] }).rows) as T[];

async function staffUsers(): Promise<StaffUser[]> {
  return rowsOf<StaffUser>(await db().execute(sql`select id, roles::text[] as roles, department::text as dept
    from "user" where kind = 'staff' and status = 'active'`));
}

/** Everything that says who may have these orders on a page: holders, stages, labels and the people involved. */
async function factsFor(keys: string[]): Promise<AudienceFact[]> {
  // Checked by KEY above, so the array literals are safe; one parameter each whatever the count.
  const uuids = `{${keys.filter((k) => UUID.test(k)).join(",")}}`;
  const texts = `{${keys.join(",")}}`;
  return rowsOf<AudienceFact>(await db().execute(sql`
    with k as (select id, order_group from request
                 where id = any(${uuids}::uuid[]) or code = any(${texts}::text[]) or group_code = any(${texts}::text[])
                    or id in (select request_id from shortfall where id = any(${uuids}::uuid[]) or code = any(${texts}::text[]))
                    or id in (select request_id from confirmation where id = any(${uuids}::uuid[]))
                    or id in (select request_id from shipment_item where shipment_id = any(${uuids}::uuid[]))),
         -- The order's other parts too: they are packed, shipped and shown together.
         ids as (select id from k union select q.id from request q join k on q.order_group = k.order_group),
         r as (select type::text as t, at::text as at, stages, designer_id, checker_id, test_print::text as tp
                 from request where id in (select id from ids)),
         h as (select from_label, to_label, actor_id, peer_id, kind, data from request_history where request_id in (select id from ids)),
         s as (select id, found_at::text as fa, at::text as at, designer_id, checker_id, mistake_user_id
                 from shortfall where request_id in (select id from ids)),
         sh as (select from_label, to_label, actor_id from shortfall_history where shortfall_id in (select id from s)),
         c as (select holder::text as holder, asked_by, answered_by from confirmation where request_id in (select id from ids)),
         p as (select 1 from shipment_item where request_id in (select id from ids) limit 1)
    -- The holder; an Incharge is the order's department's (an order is Filing's, a mockup Mockup's).
    select 'role' as k, at as v, case when at = 'incharge' then case when t = 'order' then 'filing' else 'mockup' end end as d from r
    union select 'role', unnest(stages), null from r
    -- "All … work": every order of the department, whoever holds it.
    union select 'role', 'incharge', case when t = 'order' then 'filing' else 'mockup' end from r
    union select 'role', 'checker', null from r where t = 'order'
    union select 'role', 'camera', null from r where t = 'order' and (tp <> 'none' or at = 'camera')
    -- Shipment's pages list orders only: a done mockup is not theirs (live test 2026-12-05).
    union select 'role', x, null from r, unnest(array['shipment', 'shipment_photos']) x where t = 'order' and at in ('packing', 'shipment', 'done')
    union select 'role', x, null from p, unnest(array['shipment', 'shipment_photos']) x
    union select 'user', designer_id, null from r
    union select 'user', checker_id, null from r
    union select 'label', from_label, null from h
    union select 'label', to_label, null from h
    union select 'role', data->>'stage', null from h where kind = 'stage_completed'
    union select 'user', actor_id, null from h
    union select 'user', peer_id, null from h
    union select 'role', fa, null from s
    union select 'role', at, 'filing' from s where at = 'incharge'
    union select 'role', at, null from s where at <> 'incharge'
    union select 'user', designer_id, null from s
    union select 'user', checker_id, null from s
    union select 'user', mistake_user_id, null from s
    union select 'label', from_label, null from sh
    union select 'label', to_label, null from sh
    union select 'user', actor_id, null from sh
    union select 'role', holder, 'filing' from c
    union select 'user', asked_by, null from c
    union select 'user', answered_by, null from c`));
}

/** The staff accounts rung for these keys (see ringStaff); every active staff account for `all`. */
export async function staffAudience(keys: string[], all = false): Promise<string[]> {
  if (all) return (await staffUsers()).map((u) => u.id);
  // Both at once: one round trip of time, not two.
  const [users, facts] = await Promise.all([staffUsers(), factsFor(keys.filter((k) => KEY.test(k)))]);
  return pickAudience(facts, users);
}

async function ringNow(b: Batch): Promise<void> {
  try {
    const to = await staffAudience([...b.ids], b.all);
    await Promise.all(to.map((id) => signal(staffSignalId(id))));
  } catch (e) {
    // Best effort: the device still saves on open, on Sync and once a day.
    console.warn("staff ring failed:", e instanceof Error ? e.message : e);
  }
}
