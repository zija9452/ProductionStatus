import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { cloudStorage } from "./index";
import type { PendingFile } from "./provider";

const DAY = 24 * 60 * 60 * 1000;
/** How often the sweep may run (it starts after a chat upload, at most this often). */
const EVERY = "6 hours";

/** The public ids (of these) that a saved file row has: those were sent. */
async function sentIds(ids: string[]): Promise<Set<string>> {
  const out = new Set<string>();
  for (let i = 0; i < ids.length; i += 500) {
    const part = ids.slice(i, i + 500);
    const rows = await db().execute<{ p: string }>(sql`select p from unnest(array[${sql.join(part.map((x) => sql`${x}`), sql`, `)}]::text[]) p
      where exists (select 1 from request_file f where f.provider = 'cloudinary' and (f.key = p or starts_with(f.key, p || '.')))`);
    for (const r of rows.rows) out.add(r.p);
  }
  return out;
}

/**
 * Chat attachments never sent (owner 2026-11-19: removed, app closed, net lost, a failed save): uploaded as pending;
 * after 24 h a sent one loses the tag and an unsent one is deleted. Runs at most every 6 h (`force` skips that).
 */
export async function sweepPendingUploads(force = false) {
  const pending = cloudStorage().pending;
  if (!pending) return { kept: 0, deleted: 0 };
  if (!force) {
    const claimed = await db().execute(sql`insert into app_setting (key, value) values ('chat_upload_sweep', now()::text)
      on conflict (key) do update set value = excluded.value, updated_at = now()
      where app_setting.value::timestamptz < now() - ${EVERY}::interval returning key`);
    if (!claimed.rows.length) return { kept: 0, deleted: 0 };
  }
  const old = (await pending.list()).filter((f) => Date.now() - f.at.getTime() > DAY);
  const sent = await sentIds(old.map((f) => f.publicId));
  let kept = 0, deleted = 0;
  for (const type of ["image", "raw"] as const) {
    const mine = old.filter((f: PendingFile) => f.type === type);
    const keep = mine.filter((f) => sent.has(f.publicId)).map((f) => f.publicId);
    if (keep.length) { await pending.keep(type, keep); kept += keep.length; }
    for (const f of mine.filter((x) => !sent.has(x.publicId))) {
      await pending.drop(type, f.publicId).then(() => deleted++, () => undefined);
    }
  }
  return { kept, deleted };
}
