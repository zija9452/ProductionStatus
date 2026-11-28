import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import { cleanup, createCustomerAccount, customerLogin, db, lastEmail, PREFIX } from "./fixtures/users";

/** Sessions (lib/auth/auth.ts): a login removes the user's expired sessions; a password reset signs out every device. */
test.afterAll(cleanup);

const sessionsOf = (userId: string) => db.select().from(schema.session).where(eq(schema.session.userId, userId));

test("login clears expired sessions, and a password reset signs out every device", async ({ browser }) => {
  const email = `${PREFIX}-sess-${Date.now()}@example.com`;
  const userId = await createCustomerAccount(email, `${PREFIX} Session CC`);
  // An old session that expired a day ago.
  const old = randomUUID();
  await db.insert(schema.session).values({ id: old, token: randomUUID(), userId, expiresAt: new Date(Date.now() - 86_400_000) });

  // Device A logs in: the expired session is gone, A's new one is there.
  const a = await (await browser.newContext()).newPage();
  await customerLogin(a, email);
  await expect(a).toHaveURL(/\/portal/);
  const afterLogin = await sessionsOf(userId);
  expect(afterLogin.map((s) => s.id)).not.toContain(old);
  expect(afterLogin).toHaveLength(1);

  // Device B resets the password through the emailed link.
  const b = await (await browser.newContext()).newPage();
  await b.goto("/reset-password");
  await b.getByLabel("Email").fill(email);
  await b.getByRole("button", { name: "Send reset link" }).click();
  await expect(b.getByText(/reset link is on its way/)).toBeVisible();
  await b.goto((await lastEmail(email)).url);
  await b.getByLabel("New password").fill("brand-new-pass-1");
  await b.getByRole("button", { name: "Save new password" }).click();

  // Every session made before the reset (device A's) is deleted.
  await expect.poll(async () => (await sessionsOf(userId)).filter((s) => s.id === afterLogin[0].id).length).toBe(0);
});
