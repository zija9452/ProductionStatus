/**
 * Spec 018 one-time fill (FR-012): copies the sizes and saves the paper / fabric figures of every order part already
 * through Printing / Transfer / Cutting, from today's style sizes. Safe to run again (nothing changes the second time).
 *   npx tsx --env-file=.env.local scripts/lock-order-material.mts
 */
import { consumedPage, lockAllOrders } from "@/lib/requests/fabric-use";

const all = { from: "2000-01-01", to: "2100-01-01", codes: "", customerId: "", fabric: "", offset: 0 };
const sum = (p: Awaited<ReturnType<typeof consumedPage>>) => ({
  rows: p.total, kg: Math.round(p.tiles.reduce((a, t) => a + t.kg, 0) * 100) / 100, paperEst: p.paper.est, paperUsed: p.paper.used, unmeasured: p.unmeasured,
});
const before = sum(await consumedPage(all));
const n = await lockAllOrders();
const after = sum(await consumedPage(all));
console.log("order parts settled:", n);
console.log("before:", before);
console.log("after: ", after);
console.log(JSON.stringify(before) === JSON.stringify(after) ? "Totals unchanged." : "TOTALS CHANGED");
process.exit(0);
