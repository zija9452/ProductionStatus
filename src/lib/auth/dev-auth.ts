import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { testUtils, username } from "better-auth/plugins";
import { db, schema } from "@/lib/db/client";
import { env } from "@/lib/env";

/**
 * DEVELOPMENT ONLY: a second Better Auth instance with the test-utils plugin, used by the dev account menu to
 * open a session for any user without a password. Same secret and database, so its cookies work with `auth()`.
 * Never use it outside `process.env.NODE_ENV === "development"`.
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

export function devAuth() {
  if (!isDev()) throw new Error("devAuth is development only");
  instance ??= create();
  return instance;
}
