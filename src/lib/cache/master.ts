import { cacheLife, cacheTag } from "next/cache";

/**
 * Master lists (machines, print / transfer options, paper, couriers, fabrics, departments) change only when Admin saves
 * them, but every work page reads them. They are cached shared across users and server instances, and Admin's save
 * clears them at once with `updateTag(MASTER_TAG)` (read-your-own-writes). Live work (requests, stages, shortfalls,
 * counts, notifications) is never cached.
 *
 * Rules for a cached list: no cookies / headers / user in it, no signed file URLs (they expire), and every table it
 * reads is in MASTER_TABLES so the guard test makes each writer clear the tag.
 */
export const MASTER_TAG = "master";

/** Tables the cached lists read. tests/unit/master-cache.test.ts checks that every file writing one clears MASTER_TAG. */
export const MASTER_TABLES = ["machine", "printOption", "paperSize", "paperGsm", "courier", "fabric", "customerFabric", "department", "employee"] as const;

/**
 * Admin's save clears the lists at once (updateTag); these times are only a safety net for a write made outside the app
 * (seed script, SQL console) or an action that failed after its write: browsers reuse 1 min, the server reads fresh
 * after 10 min, and an entry is dropped after a day.
 */
export const MASTER_LIFE = { stale: 60, revalidate: 600, expire: 86400 } as const;

/** Call first inside a `"use cache: remote"` function: tags it and sets the master lifetime. */
export function cacheMaster() {
  cacheTag(MASTER_TAG);
  cacheLife(MASTER_LIFE);
}
