/**
 * Testing helper (owner 2026-12-02: "sb k password 12345678 save kr do, testing me easy rhe ga"). Sets one password for
 * staff accounts (optionally customers too). Lists first and changes NOTHING unless --apply is given.
 *
 *   node --env-file=.env.local scripts/set-test-passwords.ts                 # list staff, change nothing
 *   node --env-file=.env.local scripts/set-test-passwords.ts --customers     # also list customers
 *   node --env-file=.env.local scripts/set-test-passwords.ts --apply         # set staff passwords
 *
 * Passwords are stored hashed (Better Auth) plus the staff copy Admin can reveal (STAFF_PASSWORD_KEY), like createStaff.
 */
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";
import { encryptSecret } from "../src/lib/crypto/secret-box.ts";

const PASSWORD = "12345678";
const apply = process.argv.includes("--apply");
const customers = process.argv.includes("--customers");
const url = process.env.DATABASE_URL!;
const sql = neon(url);

console.log(`Database: ${new URL(url).hostname}  (${new URL(url).pathname.slice(1)})`);
const rows = await sql`
  select u.id, u.kind, coalesce(u.username, u.email) as login, u.name, u.status, (a.id is not null) as has_password
  from "user" u left join account a on a.user_id = u.id and a.provider_id = 'credential'
  where u.kind = 'staff' ${customers ? sql`or u.kind = 'customer'` : sql``}
  order by u.kind, login`;
for (const r of rows) console.log(`${r.kind.padEnd(8)} ${String(r.login).padEnd(32)} ${String(r.name).padEnd(20)} ${r.status}${r.has_password ? "" : "  (no password login yet)"}`);
console.log(`\n${rows.length} account(s). ${apply ? "Setting the password now…" : "Nothing changed. Run again with --apply to set the password."}`);

if (apply) {
  const hash = await hashPassword(PASSWORD);
  const enc = encryptSecret(PASSWORD, process.env.STAFF_PASSWORD_KEY!);
  let n = 0;
  for (const r of rows) {
    const done = await sql`update account set password = ${hash} where user_id = ${r.id} and provider_id = 'credential' returning id`;
    if (!done.length) await sql`insert into account (id, account_id, provider_id, user_id, password, created_at, updated_at) values (${crypto.randomUUID()}, ${r.id}, 'credential', ${r.id}, ${hash}, now(), now())`;
    if (r.kind === "staff") await sql`update "user" set password_enc = ${enc}, must_change_password = false where id = ${r.id}`;
    n++;
  }
  console.log(`Done: ${n} account(s) now use the password ${PASSWORD}.`);
}
