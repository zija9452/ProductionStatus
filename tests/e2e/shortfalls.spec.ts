import { expect, test, type Page } from "@playwright/test";
import { cleanup, createApprovedMockup, createCustomerAccount, createOrder, createStaff, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

const stamp = () => Date.now().toString().slice(-6);

async function openOrder(page: Page, user: string, code: string) {
  await staffLogin(page, user);
  await page.getByRole("cell", { name: code, exact: true }).click();
}

test("Cutting reports a shortfall: 4 steps, summary, same piece not offered again", async ({ page }) => {
  test.setTimeout(180_000);
  const email = `${PREFIX}-sf-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Shortfall FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} sf kit`);
  const code = await createOrder(email, mockup, "new", "cutting");
  const s = stamp();
  const cutting = `${PREFIX}-cut-${s}`;
  await createStaff(cutting, ["cutting"]);
  const printer = `${PREFIX}-prn-${s}`;
  await createStaff(printer, ["printing"]);

  await openOrder(page, cutting, code);
  await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
  const create = page.getByRole("button", { name: "Create shortfall" });
  await expect(create).toBeDisabled();

  await page.getByRole("button", { name: "Printing", exact: true }).click();
  await page.getByRole("button", { name: new RegExp(`^${printer}`) }).click();
  await page.getByRole("button", { name: "Jersey", exact: true }).click();
  await page.getByRole("button", { name: /^M 2$/ }).click();
  await page.getByRole("button", { name: "Front", exact: true }).click();
  await expect(page.getByText("Select the pieces · 2 M pieces")).toBeVisible();
  await page.getByRole("button", { name: "ALI" }).click();
  await expect(page.getByLabel("Department")).toHaveValue("printing");
  await expect(page.getByText(`1 piece · Jersey M Front · mistake: Printing (${printer}) → redo at Printing`)).toBeVisible();
  await create.click();
  await expect(page.getByRole("status")).toHaveText(/SF-\d{3} created · 1 pcs sent to Printing/);
  await expect(page.getByText("1 open shortfall · 1 pcs")).toBeVisible();

  // ALI's front is in an open shortfall now; RAZA is still offered, and the back of the same shirt can still be reported.
  await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
  await page.getByRole("button", { name: "Cutting", exact: true }).click();
  await page.getByRole("button", { name: /^M 2$/ }).click();
  await page.getByRole("button", { name: "Front", exact: true }).click();
  await expect(page.getByText("Select the pieces · 1 M pieces")).toBeVisible();
  await expect(page.getByRole("button", { name: "ALI" })).toHaveCount(0);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("button", { name: "07", exact: true })).toBeVisible();
});

