/**
 * Creates or updates the protected main Admin from .env.local:
 *   SUPER_ADMIN_USERNAME, SUPER_ADMIN_PASSWORD   →   npm run seed:admin
 * Running it again resets that admin's password to the value in .env.local and re-enables it.
 */
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema/index.ts";
import { encryptSecret } from "../src/lib/crypto/secret-box.ts";
import { staffEmail, USERNAME_RE } from "../src/lib/domain/auth-rules.ts";

const username = process.env.SUPER_ADMIN_USERNAME?.trim().toLowerCase() ?? "";
const password = process.env.SUPER_ADMIN_PASSWORD ?? "";
if (!USERNAME_RE.test(username)) {
  console.error("Set SUPER_ADMIN_USERNAME in .env.local (3–32 chars: a-z 0-9 . _ -).");
  process.exit(1);
}
if (password.length < 8) {
  console.error("Set SUPER_ADMIN_PASSWORD in .env.local (at least 8 characters).");
  process.exit(1);
}

const db = drizzle(neon(process.env.DATABASE_URL!), { schema });
const hash = await hashPassword(password);
const passwordEnc = encryptSecret(password, process.env.STAFF_PASSWORD_KEY!);
const existing = await db.query.user.findFirst({ where: eq(schema.user.username, username) });

if (existing) {
  await db.update(schema.user)
    .set({ kind: "staff", roles: ["admin"], superAdmin: true, department: null, status: "active", passwordEnc })
    .where(eq(schema.user.id, existing.id));
  const updated = await db.update(schema.account).set({ password: hash })
    .where(and(eq(schema.account.userId, existing.id), eq(schema.account.providerId, "credential"))).returning();
  if (updated.length === 0) {
    await db.insert(schema.account).values({ id: randomUUID(), accountId: existing.id, providerId: "credential", userId: existing.id, password: hash });
  }
  console.log(`Main admin "${username}" updated (password from .env.local, active).`);
} else {
  const id = randomUUID();
  await db.insert(schema.user).values({
    id, name: "Admin", email: staffEmail(username), emailVerified: true, username, displayUsername: username,
    kind: "staff", roles: ["admin"], superAdmin: true, department: null, passwordEnc,
  });
  await db.insert(schema.account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash });
  console.log(`Main admin "${username}" created. Log in at /staff/login.`);
}
