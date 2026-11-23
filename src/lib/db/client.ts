import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { drizzle as drizzlePool } from "drizzle-orm/neon-serverless";
import * as schema from "./schema/index.ts";

let instance: NeonHttpDatabase<typeof schema> | undefined;

/**
 * Network errors where the request never reached the database (no DNS, refused, connect timeout), so sending it again
 * cannot run a write twice. Errors after the request was sent are not retried.
 */
const NOT_SENT = new Set(["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "UND_ERR_CONNECT_TIMEOUT", "ENETUNREACH", "EHOSTUNREACH"]);
const notSent = (e: unknown) => {
  const code = (e as { cause?: { code?: string } })?.cause?.code ?? (e as { code?: string })?.code;
  return !!code && NOT_SENT.has(code);
};

/** fetch that tries twice more (after 300 ms, then 1 s) when the connection could not be made (owner 2026-11-03). */
async function retryingFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  for (const wait of [300, 1000]) {
    try {
      return await fetch(input, init);
    } catch (e) {
      if (!notSent(e)) throw e;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  return fetch(input, init);
}

/** Drizzle client over Neon HTTP, created on first use; a dropped connection is retried (see retryingFetch). */
export function db() {
  neonConfig.fetchFunction = retryingFetch;
  instance ??= drizzle(neon(process.env.DATABASE_URL!), { schema });
  return instance;
}

export { schema };

/**
 * Runs `fn` in a real database transaction (Neon over WebSocket). Use for multi-step writes that must all succeed
 * or all fail, e.g. workflow moves with their history rows.
 */
export async function withTx<T>(fn: (tx: Parameters<Parameters<ReturnType<typeof poolDb>["transaction"]>[0]>[0]) => Promise<T>): Promise<T> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
  try {
    // Open the connection first, trying twice more (300 ms, 1 s) when the socket fails to open (owner 2026-11-19: the
    // "Error event" was this). Nothing is written yet, so trying again can never save anything twice.
    for (const wait of [300, 1000, 0]) {
      try { (await pool.connect()).release(); break; } catch (e) {
        if (!wait) throw e;
        await new Promise((r) => setTimeout(r, wait));
      }
    }
    return await poolDb(pool).transaction(fn);
  } finally {
    await pool.end();
  }
}

const poolDb = (pool: Pool) => drizzlePool(pool, { schema });
