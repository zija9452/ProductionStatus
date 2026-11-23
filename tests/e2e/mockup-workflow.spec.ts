import { expect, test, type Page } from "@playwright/test";
import { NOTE_MSG } from "../../src/lib/domain/mockup-flow";
import {
  cleanup, createCustomerAccount, createMockupRequest, createStaff, customerLogin, PREFIX, staffLogin,
} from "./fixtures/users";

test.afterAll(cleanup);

const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const stamp = () => Date.now().toString().slice(-6);

/** Opens a request row on a staff page and waits for its action box. */
async function open(page: Page, path: string, code: string) {
  await page.goto(path);
  await page.getByRole("cell", { name: code, exact: true }).click();
  await expect(page.getByText(new RegExp(`^${code} · `))).toBeVisible();
}

async function act(page: Page, button: string | RegExp, toast: RegExp) {
  await page.getByRole("button", { name: button, exact: typeof button === "string" }).click();
  await expect(page.getByRole("status")).toHaveText(toast);
}

const logout = (page: Page) => page.getByRole("button", { name: "Log out" }).click();

/** Opens a chat tab ("💬 Incharge", "💬 Admin", a designer's name…) in the request panel. */
const tab = (page: Page, name: RegExp) => page.getByRole("tab", { name }).click();
/** Writes in the open chat tab, then presses a move button there (every move carries a message). */
async function chatMove(page: Page, name: RegExp, text: string, button: string, toast: RegExp) {
  await tab(page, name);
  await page.getByRole("region", { name: "Chats" }).getByRole("textbox").fill(text);
  await act(page, button, toast);
}
const INCHARGE_TAB = /^💬 Incharge(?! ↔)/;

