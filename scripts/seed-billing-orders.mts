/**
 * Test orders for Billing (owner 2026-12-10: "bht saray order … not invoiced me … jin k price hon wo fabric"):
 * orders for "ss sports" made through the app's own createOrder (as Admin's "+ Add Order"), so each gets its real
 * price summary. Only fabrics with a price for that article are used; when both articles of a mockup share a fabric
 * with a kit price, the order is a kit. Sizes and Qty vary; 2XL/3XL use their size prices.
 * Run: npx tsx --import ./scripts/stubs/register.mjs --tsconfig tsconfig.json scripts/seed-billing-orders.mts [count]       (dry run)
 *      npx tsx --import ./scripts/stubs/register.mjs --tsconfig tsconfig.json scripts/seed-billing-orders.mts [count] save  (makes them)
 * (The stub stands in for Next's cache calls, which only work inside the app.)
 */
process.loadEnvFile(".env.local");
import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";

const { db, schema } = await import("@/lib/db/client");
const { approvedMockups } = await import("@/lib/requests/queries");
const { createOrder } = await import("@/lib/requests/create-order");

const COUNT = Number(process.argv[2]) || 25;
const SAVE = process.argv.includes("save");
const CUSTOMER = "ss sports";

let seed = Number(process.env.SEED) || 11;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

const [cust] = await db().select().from(schema.customer).where(eq(schema.customer.clubName, CUSTOMER));
if (!cust) throw new Error(`No customer "${CUSTOMER}"`);
const [admin] = await db().select({ id: schema.user.id }).from(schema.user).where(sql`'admin' = any(${schema.user.roles})`).limit(1);
if (!admin) throw new Error("No admin user");

// Priced fabrics per article (single), and kit fabrics per pair of articles.
const rows = await db().select().from(schema.priceRow).where(and(eq(schema.priceRow.customerId, cust.id), eq(schema.priceRow.currency, "USD")));
const single = new Map<string, Set<string>>();
const kits: { a: string; b: string; fabric: string }[] = [];
for (const r of rows) {
  if (r.kind === "single" && r.product1Id && r.fabric1) (single.get(r.product1Id) ?? single.set(r.product1Id, new Set()).get(r.product1Id)!).add(r.fabric1);
  if (r.kind === "kit" && r.product1Id && r.product2Id && r.fabric1 && r.fabric1 === r.fabric2) kits.push({ a: r.product1Id, b: r.product2Id, fabric: r.fabric1 });
}

const listed = await approvedMockups(cust.id);
const prodOf = new Map((await db().select({ id: schema.requestItem.id, categoryId: schema.requestItem.categoryId }).from(schema.requestItem)
  .where(sql`${schema.requestItem.id} in ${listed.flatMap((m) => m.categories.map((c) => c.itemId))}`)).map((r) => [r.id, r.categoryId]));
// Only approved articles can be ordered as they are.
const mockups = listed.map((m) => ({ code: m.code, title: m.title,
  items: m.categories.filter((c) => c.status === "approved").map((c) => ({ id: c.itemId, categoryId: prodOf.get(c.itemId) ?? null, categoryName: c.categoryName })) }))
  .filter((m) => m.items.length);
console.log(`Customer ${cust.clubName}; approved mockups: ${mockups.map((m) => `${m.code} (${m.items.map((i) => i.categoryName).join(" + ")})`).join(", ")}`);

const FIRST = ["ALI", "AHMED", "HAMZA", "USMAN", "BILAL", "ZAIN", "SAAD", "OMAR", "HASSAN", "FAHAD", "ASAD", "TALHA", "DANIYAL", "ARHAM", "RAYYAN", "SHAYAN"];
const SIZE_MIX = ["S", "M", "L", "XL", "2XL", "3XL"];
/** A filled sheet like the order form makes: Size, Qty, Back Name, Back Number. */
function sheet(no: number) {
  const n = int(2, 6);
  const used = new Set<string>();
  const rowsOut = Array.from({ length: n }, () => {
    let s = pick(SIZE_MIX); while (used.has(s)) s = pick(SIZE_MIX); used.add(s);
    return { Size: s, Qty: String(int(1, 6)), "Back Name": pick(FIRST), "Back Number": String(int(1, 99)) };
  });
  return { no, mode: "sheet" as const, entry: "form" as const, sheet: { headers: ["Size", "Qty", "Back Name", "Back Number"], rows: rowsOut } };
}

