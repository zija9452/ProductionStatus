/**
 * Dummy orders to try live tracking (owner 2026-12-01: "koi aesa order jo me test kr skun or status a jaye"):
 * 3 orders OR-9401-1 … OR-9403-1 titled "DUMMY Tracking …", copied from OR-1691-1 (same customer, already dispatched),
 * each with one shipment SH-DUMMY-T1 … T3:
 *   T1 Fedex 231300687629630  ┐ the sandbox answers each with canned data (Delivered or Delayed,
 *   T2 Fedex 123456789012     ┘ not fixed per number)
 *   T3 DHL   1234567890      → no live tracking yet, only the number
 * Click the tracking number to see the status (sandbox keys give FedEx sample data; nothing is saved).
 * Run: npx tsx --tsconfig tsconfig.json scripts/seed-dummy-tracking.mts        (add)
 *      npx tsx --tsconfig tsconfig.json scripts/seed-dummy-tracking.mts clean  (remove them)
 */
process.loadEnvFile(".env.local");
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);

const clean = async () => {
  const s = await sql`delete from shipment where code like 'SH-DUMMY-T%' returning code`;
  const r = await sql`delete from request where code like 'OR-940_-1' and title like 'DUMMY Tracking %' returning code`;
  console.log(`removed ${s.length} shipments, ${r.length} orders`);
};
if (process.argv[2] === "clean") { await clean(); process.exit(0); }
await clean();

const [base] = await sql`select row_to_json(r) j from request r where code = 'OR-1691-1'`;
const [baseItem] = await sql`select row_to_json(i) j from request_item i join request r on r.id = i.request_id where r.code = 'OR-1691-1'`;
if (!base || !baseItem) throw new Error("OR-1691-1 not found");

const CASES = [
  { kit: "FedEx 1", courier: "Fedex", no: "231300687629630" },
  { kit: "FedEx 2", courier: "Fedex", no: "123456789012" },
  { kit: "DHL (no live tracking yet)", courier: "DHL", no: "1234567890" },
];
const today = new Date().toISOString().slice(0, 10);
for (const [i, c] of CASES.entries()) {
  const id = randomUUID(), code = `OR-${9401 + i}-1`;
  const r = { ...base.j, id, code, title: `DUMMY Tracking ${c.kit}`, group_code: null, hold_item_id: null, updated_at: new Date().toISOString() };
  await sql`insert into request select * from json_populate_record(null::request, ${JSON.stringify(r)}::json)`;
  const it = { ...baseItem.j, id: randomUUID(), request_id: id };
  await sql`insert into request_item select * from json_populate_record(null::request_item, ${JSON.stringify(it)}::json)`;
  const [s] = await sql`insert into shipment (code, customer_id, date, courier, tracking_no, box_no, weight)
    values (${`SH-DUMMY-T${i + 1}`}, ${base.j.customer_id}, ${today}, ${c.courier}, ${c.no}, 1, 2.5) returning id`;
  await sql`insert into shipment_item (shipment_id, request_id, qty) values (${s.id}, ${id}, 6)`;
}
console.log(`added ${CASES.length} orders (OR-9401-1 … OR-${9400 + CASES.length}-1) with shipments SH-DUMMY-T1 … T${CASES.length}`);
process.exit(0);
