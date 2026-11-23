// Fills (or refreshes) request_history.kind/data from the action text, for rows written before typed history or after
// the mapping gained a fact (owner 2026-11-17). Safe to run again.
// node --env-file=.env.local scripts/backfill-history-kind.mts
import { neon } from "@neondatabase/serverless";
import { historyKind } from "../src/lib/domain/history-kind.ts";
const sql = neon(process.env.DATABASE_URL!);
const rows = await sql`select id, action, from_label, to_label from request_history`;
const other: string[] = [];
for (const r of rows) {
  const { kind, data } = historyKind(r.action, r.from_label, r.to_label);
  if (kind === "other") other.push(r.action);
  await sql`update request_history set kind = ${kind}, data = ${JSON.stringify(data)}::jsonb where id = ${r.id}`;
}
console.log("rows", rows.length, "other:", [...new Set(other)]);
console.log(await sql`select kind, count(*)::int n from request_history group by kind order by kind`);
