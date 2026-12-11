import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";

/** How often, and how much is kept (owner 2026-12-11: "every 15 days, keep the last 15 days"). */
export const CLEANUP_DAYS = 15;

/**
 * Every 15 days old login sessions are deleted, so the table never slows the app down: those not used for 15 days
 * (that device logs in again); a device in use keeps its login. The audit log and every history are kept
 * (owner 2026-12-11: "audit log … ye na ho delete").
 * Starts after a login, at most once every 15 days: the run is claimed in app_setting first, so two logins at the same
 * moment never both run it.
 */
export async function cleanupLogs(): Promise<{ sessions: number } | null> {
  const claimed = await db().execute(sql`insert into app_setting (key, value) values ('log_cleanup', now()::text)
    on conflict (key) do update set value = excluded.value, updated_at = now()
    where app_setting.value::timestamptz < now() - make_interval(days => ${CLEANUP_DAYS}) returning key`);
  if (!claimed.rows.length) return null;
  const sessions = await db().execute(sql`delete from session
    where updated_at < now() - make_interval(days => ${CLEANUP_DAYS}) or expires_at < now()`);
  return { sessions: sessions.rowCount ?? 0 };
}
