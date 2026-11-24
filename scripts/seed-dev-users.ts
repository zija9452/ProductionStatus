/**
 * Development staff accounts for testing the workflow:   npm run seed:dev-users
 * Mockup Incharge and Filing Incharge (both also designers), 3 Mockup Designers, 3 Filing Designers and one user per
 * production stage. Existing usernames keep their password; their role is set to the one below.
 * Password: DEV_USERS_PASSWORD from .env.local, else a random one printed once (Admin can also view staff passwords
 * in Administration). Switch between accounts with the dev account menu.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema/index.ts";
import { encryptSecret } from "../src/lib/crypto/secret-box.ts";
import { staffEmail } from "../src/lib/domain/auth-rules.ts";
import type { Department, Role } from "../src/lib/domain/roles.ts";

const USERS: { username: string; name: string; roles: Role[]; department: Department | null }[] = [
  // Real names (owner 2026-11-03); usernames stay as they were.
  { username: "mockup.incharge", name: "Subhan", roles: ["incharge", "designer"], department: "mockup" },
  { username: "filing.incharge", name: "Hunain", roles: ["incharge", "designer"], department: "filing" },
  { username: "mockup.designer1", name: "Shahmeer", roles: ["designer"], department: "mockup" },
  { username: "mockup.designer2", name: "Muskan", roles: ["designer"], department: "mockup" },
  { username: "mockup.designer3", name: "Aqsa", roles: ["designer"], department: "mockup" },
  { username: "filing.designer1", name: "Hira", roles: ["designer"], department: "filing" },
  { username: "filing.designer2", name: "Hifza", roles: ["designer"], department: "filing" },
  { username: "filing.designer3", name: "Samra", roles: ["designer"], department: "filing" },
  // Checks the Filing Designers' files before the Filing Incharge (owner 2026-11-07).
  { username: "filing.checker", name: "Ahmed", roles: ["checker"], department: "filing" },
  { username: "printing", name: "Printing", roles: ["printing"], department: null },
  { username: "transfer", name: "Transfer", roles: ["transfer"], department: null },
  { username: "cutting", name: "Cutting", roles: ["cutting"], department: null },
  // After Cutting (owner 2026-11-12).
  { username: "receiving", name: "Receiving", roles: ["received"], department: null },
  { username: "stitching", name: "Stitching", roles: ["stitching"], department: null },
  { username: "finishing", name: "Finishing", roles: ["finishing"], department: null },
  { username: "packing", name: "Packed", roles: ["packing"], department: null },
  // Dispatches the packed orders (owner 2026-11-12).
  { username: "shipment", name: "Shipment", roles: ["shipment"], department: null },
  // Test print photos on a phone (owner 2026-11-11).
  { username: "camera", name: "Camera", roles: ["camera"], department: null },
  // Adds the pictures to saved shipments (owner 2026-11-23).
  { username: "shipment.pictures", name: "Shipment Pictures", roles: ["shipment_photos"], department: null },
];

const password = process.env.DEV_USERS_PASSWORD || randomBytes(6).toString("base64url");
const db = drizzle(neon(process.env.DATABASE_URL!), { schema });
const hash = await hashPassword(password);
const passwordEnc = encryptSecret(password, process.env.STAFF_PASSWORD_KEY!);

let created = 0;
for (const u of USERS) {
  const existing = await db.query.user.findFirst({ where: eq(schema.user.username, u.username) });
  if (existing) {
    await db.update(schema.user).set({ name: u.name, roles: u.roles, department: u.department }).where(eq(schema.user.id, existing.id));
    console.log(`  = ${u.username} (already there, name and role set: ${u.name})`);
    continue;
  }
  const id = randomUUID();
  await db.insert(schema.user).values({
    id, name: u.name, email: staffEmail(u.username), emailVerified: true, username: u.username, displayUsername: u.username,
    kind: "staff", roles: u.roles, department: u.department, passwordEnc,
  });
  await db.insert(schema.account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash });
  console.log(`  + ${u.username}  (${u.name})`);
  created++;
}
console.log(created ? `\n${created} account(s) created. Password: ${process.env.DEV_USERS_PASSWORD ? "DEV_USERS_PASSWORD from .env.local" : password}` : "\nNothing new.");
