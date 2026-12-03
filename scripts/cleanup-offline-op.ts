/**
 * Spec 019 (T053): deletes offline-sync ledger rows older than 90 days. A device never resends an action that old (it
 * keeps a sent one 24 h), so the rows are no longer needed. Run: node --env-file=.env.local scripts/cleanup-offline-op.ts
 */
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
const rows = await sql`delete from offline_op where synced_at < now() - interval '90 days' returning id`;
console.log(`offline_op: ${rows.length} rows older than 90 days deleted`);
