import { expect, test, type Page } from "@playwright/test";
import { ADMIN_SECTIONS, CUSTOMER_TABS, navFor, PORTAL_TABS } from "../../src/lib/domain/nav";
import { STAGES, type Department, type Role } from "../../src/lib/domain/roles";
import { cleanup, createCustomerAccount, createStaff, customerLogin, PREFIX, staffLogin } from "./fixtures/users";

/**
 * Every page of every account fits the screen on a phone, a tablet, a laptop and a desktop (owner 2026-11-26): the
 * page itself never scrolls sideways (wide tables scroll inside their own box). On a phone, a list's side panel opens
 * over the whole screen from the top.
 */
test.afterAll(cleanup);

const SIZES = [
  { name: "phone", width: 360, height: 780 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "tablet-landscape", width: 1024, height: 768 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "desktop", width: 1536, height: 864 },
];

/** How far the page runs past the screen, and the outermost elements that make it. */
const overflow = (page: Page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const extra = document.documentElement.scrollWidth - vw;
  const culprits: string[] = [];
  if (extra > 1) {
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.right <= vw + 1) continue;
      // Inside a box that scrolls or clips sideways: not the page's problem.
      let p = el.parentElement, clipped = false;
      while (p && p !== document.body) {
        if (getComputedStyle(p).overflowX !== "visible") { clipped = true; break; }
        p = p.parentElement;
      }
      if (clipped || getComputedStyle(el).position === "fixed") continue;
      culprits.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 110)} → ${Math.round(r.right)}px`);
      if (culprits.length >= 4) break;
    }
  }
  return { extra, culprits };
});

/** Opens the first row of the page's list and checks its panel covers the screen from the top. */
async function panelProblem(page: Page): Promise<string | null> {
  try {
    const row = page.locator("main tbody tr[tabindex]").first();
    if (!(await row.isVisible())) return null;
    const before = page.url();
    await row.click({ timeout: 5_000 });
    // Some lists open a page of their own (Administration → Customers), not a panel: wait for either.
    for (let t = 0; t < 30 && page.url() === before && !(await page.locator("main aside").first().isVisible()); t++) await page.waitForTimeout(100);
    if (page.url() !== before) return null;
    await page.waitForTimeout(300);
    const box = await page.locator("main aside").first().boundingBox({ timeout: 3_000 }).catch(() => null);
    const vp = page.viewportSize()!;
    const bad = !box ? "panel did not open" : box.y > 2 || box.height < vp.height - 4 || box.width < vp.width - 4
      ? `panel at y=${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)}` : null;
    await page.keyboard.press("Escape").catch(() => {});
    return bad;
  } catch (e) {
    return `panel check failed: ${String(e).slice(0, 120)}`;
  }
}

/**
 * Each page is opened once, then the window is resized through every size (the layout is CSS, so it follows). Every
 * problem is printed as soon as it is found.
 */
async function audit(page: Page, paths: string[], who: string) {
  const bad: string[] = [];
  const note = (x: string) => { bad.push(x); console.log(`RESP ${who} ${x}`); };
  for (const path of paths) {
    await page.setViewportSize(SIZES[SIZES.length - 1]);
    const res = await page.goto(path).catch(() => null);
    if (!res || res.status() >= 400) { note(`${path}: did not open`); continue; }
    // The app keeps a live connection open, so the network never goes quiet: wait for the page itself.
    await page.locator("main").first().waitFor({ timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(1200);
    for (const size of [...SIZES].reverse()) {
      await page.setViewportSize(size);
      await page.waitForTimeout(350);
      const { extra, culprits } = await overflow(page);
      if (extra > 1) note(`${size.name} ${size.width}px ${path}: +${extra}px | ${culprits.join(" | ")}`);
    }
    // Phone: as on a desktop, a list's box ends at the bottom of the screen, long or short, so its side scroll bar is
    // always in sight (owner 2026-11-26).
    const off = await page.evaluate(() => {
      const box = document.querySelector<HTMLElement>("main [data-fill]");
      if (!box) return null;
      const d = Math.round(box.getBoundingClientRect().bottom - innerHeight);
      return Math.abs(d) > 8 ? d : null;
    });
    if (off) note(`phone ${path}: list box ends ${Math.abs(off)}px ${off > 0 ? "below" : "above"} the bottom of the screen`);
    // Last size is the phone: open a row's panel.
    const p = await panelProblem(page);
    if (p) note(`phone ${path}: ${p}`);
  }
  console.log(`RESP ${who} done: ${paths.length} pages, ${bad.length} problems`);
  return bad;
}

const STAFF: [Role, Department | null][] = [
  ["admin", null], ["incharge", "mockup"], ["incharge", "filing"], ["designer", "mockup"], ["designer", "filing"],
  ["checker", "filing"], ["camera", null], ["shipment_photos", null], ...STAGES.map((s) => [s, null] as [Role, null]),
];

let customerId = "";
test.beforeAll(async () => {
  customerId = await createCustomerAccount(`${PREFIX}-resp-${Date.now()}@example.com`, `${PREFIX} Resp Club`);
});

for (const [role, dep] of STAFF) {
  {
    const who = `${role}${dep ? `(${dep})` : ""}`;
    test(`${who}: every page fits every screen`, async ({ page }) => {
      test.setTimeout(1_200_000);
      const username = `${PREFIX}-r-${role.slice(0, 6)}-${dep?.[0] ?? "x"}-${Date.now() % 1e6}`;
      await createStaff(username, [role], dep);
      await staffLogin(page, username);
      const paths = navFor(role, dep).map((n) => `/app/${n.page}`);
      if (role === "admin") {
        paths.push("/app/new-order", ...ADMIN_SECTIONS.map((s) => `/app/administration/${s.section}`),
          ...CUSTOMER_TABS.map((t) => `/app/administration/customers/${customerId}/${t.tab}`));
      }
      const bad = await audit(page, paths, who);
      expect(bad, bad.join("\n")).toEqual([]);
    });
  }
}

{
  test("customer: every portal page fits every screen", async ({ page }) => {
    test.setTimeout(600_000);
    const email = `${PREFIX}-rc-${Date.now()}@example.com`;
    await createCustomerAccount(email, `${PREFIX} Resp Customer`);
    await customerLogin(page, email);
    const bad = await audit(page, PORTAL_TABS.map((t) => `/portal/${t.tab}`), "customer");
    expect(bad, bad.join("\n")).toEqual([]);
  });
}