test("Shortfall moves from its stage list and merges back at Cutting; Admin sees it merged with the bars", async ({ page }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-sfm-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Merge FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} merge kit`);
  const code = await createOrder(email, mockup, "new", "cutting");
  const s = stamp();
  const [cutting, printer, transfer, admin] = ["cut", "prn", "trf", "adm"].map((k) => `${PREFIX}-${k}m-${s}`);
  await createStaff(cutting, ["cutting"]);
  await createStaff(printer, ["printing"]);
  await createStaff(transfer, ["transfer"]);
  await createStaff(admin, ["admin"]);

  await openOrder(page, cutting, code);
  await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
  await page.getByRole("button", { name: "Printing", exact: true }).click();
  await page.getByRole("button", { name: "Jersey", exact: true }).click();
  await page.getByRole("button", { name: /^M 2$/ }).click();
  await page.getByRole("button", { name: "Front", exact: true }).click();
  await page.getByRole("button", { name: "ALI" }).click();
  await page.getByRole("button", { name: "Create shortfall" }).click();
  const sf = (await page.getByRole("status").textContent())!.match(/SF-\d{3,}/)![0];

  // Printing: the shortfall is in its Shortfalls list with a count; Complete sends it to Transfer.
  await staffLogin(page, printer);
  await expect(page.getByRole("link", { name: /^Shortfalls\s*\d+$/ })).toBeVisible();
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await expect(page.getByText("Pieces to redo")).toBeVisible();
  await page.getByRole("button", { name: "Complete · send to Transfer" }).click();
  await expect(page.getByRole("status")).toHaveText(`${sf} · Complete · send to Transfer`);
  await expect(page.getByRole("cell", { name: sf, exact: true })).toHaveCount(0);

  // Transfer completes it to Cutting, where the order is: it merges.
  await staffLogin(page, transfer);
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await page.getByRole("button", { name: "Complete · send to Cutting" }).click();
  await expect(page.getByRole("cell", { name: sf, exact: true })).toHaveCount(0);

  await staffLogin(page, admin);
  await page.goto("/app/shortfalls");
  await expect(page.getByText("Mistakes by department")).toBeVisible();
  await page.getByRole("button", { name: /^Merged/ }).click();
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await expect(page.getByText(`Merged into ${code}`)).toBeVisible();
  await expect(page.getByRole("cell", { name: `Merged with ${code}` })).toBeVisible();

  // Order detail: Shortfalls field (count · departments), the shortfalls table; orders list: Shortfalls column.
  await page.goto("/app/orders");
  const row = page.getByRole("row").filter({ has: page.getByRole("cell", { name: code, exact: true }) });
  await expect(row.getByRole("cell").nth(10)).toHaveText("1");
  await row.getByRole("cell", { name: code, exact: true }).click();
  await expect(page.getByText("1 · Printing", { exact: true })).toBeVisible();
  await expect(page.getByText("Shortfalls · 1 · 1 pcs")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Jersey M Front · ALI" })).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: sf }).getByText("Merged", { exact: true })).toBeVisible();
});

test("Design shortfall: Filing Incharge assigns, Designer fixes, Incharge sends back then approves to Printing; Admin cancels", async ({ page }) => {
  test.setTimeout(300_000);
  const email = `${PREFIX}-sfd-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Design FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} design kit`);
  const code = await createOrder(email, mockup, "new", "cutting");
  const s = stamp();
  const [cutting, inch, des, admin] = ["cut", "inc", "des", "adm"].map((k) => `${PREFIX}-${k}d-${s}`);
  await createStaff(cutting, ["cutting"]);
  await createStaff(inch, ["incharge"], "filing");
  await createStaff(des, ["designer"], "filing");
  await createStaff(admin, ["admin"]);

  const report = async (part: "Front" | "Back", piece: string) => {
    await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
    await page.getByRole("button", { name: "Designing", exact: true }).click();
    await page.getByRole("button", { name: "Jersey", exact: true }).click();
    await page.getByRole("button", { name: /^M 2$/ }).click();
    await page.getByRole("button", { name: part, exact: true }).click();
    await page.getByRole("button", { name: piece, exact: true }).click();
    await page.getByRole("button", { name: "Create shortfall" }).click();
    return (await page.getByRole("status").textContent())!.match(/SF-\d{3,}/)![0];
  };
  await openOrder(page, cutting, code);
  const sf = await report("Front", "ALI");
  const other = await report("Back", "07");

  await staffLogin(page, inch);
  await expect(page.getByRole("link", { name: /^Shortfalls\s*\d+$/ })).toBeVisible();
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await page.getByLabel("Assign to designer").selectOption({ label: des });
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(`${sf} assigned`);

  await staffLogin(page, des);
  await page.getByRole("link", { name: /Shortfall fixes\s*1/ }).click();
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await page.getByRole("button", { name: "File fixed · send to Incharge" }).click();
  await expect(page.getByRole("cell", { name: sf, exact: true })).toHaveCount(0);

  await staffLogin(page, inch);
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await expect(page.getByText(`${des} fixed the file.`)).toBeVisible();
  await page.getByRole("button", { name: "↩ Back to Designer" }).click();
  await expect(page.getByRole("cell", { name: sf, exact: true })).toHaveCount(0);

  await staffLogin(page, des);
  await page.goto("/app/shortfall-fixes");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await page.getByRole("button", { name: "File fixed · send to Incharge" }).click();
  await staffLogin(page, inch);
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await page.getByRole("button", { name: "✓ Approve · send to Printing" }).click();
  await expect(page.getByRole("status")).toHaveText(`${sf} sent to Printing`);

  // Admin: cancel needs a note.
  await staffLogin(page, admin);
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: other, exact: true }).click();
  await page.getByRole("button", { name: "Cancel shortfall" }).click();
  await expect(page.getByText("Write why the shortfall is cancelled.")).toBeVisible();
  await page.getByLabel("Why cancel this shortfall?").fill("Reported twice");
  await page.getByRole("button", { name: "Cancel shortfall" }).click();
  await expect(page.getByRole("status")).toHaveText(`${other} cancelled`);
  await page.getByRole("button", { name: /^All/ }).click();
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await expect(page.getByText("Approved by Incharge")).toBeVisible();
});

test("Packing cannot dispatch while a shortfall is open; dispatches after it merges", async ({ page }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-sfp-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Packing FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} packing kit`);
  const code = await createOrder(email, mockup, "new", "packing");
  const s = stamp();
  const [packing, finishing] = ["pak", "fin"].map((k) => `${PREFIX}-${k}p-${s}`);
  await createStaff(packing, ["packing"]);
  await createStaff(finishing, ["finishing"]);

  await openOrder(page, packing, code);
  await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
  await page.getByRole("button", { name: "Finishing", exact: true }).click();
  await page.getByRole("button", { name: "Jersey", exact: true }).click();
  await page.getByRole("button", { name: /^M 2$/ }).click();
  await page.getByRole("button", { name: "Front", exact: true }).click();
  await page.getByRole("button", { name: "ALI" }).click();
  await expect(page.getByLabel("Department")).toHaveValue("finishing");
  await page.getByRole("button", { name: "Create shortfall" }).click();
  const sf = (await page.getByRole("status").textContent())!.match(/SF-\d{3,}/)![0];

  await page.getByRole("button", { name: "Complete · mark dispatched" }).click();
  await expect(page.getByText("1 shortfall still open. Dispatch after they merge.")).toBeVisible();

  await staffLogin(page, finishing);
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: sf, exact: true }).click();
  await page.getByRole("button", { name: "Complete · send to Packing" }).click();
  await expect(page.getByRole("cell", { name: sf, exact: true })).toHaveCount(0);

  await openOrder(page, packing, code);
  await expect(page.getByText(/open shortfall/)).toHaveCount(0);
  await page.getByRole("button", { name: "Complete · mark dispatched" }).click();
  await expect(page.getByRole("status")).toHaveText(`${code} · Complete · mark dispatched`);
});

