/**
 * Dummy test prints for Camera (owner 2026-12-01: "test print page me entries dalna, ta k me test kr skun"):
 * 5 orders OR-9301-1 … OR-9305-1 titled "DUMMY Camera …", copied from OR-1690-1, sitting with Camera
 * (at = camera, test print ready), as if Cutting had just sent the printed sample. The last one was sent back
 * by the Filing Incharge for new photos ("↩ Photos again").
 * Run: npx tsx --tsconfig tsconfig.json scripts/seed-dummy-camera.mts        (add)
 *      npx tsx --tsconfig tsconfig.json scripts/seed-dummy-camera.mts clean  (remove them)
 */
process.loadEnvFile(".env.local");
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);

const clean = async () => {
  const r = await sql`delete from request where code like 'OR-930_-1' and title like 'DUMMY Camera %' returning code`;
  console.log(`removed ${r.length} orders`);
};
if (process.argv[2] === "clean") { await clean(); process.exit(0); }
await clean();

const [base] = await sql`select row_to_json(r) j from request r where code = 'OR-1690-1'`;
const [baseItem] = await sql`select row_to_json(i) j from request_item i join request r on r.id = i.request_id where r.code = 'OR-1690-1'`;
const customers = await sql`select id from customer where club_name like 'DUMMY %' order by club_name limit 5`;
const ago = (h: number) => new Date(Date.now() - h * 3600000).toISOString();

const KINDS = ["Home Kit", "Away Kit", "Training Kit", "Third Kit", "Goalkeeper Kit"];
let n = 9300;
for (const [i, kit] of KINDS.entries()) {
  const id = randomUUID(), code = `OR-${++n}-1`, again = i === KINDS.length - 1;
  const r = { ...base.j, id, code, title: `DUMMY Camera ${kit}${again ? " · photos again" : ""}`,
    customer_id: customers[i % customers.length]?.id ?? base.j.customer_id, at: "camera", test_print: "ready", rush: false,
    group_code: null, hold_item_id: null, submitted_at: ago(72 + i * 5), updated_at: ago(i + 1) };
  await sql`insert into request select * from json_populate_record(null::request, ${JSON.stringify(r)}::json)`;
  const it = { ...baseItem.j, id: randomUUID(), request_id: id };
  await sql`insert into request_item select * from json_populate_record(null::request_item, ${JSON.stringify(it)}::json)`;
  // What Cutting writes when a test print is done (workflow.ts: complete → testPrintReturn + TP_AT_CAMERA).
  const sent = ago(i + 2);
  await sql`insert into request_history (request_id, at, from_label, to_label, action, kind) values
    (${id}, ${sent}, 'Cutting', 'Camera', 'Test print done', 'tp_done'),
    (${id}, ${sent}, 'Cutting', 'Filing Incharge', 'Test print with Camera for photos', 'tp_at_camera')`;
  if (again) {
    await sql`insert into request_history (request_id, at, from_label, to_label, action, kind, note) values
      (${id}, ${ago(1)}, 'Filing Incharge', 'Camera', 'Sent back', 'sent_back', 'TEST: the photos are blurry, take them in daylight')`;
  }
}
console.log(`added ${n - 9300} orders (OR-9301-1 … OR-${n}-1) with Camera`);
process.exit(0);