const plans: { mockup: string; fabrics: string[]; kit: boolean }[] = [];
for (let k = 0; k < COUNT; k++) {
  const m = mockups[k % mockups.length];
  const ids = m.items.map((i) => i.categoryId ?? "");
  // Owner 2026-12-10: only fabrics with a price for each article on its own (a kit-only price can't be billed yet);
  // a kit when that same fabric also has a kit price for the pair.
  const both = [...(single.get(ids[0]) ?? [])].filter((f) => ids.every((id) => single.get(id)?.has(f)));
  if (!both.length) { console.log(`skip ${m.code}: no fabric priced for every article`); continue; }
  const fabric = pick(both);
  const useKit = ids.length === 2 && kits.some((x) => x.fabric === fabric && ((x.a === ids[0] && x.b === ids[1]) || (x.a === ids[1] && x.b === ids[0]))) && rnd() < 0.5;
  const fabrics = m.items.map(() => fabric);
  if (fabrics.some((f) => !f)) { console.log(`skip ${m.code}: an article has no priced fabric`); continue; }
  plans.push({ mockup: m.code, fabrics, kit: useKit });
}

let made = 0;
for (const p of plans) {
  const m = mockups.find((x) => x.code === p.mockup)!;
  const d = {
    id: randomUUID(), kind: "new" as const, rush: rnd() < 0.15, notes: "",
    picks: [{
      code: m.code,
      categories: m.items.map((i, idx) => ({ itemId: i.id, categoryName: i.categoryName, fabric: p.fabrics[idx], sheetNo: idx + 1 })),
      // A kit: the shorts match the jerseys size for size (every piece paired, so all at the kit price, none unpriced).
      sheets: p.kit ? (() => { const first = sheet(1); return m.items.map((_, idx) => ({ ...first, no: idx + 1, sheet: { ...first.sheet, rows: first.sheet.rows.map((r) => ({ ...r })) } })); })()
        : m.items.map((_, idx) => sheet(idx + 1)),
    }],
    termsAccepted: true as const,
  };
  const pcs = d.picks[0].sheets.map((s) => s.sheet.rows.reduce((a, r) => a + Number(r.Qty), 0));
  console.log(`${SAVE ? "make" : "plan"}: ${m.code} · ${m.items.map((i, idx) => `${i.categoryName} ${p.fabrics[idx]} ${pcs[idx]} pcs`).join(" + ")}${p.kit ? " · KIT" : ""}${d.rush ? " · rush" : ""}`);
  if (!SAVE) continue;
  const r = await createOrder(d as never, { user: { id: admin.id }, customer: { id: cust.id, folderSlug: cust.folderSlug }, by: "Admin", termsAccepted: true,
    extra: { neededBy: null, compensation: "none", discountType: null, discount: null } });
  if (!r.ok) { console.log(`  ✗ ${r.error}`); continue; }
  made++;
  console.log(`  ✓ ${r.code}`);
}
if (SAVE) {
  const est = await db().select({ code: schema.orderEstimate.orderCode, totals: schema.orderEstimate.totals, unpriced: schema.orderEstimate.unpriced })
    .from(schema.orderEstimate).where(and(eq(schema.orderEstimate.customerId, cust.id), sql`${schema.orderEstimate.invoiceId} is null`));
  console.log(`made ${made}; not invoiced now: ${est.length}; unpriced lines: ${est.reduce((a, e) => a + e.unpriced, 0)}`);
}
process.exit(0);
