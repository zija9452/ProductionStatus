/**
 * Seeds the categories and fabrics. Safe to run again: existing rows are left as they are.
 * Usage: npm run seed:catalog
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema/index.ts";
import { SEED_CATEGORIES, SEED_FABRICS } from "../src/lib/admin/seed-data.ts";

const db = drizzle(neon(process.env.DATABASE_URL!), { schema });

await db.insert(schema.category)
  .values(SEED_CATEGORIES.map((name, i) => ({ name, sortOrder: i + 1, defaultRoute: "printing" as const })))
  .onConflictDoNothing();
await db.insert(schema.fabric).values(SEED_FABRICS.map((name, i) => ({ name, sortOrder: i + 1 }))).onConflictDoNothing();

console.log("Catalog ready: categories, fabrics.");