test("Child shortfall: a new mistake on a shortfall takes its pieces and merges back into the parent", async ({ page }) => {
  test.setTimeout(300_000);
  const email = `${PREFIX}-sfc-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Child FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} child kit`);
  const code = await createOrder(email, mockup, "new", "cutting");
  const s = stamp();
  const [cutting, printer, transfer, admin] = ["cut", "prn", "trf", "adm"].map((k) => `${PREFIX}-${k}c-${s}`);
  await createStaff(cutting, ["cutting"]);
  await createStaff(printer, ["printing"]);
  await createStaff(transfer, ["transfer"]);
  await createStaff(admin, ["admin"]);

  // Cutting: 2 pieces (ALI, RAZA) to redo at Printing.
  await openOrder(page, cutting, code);
  await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
  await page.getByRole("button", { name: "Printing", exact: true }).click();
  await page.getByRole("button", { name: "Jersey", exact: true }).click();
  await page.getByRole("button", { name: /^M 2$/ }).click();
  await page.getByRole("button", { name: "Front", exact: true }).click();
  await page.getByRole("button", { name: "ALI" }).click();
  await page.getByRole("button", { name: "RAZA" }).click();
  await page.getByRole("button", { name: "Create shortfall" }).click();
  const parent = (await page.getByRole("status").textContent())!.match(/SF-\d{3,}/)![0];

  // Printing spoils ALI again: a child of the parent, redo at Printing; the parent keeps RAZA.
  await staffLogin(page, printer);
  await page.goto("/app/shortfalls");
  await page.getByRole("cell", { name: parent, exact: true }).click();
  await page.getByRole("button", { name: "⚠ Report shortfall" }).click();
  await page.getByRole("button", { name: "Printing", exact: true }).click();
  await expect(page.getByText(`Jersey M Front · from ${parent}`)).toBeVisible();
  await expect(page.getByText("Select the pieces · 2 M pieces")).toBeVisible();
  await page.getByRole("button", { name: "ALI" }).click();
  await page.getByRole("button", { name: "Create shortfall" }).click();
  await expect(page.getByRole("status")).toHaveText(/SF-\d{3,} created · 1 pcs sent to Printing/);
  const child = (await page.getByRole("status").textContent())!.match(/SF-\d{3,}/)![0];
  await expect(page.getByText("1 pcs", { exact: true })).toBeVisible();
  await expect(page.getByText(`1 pcs moved to ${child}`)).toBeVisible();

  // Parent goes on to Transfer; the child follows and merges into it there.
  await page.getByRole("button", { name: "Complete · send to Transfer" }).click();
  await expect(page.getByRole("cell", { name: parent, exact: true })).toHaveCount(0);
  await page.getByRole("cell", { name: child, exact: true }).click();
  await page.getByRole("button", { name: "Complete · send to Transfer" }).click();
  await expect(page.getByRole("cell", { name: child, exact: true })).toHaveCount(0);

  await staffLogin(page, transfer);
  await page.goto("/app/shortfalls");
  await expect(page.getByRole("cell", { name: child, exact: true })).toHaveCount(0);
  await page.getByRole("cell", { name: parent, exact: true }).click();
  await expect(page.getByText("2 pcs", { exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: `Shortfall ${child} merged` })).toBeVisible();
  await page.getByRole("button", { name: "Complete · send to Cutting" }).click();
  await expect(page.getByRole("cell", { name: parent, exact: true })).toHaveCount(0);

  await staffLogin(page, admin);
  await page.goto("/app/shortfalls");
  await page.getByRole("button", { name: /^Merged/ }).click();
  await page.getByRole("cell", { name: child, exact: true }).click();
  await expect(page.getByRole("cell", { name: `Merged with ${parent}` })).toBeVisible();
});
