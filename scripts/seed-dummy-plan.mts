/**
 * Dummy orders for the Shipment plan (owner 2026-11-28: "sb k 10++"): 12 order parts for each DUMMY customer,
 * OR-9101-1 … OR-9220-1 titled "DUMMY Plan …", copied from OR-1690-1 (its style), so every customer has orders in
 * every section: 2 Rush (deadline within 3 days), 3 Deadline (test print, on confirmation, past with a confirmation), 4 after approval (test print, confirmation,
 * order date, one partly shipped in a TEST box), 3 Remaining (new, test print waiting, test print just approved).
 * Run: npx tsx --tsconfig tsconfig.json scripts/seed-dummy-plan.mts        (add)
 *      npx tsx --tsconfig tsconfig.json scripts/seed-dummy-plan.mts clean  (remove them and the TEST boxes)
 */
process.loadEnvFile(".env.local");
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);

const clean = async () => {
  await sql`delete from shipment_item where shipment_id in (select id from shipment where code like 'SH-TEST-%')`;
  const s = await sql`delete from shipment where code like 'SH-TEST-%' returning code`;
  const r = await sql`delete from request where (code like 'OR-91__-1' or code like 'OR-92__-1') and title like 'DUMMY Plan %' returning code`;
  console.log(`removed ${r.length} orders, ${s.length} TEST boxes`);
};
if (process.argv[2] === "clean") { await clean(); process.exit(0); }
await clean();

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];

const [base] = await sql`select row_to_json(r) j from request r where code = 'OR-1690-1'`;
const [baseItem] = await sql`select row_to_json(i) j from request_item i join request r on r.id = i.request_id where r.code = 'OR-1690-1'`;
const customers = await sql`select id, club_name from customer where club_name like 'DUMMY %' order by club_name`;
const FABRICS = ["Polyzone 160 GSM", "Polyzone 130 GSM", "Light Mesh 200 GSM", "Micro Mesh 150 GSM", "Lycra 220 GSM", "Spandex 180 GSM", "Cotton Jersey 170 GSM", "Dri-fit Mesh 140 GSM"];
const SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];
const STAGES = ["printing", "transfer", "cutting", "stitching", "finishing", "packing"];
const at = (days: number) => new Date(Date.now() + days * 86400000);
const ymd = (days: number) => at(days).toISOString().slice(0, 10);

type Kind = { label: string; rush?: boolean; deadline: number; age: number; tp?: "approved" | "customer"; tpDaysAgo?: number; conf?: "open" | number; partial?: boolean };
// Real-looking dates (owner 2026-11-28): a rush order's deadline is near; every deadline order says when it was approved.
const KINDS: Kind[] = [
  { label: "Rush", rush: true, deadline: 3, age: 4 },
  { label: "Rush · confirmation", rush: true, deadline: 1, age: 9, conf: 5 },
  { label: "Deadline 3 days · test print", deadline: 3, age: 20, tp: "approved", tpDaysAgo: 9 },
  { label: "Deadline 2 days · on confirmation", deadline: 2, age: 6, conf: "open" },
  { label: "Deadline past · confirmation", deadline: -2, age: 25, conf: 2 },
  { label: "Test print approved 12 days ago", deadline: 25, age: 20, tp: "approved", tpDaysAgo: 12 },
  { label: "Confirmation 10 days ago", deadline: 25, age: 18, conf: 10 },
  { label: "Order 15 days old", deadline: 25, age: 15 },
  { label: "Partly shipped", deadline: 25, age: 22, partial: true },
  { label: "New order", deadline: 25, age: 2 },
  { label: "Test print waiting", deadline: 25, age: 10, tp: "customer" },
  { label: "Test print approved 3 days ago", deadline: 25, age: 12, tp: "approved", tpDaysAgo: 3 },
];

let n = 9100, boxes = 0;
for (const c of customers) {
  for (const k of KINDS) {
    const id = randomUUID(), code = `OR-${++n}-1`;
    const sizes: Record<string, number> = {};
    for (const s of [...SIZES].sort(() => rnd() - 0.5).slice(0, 2 + Math.floor(rnd() * 4))) sizes[s] = 2 + Math.floor(rnd() * 12);
    const r = { ...base.j, id, code, title: `DUMMY Plan ${pick(["Home", "Away", "Training", "Third"])} Kit · ${k.label}`, customer_id: c.id,
      at: k.partial ? "packing" : pick(STAGES), rush: !!k.rush, needed_by: ymd(k.deadline), test_print: k.tp ?? "none",
      submitted_at: at(-k.age).toISOString(), updated_at: new Date().toISOString(), hold_item_id: null };
    await sql`insert into request select * from json_populate_record(null::request, ${JSON.stringify(r)}::json)`;
    const it = { ...baseItem.j, id: randomUUID(), request_id: id, fabric: pick(FABRICS), sizes };
    await sql`insert into request_item select * from json_populate_record(null::request_item, ${JSON.stringify(it)}::json)`;
    if (k.tp === "approved") {
      await sql`insert into request_history (request_id, at, from_label, to_label, action, kind) values (${id}, ${at(-k.tpDaysAgo!).toISOString()}, 'Customer', 'Admin', 'Test print approved', 'tp_approved')`;
    }
    if (k.conf !== undefined) {
      const day = k.conf === "open" ? null : at(-k.conf).toISOString();
      await sql`insert into confirmation (request_id, scope, question, holder, status, answer, answered_at, closed_at)
        values (${id}, 'whole', 'TEST: is the name spelling right?', 'admin', ${k.conf === "open" ? "open" : "confirmed"}, ${day ? "Yes, go ahead" : ""}, ${day}, ${day})`;
    }
    if (k.partial) {
      const pcs = Object.values(sizes).reduce((a, b) => a + b, 0);
      const [s] = await sql`insert into shipment (code, customer_id, date, courier, tracking_no, box_no, weight)
        values (${`SH-TEST-${++boxes}`}, ${c.id}, ${ymd(-1)}, 'TEST', 'TEST', 1, 1) returning id`;
      await sql`insert into shipment_item (shipment_id, request_id, qty, partial) values (${s.id}, ${id}, ${Math.max(1, Math.floor(pcs / 3))}, true)`;
    }
  }
}
console.log(`added ${n - 9100} orders (OR-9101-1 … OR-${n}-1) for ${customers.length} customers, ${boxes} TEST boxes`);
process.exit(0);
