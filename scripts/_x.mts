import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);
console.log(await sql`select distinct part from shortfall limit 20`);
console.log(await sql`select kind, from_label, to_label, count(*)::int from request_history where from_label in ('Transfer','Cutting') group by 1,2,3 limit 20`);
console.log(await sql`select from_label, to_label, action, count(*)::int from shortfall_history where from_label in ('Transfer','Cutting') group by 1,2,3 limit 20`);
console.log(await sql`select at, count(*)::int from request where type='order' group by at`);
