import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { eq, sql } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import { withKinds } from "../../src/lib/domain/history-kind.ts";
import { cleanup, createCustomerAccount, createStaff, customerLogin, db, e2eProduct, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const stamp = () => Date.now().toString().slice(-6);

/** A new article-wise mockup (feature 013) with Jersey + Trouser, with Admin; returns its code. */
async function createArticleMockup(customerEmail: string, title: string) {
  const [c] = await db.select({ id: schema.customer.id }).from(schema.customer)
    .innerJoin(schema.user, eq(schema.user.id, schema.customer.userId)).where(eq(schema.user.email, customerEmail));
  const ids = { Jersey: await e2eProduct("Jersey"), Trouser: await e2eProduct("Trouser") };
  const cat = (n: "Jersey" | "Trouser") => ids[n];
  const [{ n }] = (await db.execute<{ n: string }>(sql`select nextval('mockup_code_seq') as n`)).rows;
  const id = randomUUID();
  const code = `MR-${n}`;
  await db.insert(schema.request).values({ id, code, type: "mockup", customerId: c.id, title, notes: "Navy and gold", at: "admin", articleWise: true, stages: ["admin"] });
  await db.insert(schema.requestDesign).values({ requestId: id, key: 1, label: "" });
  await db.insert(schema.requestItem).values([
    { id: randomUUID(), requestId: id, position: 0, categoryId: cat("Jersey"), categoryName: "Jersey", designKey: 1, stage: "admin" },
    { id: randomUUID(), requestId: id, position: 1, categoryId: cat("Trouser"), categoryName: "Trouser", designKey: 1, stage: "admin" },
  ]);
  await db.insert(schema.requestHistory).values(withKinds({ requestId: id, fromLabel: "Customer", toLabel: "Admin", kind: "submitted", action: "Submitted" }));
  return code;
}

async function open(page: Page, path: string, code: string) {
  await page.goto(path);
  await page.getByRole("cell", { name: code, exact: true }).click();
  await expect(page.getByText(new RegExp(`^${code} · `))).toBeVisible();
}

const logout = (page: Page) => page.getByRole("button", { name: "Log out" }).click();
const toast = (page: Page, text: RegExp) => expect(page.getByRole("status")).toHaveText(text);
/** An article's card on the request panel (or the customer's page). */
const art = (page: Page, name: "Jersey" | "Trouser") => page.getByRole("region", { name, exact: true }).first();
const chats = (page: Page) => page.getByRole("region", { name: "Chats" });

async function upload(page: Page, name: string) {
  await page.locator('input[type="file"]').first().setInputFiles({ name, mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByTitle(name)).toBeVisible();
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0, { timeout: 30_000 });
}

test("article-wise mockup: two designers, team and customer changes, versions, inbox, approval", async ({ page }) => {
  test.setTimeout(600_000);
  const email = `${PREFIX}-aa-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Articles FC`);
  const code = await createArticleMockup(email, `${PREFIX} AA kit`);
  const s = stamp();
  const admin = `${PREFIX}-aaa-${s}`, inch = `${PREFIX}-aai-${s}`, des1 = `${PREFIX}-aad1-${s}`, des2 = `${PREFIX}-aad2-${s}`;
  await createStaff(admin, ["admin"]);
  await createStaff(inch, ["incharge"], "mockup");
  await createStaff(des1, ["designer"], "mockup");
  await createStaff(des2, ["designer"], "mockup");

  // Admin: "→ Assign to Incharge" opens the pop-up with the customer's notes forwarded and a note.
  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  await page.getByRole("button", { name: "→ Assign to Incharge" }).click();
  const fwd = page.getByRole("dialog", { name: "Assign to Incharge" });
  await expect(fwd.getByText("Navy and gold")).toBeVisible();
  await fwd.getByLabel("Note (optional)").fill("Start with the jersey.");
  await fwd.getByRole("button", { name: "→ Assign" }).click();
  await toast(page, /sent to Mockup Incharge/);
  await logout(page);

  // Incharge: the request is in the Inbox; Admin's note is in their chat; each article to its own designer.
  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await expect(page.getByText("2 articles not assigned")).toBeVisible();
  await page.getByRole("tab", { name: /^💬 Admin/ }).click();
  await expect(chats(page).getByText(/Start with the jersey\./)).toBeVisible();
  for (const [name, des] of [["Jersey", des1], ["Trouser", des2]] as const) {
    await art(page, name).getByRole("button", { name: "👤 Assign to…" }).click();
    const dlg = page.getByRole("dialog", { name: "Assign to designer" });
    await dlg.getByLabel("Designer").selectOption({ label: des });
    await dlg.getByRole("button", { name: "Assign", exact: true }).click();
    await toast(page, new RegExp(`Assigned to ${des}`));
  }
  await expect(page.getByText(/articles? not assigned/)).toHaveCount(0);
  await logout(page);

  // Designer 1: asks the Incharge a question, sees only their article, submits it.
  await staffLogin(page, des1);
  await open(page, "/app/tasks", code);
  await expect(page.getByText(/Article 2 · Trouser.*not with you/)).toBeVisible();
  await chats(page).getByRole("textbox").fill("Which navy?");
  await chats(page).getByRole("button", { name: "Send", exact: true }).click();
  await expect(chats(page).getByText("Which navy?")).toBeVisible();
  await expect(page.getByText("→ Rev 1 (new pictures)")).toBeVisible();
  await upload(page, "jersey-v1.png");
  await page.getByRole("button", { name: "Submit to Incharge" }).click();
  await toast(page, /1 article sent/);
  await logout(page);

  // Designer 2: submits the trouser.
  await staffLogin(page, des2);
  await open(page, "/app/tasks", code);
  await upload(page, "trouser-v1.png");
  await page.getByRole("button", { name: "Submit to Incharge" }).click();
  await toast(page, /1 article sent/);
  await logout(page);

  // Incharge: the designer's question is in the Inbox; answering takes it out. ↩ jersey, ✓ trouser.
  await staffLogin(page, inch);
  await page.goto("/app/queue");
  await expect(page.getByRole("row").filter({ hasText: code })).toContainText(`Message from ${des1}`);
  await open(page, "/app/queue", code);
  await expect(page.getByText("The designer wrote to you above.", { exact: false })).toBeVisible();
  await chats(page).getByRole("textbox").fill("Navy 001.");
  await chats(page).getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByText("The designer wrote to you above.", { exact: false })).toHaveCount(0);
  await art(page, "Jersey").getByRole("button", { name: "↩ Changes" }).click();
  await toast(page, /Sent back/);
  await art(page, "Trouser").getByRole("button", { name: "✓ Approve → Admin" }).click();
  await toast(page, /^Done$/);
  await logout(page);

  // Designer 1: the team's redo is a point version.
  await staffLogin(page, des1);
  await open(page, "/app/tasks", code);
  await expect(page.getByText("→ Rev 1.1 (new pictures)").or(page.getByText("Rev 1 now · upload the new pictures"))).toBeVisible();
  await upload(page, "jersey-v1-1.png");
  await expect(page.getByText("→ Rev 1.1 (new pictures)")).toBeVisible();
  await page.getByRole("button", { name: "Submit to Incharge" }).click();
  await toast(page, /1 article sent/);
  await logout(page);

  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await art(page, "Jersey").getByRole("button", { name: "✓ Approve → Admin" }).click();
  await toast(page, /^Done$/);
  await logout(page);

  // Admin: list shows each article's version in brackets and one Back; both articles go to the customer together.
  await staffLogin(page, admin);
  await page.goto("/app/inbox");
  const row = page.getByRole("row").filter({ hasText: code });
  await expect(row).toContainText("(1.1) (1)");
  await open(page, "/app/inbox", code);
  await expect(page.getByText("Article 1 (1.1), Article 2 (1)")).toBeVisible();
  await page.getByRole("checkbox", { name: "Select Jersey" }).check();
  await page.getByRole("checkbox", { name: "Select Trouser" }).check();
  await page.getByRole("button", { name: "Send selected to customer" }).click();
  await toast(page, /2 articles done/);
  await logout(page);

  // Customer: sees whole numbers only; approves the trouser, asks changes on the jersey.
  await customerLogin(page, email);
  await page.goto(`/portal/mockup/${code}`);
  await expect(page.getByRole("heading", { name: "Your mockup is ready" })).toBeVisible();
  await expect(art(page, "Jersey").getByText("Rev 1", { exact: true })).toBeVisible();
  await expect(page.getByText("1.1")).toHaveCount(0);
  await art(page, "Trouser").getByRole("button", { name: "✓ Approve", exact: true }).click();
  await toast(page, /^Done$/);
  await art(page, "Jersey").getByRole("button", { name: "Request changes" }).click();
  await art(page, "Jersey").getByRole("textbox").fill("Make the collar round.");
  await art(page, "Jersey").getByRole("button", { name: "Send changes" }).click();
  await toast(page, /Changes sent/);
  await logout(page);

  // Admin: the old pictures can only be passed on, with the customer's words forwarded.
  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  await expect(art(page, "Jersey").getByRole("button", { name: "Send to customer" })).toHaveCount(0);
  await art(page, "Jersey").getByRole("button", { name: "Send Changes To..." }).click();
  const pass = page.getByRole("dialog", { name: "Send changes" });
  await expect(pass.getByText("Make the collar round.")).toBeVisible();
  await pass.getByRole("button", { name: /^Send changes to / }).click();
  await toast(page, /Changes sent to Mockup Incharge/);
  await logout(page);

  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await expect(art(page, "Jersey").getByRole("button", { name: "✓ Approve → Admin" })).toHaveCount(0);
  await art(page, "Jersey").getByRole("button", { name: "Send Changes To..." }).click();
  await page.getByRole("dialog", { name: "Send changes" }).getByRole("button", { name: /^Send changes to / }).click();
  await toast(page, new RegExp(`Changes sent to ${des1}`));
  await logout(page);

  // Designer 1: the customer's redo is the next whole number; the team's point carries on (1.1 → 2.1, owner 2026-10-28).
  await staffLogin(page, des1);
  await open(page, "/app/tasks", code);
  await expect(page.getByText(/Make the collar round\./).first()).toBeVisible();
  await upload(page, "jersey-v2.png");
  await expect(page.getByText("→ Rev 2.1 (new pictures)")).toBeVisible();
  await page.getByRole("button", { name: "Submit to Incharge" }).click();
  await toast(page, /1 article sent/);
  await logout(page);

  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await art(page, "Jersey").getByRole("button", { name: "✓ Approve → Admin" }).click();
  await toast(page, /^Done$/);
  await logout(page);

  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  await art(page, "Jersey").getByRole("button", { name: "Send to customer" }).click();
  await toast(page, /^Done$/);
  await logout(page);

  // Customer approves the last article: the mockup is done.
  await customerLogin(page, email);
  await page.goto(`/portal/mockup/${code}`);
  await expect(art(page, "Jersey").getByText("Rev 2", { exact: true })).toBeVisible();
  await art(page, "Jersey").getByRole("button", { name: "✓ Approve", exact: true }).click();
  await toast(page, /^Done$/);
  await expect(page.getByRole("heading", { name: "Mockup approved" })).toBeVisible();
});
