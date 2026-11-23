import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { testUtils, username } from "better-auth/plugins";
import { db, schema } from "@/lib/db/client";
import { env } from "@/lib/env";

/**
 * DEVELOPMENT ONLY: a second Better Auth instance with the test-utils plugin, used by the dev account menu to
 * open a session for any user without a password. Same secret and database, so its cookies work with `auth()`.
 * Only in `next dev`, or on a test deploy for a browser unlocked with TEST_SWITCH_KEY (`devAllowed`).
 */
let instance: ReturnType<typeof create> | undefined;

function create() {
  const e = env();
  return betterAuth({
    secret: e.BETTER_AUTH_SECRET,
    baseURL: e.BETTER_AUTH_URL,
    database: drizzleAdapter(db(), { provider: "pg", schema }),
    plugins: [username(), testUtils()],
  });
}

export const isDev = () => process.env.NODE_ENV === "development";

/** Cookie that unlocks the dev account menu on a test deploy (set by /dev/unlock?key=<TEST_SWITCH_KEY>). */
export const DEV_KEY_COOKIE = "dev_key";

/** Test deploy (owner 2026-11-23): the dev menu works there too, but only when TEST_SWITCH_KEY is set. */
export const testSwitchKey = () => (process.env.TEST_SWITCH_KEY?.length ?? 0) >= 16 ? process.env.TEST_SWITCH_KEY! : null;

/** `next dev`, or a browser that opened /dev/unlock with the right TEST_SWITCH_KEY. */
export async function devAllowed(): Promise<boolean> {
  if (isDev()) return true;
  const key = testSwitchKey();
  if (!key) return false;
  const { cookies } = await import("next/headers");
  return (await cookies()).get(DEV_KEY_COOKIE)?.value === key;
}

export function devAuth() {
  if (!isDev() && !testSwitchKey()) throw new Error("devAuth is development only");
  instance ??= create();
  return instance;
}
