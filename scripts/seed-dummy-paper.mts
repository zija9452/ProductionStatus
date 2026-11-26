/**
 * Dummy orders for Fabric use / printing paper (owner 2026-11-25: "order dal do dher saray"). 40 order parts
 * OR-9001-1 … OR-9040-1 titled "DUMMY …", on the DUMMY customers, copied from OR-1690-1 (its style and panel sizes),
 * on 8 fabrics (four of them, Micro Mesh 150, Lycra 220, Spandex 180 and Cotton Jersey 170, added here as the owner's customer fabrics; each has orders in Estimate): about a third
 * before Transfer (Estimate; one at Transfer is already printed), the rest through Transfer over the last 45 days
 * (Consumed) with Printing's metres.
 * Run: npx tsx --tsconfig tsconfig.json scripts/seed-dummy-paper.mts        (add)
 *      npx tsx --tsconfig tsconfig.json scripts/seed-dummy-paper.mts clean  (remove them)
 */
process.loadEnvFile(".env.local");
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);

const clean = async () => {
  const r = await sql`delete from request where code like 'OR-90__-1' and title like 'DUMMY %' returning code`;
  const f = await sql`delete from fabric where (name, gsm) in (('Micro Mesh', 150), ('Lycra', 220), ('Spandex', 180), ('Cotton Jersey', 170)) and customer_id = (select customer_id from fabric where name = 'Polyzone' and gsm = 160 limit 1) returning name`;
  console.log(`removed ${r.length} orders, ${f.length} fabrics`);
};
if (process.argv[2] === "clean") { await clean(); process.exit(0); }
await clean();

let seed = 11;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];

const [base] = await sql`select row_to_json(r) j from request r where code = 'OR-1690-1'`;
const [baseItem] = await sql`select row_to_json(i) j from request_item i join request r on r.id = i.request_id where r.code = 'OR-1690-1'`;
const customers = (await sql`select id, club_name from customer where club_name like 'DUMMY %' order by club_name`).map((x) => x.id as string);
const actor = (await sql`select actor_id from request_history where kind = 'stage_completed' and actor_id is not null limit 1`)[0]?.actor_id ?? null;
// Two more fabrics (owner 2026-11-25), the same customer's as Polyzone 160.
const [owner] = await sql`select customer_id from fabric where name = 'Polyzone' and gsm = 160 limit 1`;
for (const [name, gsm] of [["Micro Mesh", 150], ["Lycra", 220], ["Spandex", 180], ["Cotton Jersey", 170]] as const) {
  await sql`insert into fabric (name, gsm, customer_id) values (${name}, ${gsm}, ${owner.customer_id}) on conflict do nothing`;
}
const FABRICS = ["Polyzone 160 GSM", "Polyzone 130 GSM", "Light Mesh 200 GSM", "Dri-fit Mesh 140 GSM", "Micro Mesh 150 GSM", "Lycra 220 GSM", "Spandex 180 GSM", "Cotton Jersey 170 GSM"];
const SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];
const ROLLS = [{ brand: "AMIR", size: "64X400", gsm: "70 GSM", w: 64 }, { brand: "SEEING", size: "60X300", gsm: "50 GSM", w: 60 }];
const EARLY = ["admin", "incharge", "designer", "checker", "printing", "transfer"];
const LATE = ["cutting", "received", "stitching", "finishing", "packing", "done"];
const day = (n: number) => new Date(Date.now() - n * 86400000);

for (let i = 1; i <= 40; i++) {
  const id = randomUUID(), code = `OR-${9000 + i}-1`, used = i > 12 && i <= 30 || i > 35;
  // 5–60 pieces over 2–5 sizes.
  const sizes: Record<string, number> = {};
  for (const s of [...SIZES].sort(() => rnd() - 0.5).slice(0, 2 + Math.floor(rnd() * 4))) sizes[s] = 1 + Math.floor(rnd() * 14);
  const usedDays = 1 + Math.floor(rnd() * 44);
  const submitted = day(used ? usedDays + 3 + Math.floor(rnd() * 5) : Math.floor(rnd() * 10));
  const r = { ...base.j, id, code, title: `DUMMY ${pick(["Home", "Away", "Training", "Third"])} Kit ${i}`, customer_id: pick(customers),
    at: used ? pick(LATE) : i > 30 ? "transfer" : pick(EARLY), submitted_at: submitted.toISOString(), updated_at: new Date().toISOString(), hold_item_id: null };
  await sql`insert into request select * from json_populate_record(null::request, ${JSON.stringify(r)}::json)`;
  // Every fabric has orders in Estimate (owner 2026-11-25: a card each), the others at random.
  const it = { ...baseItem.j, id: randomUUID(), request_id: id, fabric: used ? pick(FABRICS) : FABRICS[i % FABRICS.length], sizes };
  await sql`insert into request_item select * from json_populate_record(null::request_item, ${JSON.stringify(it)}::json)`;
  const printedOnly = !used && r.at === "transfer";
  if (!used && !printedOnly) continue;
  // Printing, then Transfer (its fabric used that day), with what Printing wrote.
  const roll = pick(ROLLS);
  const pcs = Object.values(sizes).reduce((a, b) => a + b, 0);
  const metres = Math.round(pcs * (roll.w === 64 ? 0.95 : 1.0) * (0.95 + rnd() * 0.2) * 10) / 10;
  const sqft = rnd() < 0.2;
  const size = sqft ? String(Math.round((metres * 39.37 * roll.w) / 144)) : String(metres);
  // Printed, and (unless it waits at Transfer) through Transfer the next day.
  const steps = [["printing", "Printing", "Transfer", day(usedDays + 1)], ["transfer", "Transfer", "Cutting", day(usedDays)]] as const;
  for (const [stage, from, to, at] of printedOnly ? steps.slice(0, 1) : steps) {
    await sql`insert into request_history (id, request_id, at, from_label, to_label, action, note, rev, actor_id, kind, data)
      values (${randomUUID()}, ${id}, ${at.toISOString()}, ${from}, ${to}, ${`${from} completed`}, ${stage === "printing" ? `${roll.brand} · ${roll.size} · ${size} ${sqft ? "sq ft" : "m"}` : ""}, 1, ${actor}, 'stage_completed', ${JSON.stringify({ stage })}::jsonb)`;
  }
  const run = (test: boolean, s: string, unit: string) => sql`insert into print_run (request_id, machine, machine_nos, operator, print_size, size_unit, ink, paper_brand, paper_size, paper_gsm, test_print, actor_id, at)
    values (${id}, 'Mimaki 2-Head', '{2}', 'OWAIS', ${s}, ${unit}, 'SHAHID (CMYK)', ${roll.brand}, ${roll.size}, ${roll.gsm}, ${test}, ${actor}, ${day(usedDays + 1).toISOString()})`;
  if (rnd() < 0.3) await run(true, "0.5", "m"); // a test print: not counted
  await run(false, size, sqft ? "sqft" : "m");
}
console.log("added 40: OR-9001-1 … OR-9040-1, fabrics Micro Mesh 150, Lycra 220, Spandex 180, Cotton Jersey 170");
process.exit(0);