test("mockup round trip with a send-back and customer approval", async ({ page }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-wf-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Workflow FC`);
  const code = await createMockupRequest(email, `${PREFIX} WF kit`);
  const s = stamp();
  const admin = `${PREFIX}-wfa-${s}`, inch = `${PREFIX}-wfi-${s}`, des = `${PREFIX}-wfd-${s}`, filing = `${PREFIX}-wff-${s}`;
  await createStaff(admin, ["admin"]);
  await createStaff(inch, ["incharge"], "mockup");
  await createStaff(des, ["designer"], "mockup");
  await createStaff(filing, ["incharge"], "filing");

  // Admin → Mockup Incharge
  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  await chatMove(page, INCHARGE_TAB, "Please start this one.", "Send to Mockup Incharge", /sent to Mockup Incharge/);
  await logout(page);

  // Filing Incharge never sees mockups.
  await staffLogin(page, filing);
  await page.goto("/app/all");
  await expect(page.getByRole("cell", { name: code })).toHaveCount(0);
  await logout(page);

  // Incharge assigns the designer from the designer tab, passing on Admin's instructions.
  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await tab(page, /^💬 Designer/);
  await page.getByLabel("Designer", { exact: true }).selectOption({ label: des });
  await expect(page.getByRole("button", { name: "Assign", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "↪ Forward Admin's instructions" }).click();
  await expect(page.getByRole("region", { name: "Chats" }).getByRole("textbox")).toHaveValue("Admin: Please start this one.");
  await act(page, "Assign", /assigned/);
  await logout(page);

  // Designer: files are required, then Rev 1.
  await staffLogin(page, des);
  await open(page, "/app/tasks", code);
  await page.getByRole("button", { name: "Submit Rev 1 to Incharge" }).click();
  await expect(page.getByRole("alert").filter({ hasText: NOTE_MSG.files })).toBeVisible();
  await page.locator('input[type="file"]').first().setInputFiles({ name: "jersey-front.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByTitle("jersey-front.png")).toBeVisible();
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0, { timeout: 30_000 });
  await act(page, "Submit Rev 1 to Incharge", /Rev 1 sent/);
  await logout(page);

  // Incharge: back to the designer from the designer tab, with the reason as the message.
  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  // The designer's Rev 1 arrives in the designer chat with its pictures (one bubble, forwardable as a set).
  await tab(page, new RegExp(`^💬 ${des}`));
  await expect(page.getByText(/· Submitted Rev 1$/)).toBeVisible();
  await expect(page.getByRole("region", { name: "Chats" }).getByRole("button", { name: "View jersey-front.png" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Chats" }).getByRole("button", { name: "Message options" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "↩ Back to Designer" })).toBeDisabled();
  await page.getByRole("region", { name: "Chats" }).getByRole("textbox").fill("Collar should be round.");
  await act(page, "↩ Back to Designer", /sent back/);
  await logout(page);

  // Designer: Rev 2.
  await staffLogin(page, des);
  await open(page, "/app/tasks", code);
  await expect(page.getByText("Collar should be round.").first()).toBeVisible();
  await expect(page.getByText("Admin: Please start this one.").first()).toBeVisible();
  await page.locator('input[type="file"]').first().setInputFiles({ name: "jersey-front-v2.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0, { timeout: 30_000 });
  await act(page, "Submit Rev 2 to Incharge", /Rev 2 sent/);
  await logout(page);

  // Incharge approves → Admin sends to customer.
  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await chatMove(page, /^💬 Admin/, "Rev 2 looks good.", "Approve · send to Admin", /Rev 2 sent to Admin/);
  await logout(page);
  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  await expect(page.getByText("Ready for review · Rev 2").first()).toBeVisible();
  await expect(page.getByText("1 time")).toBeVisible();
  // Admin sends the mockup by forwarding the approved revision's pictures to the customer (no separate button).
  await tab(page, INCHARGE_TAB);
  await page.getByRole("region", { name: "Chats" }).getByRole("button", { name: "Message options" }).last().click();
  await page.getByRole("menuitem", { name: "↪ Forward" }).click();
  const fwd = page.getByRole("dialog", { name: "Forward" });
  await fwd.getByRole("radio", { name: /Workflow FC/ }).check();
  await expect(fwd.getByText(/sends Rev 2 to the customer for approval/)).toBeVisible();
  await fwd.getByLabel("Message (optional)").fill("Here is your mockup.");
  await fwd.getByRole("button", { name: "↪ Forward" }).click();
  await expect(page.getByRole("status")).toHaveText(/Forwarded to/);
  await logout(page);

  // Customer approves.
  await customerLogin(page, email);
  await page.goto(`/portal/mockup/${code}`);
  await expect(page.getByRole("heading", { name: "Your mockup is ready" })).toBeVisible();
  await expect(page.getByText("jersey-front-v2.png")).toBeVisible();
  // Only two buttons in the chat while the mockup waits; Approve needs no note.
  const custChat = page.getByRole("region", { name: "Conversation with J&S" });
  await expect(custChat.getByRole("textbox")).toHaveCount(0);
  await expect(custChat.getByRole("button", { name: "Request changes" })).toBeVisible();
  await act(page, "✓ Approve mockup", /approved/);
  await expect(page.getByText("Mockup approved")).toBeVisible();
  await expect(page.getByText("Approved").first()).toBeVisible();
});

test("admin messages the customer; customer replies; admin answers", async ({ page }) => {
  test.setTimeout(180_000);
  const email = `${PREFIX}-wq-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Question FC`);
  const code = await createMockupRequest(email, `${PREFIX} Q kit`);
  const admin = `${PREFIX}-wqa-${stamp()}`;
  await createStaff(admin, ["admin"]);

  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  // Admin writes to the customer in the conversation (only "Send").
  await tab(page, /Question FC/);
  const staffChat = page.getByRole("region", { name: "Conversation" });
  await expect(staffChat.getByRole("button", { name: "Send & wait for customer" })).toHaveCount(0);
  await staffChat.getByLabel("Message to customer").fill("Please send the sponsor logo as a vector file.");
  await act(page, "Send", /Message sent to customer/);
  await logout(page);

  await customerLogin(page, email);
  await page.goto(`/portal/mockup/${code}`);
  const chat = page.getByRole("region", { name: "Conversation with J&S" });
  await expect(chat.getByText("Please send the sponsor logo as a vector file.")).toBeVisible();
  await chat.getByLabel("Message").fill("Attached, thanks.");
  await chat.locator('input[type="file"]').setInputFiles({ name: "sponsor.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(chat.getByTitle("sponsor.png")).toBeVisible();
  await expect(chat.getByText("uploading files")).toHaveCount(0, { timeout: 30_000 });
  await chat.getByLabel("Message").press("Control+Enter");
  await expect(page.getByRole("status")).toHaveText(/Message sent/);
  await expect(chat.getByText("Attached, thanks.")).toBeVisible();
  await expect(chat.getByRole("button", { name: /sponsor\.png/ })).toBeVisible();
  await expect(chat.getByText("Waiting for J&S reply")).toHaveCount(0);
  await logout(page);

  await staffLogin(page, admin);
  await page.goto("/app/inbox");
  await expect(page.getByText("Customer message").first()).toBeVisible();
  await page.getByRole("cell", { name: code, exact: true }).click();
  const chat2 = page.getByRole("region", { name: "Conversation" });
  await expect(chat2.getByText("The customer asked something above", { exact: false })).toBeVisible();
  await expect(chat2.getByText("Attached, thanks.")).toBeVisible();
  await expect(chat2.getByRole("button", { name: /sponsor\.png/ })).toBeVisible();
  await chat2.getByLabel("Message to customer").fill("Yes, send it over.");
  await act(page, "Send", /Message sent to customer/);
  await expect(chat2.getByText("The customer asked something above", { exact: false })).toHaveCount(0);

  // Admin forwards with a note; the Incharge sees only that note and the action box, never the customer chat.
  await chatMove(page, INCHARGE_TAB, "Use the vector logo from the customer.", "Send to Mockup Incharge", new RegExp(`${code} sent to Mockup Incharge`));
  await logout(page);
  const inch = `${PREFIX}-wqi-${stamp()}`;
  await createStaff(inch, ["incharge"], "mockup");
  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  // The forward note shows in the Incharge's chat with Admin; the customer chat is not there at all.
  const withAdmin = page.getByRole("region", { name: "Chat with Admin" });
  await expect(withAdmin).toContainText("Use the vector logo from the customer.");
  await expect(page.getByRole("region", { name: "Conversation" })).toHaveCount(0);
  await expect(page.getByText("Attached, thanks.")).toHaveCount(0);
  // The Incharge asks Admin in that chat; Admin gets it in their own "Chat with Mockup Incharge" box.
  await withAdmin.getByLabel("Message · Chat with Admin").fill("Which red, 123455 or 456789?");
  await act(page, "Send", /Message sent/);
  await logout(page);
  await staffLogin(page, admin);
  await open(page, "/app/mockups", code);
  await tab(page, INCHARGE_TAB);
  await expect(page.getByRole("region", { name: "Chat with Mockup Incharge" })).toContainText("Which red, 123455 or 456789?");
});
