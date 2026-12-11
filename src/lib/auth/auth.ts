import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { after } from "next/server";
import { and, eq, lt } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import {
  customerSignInError, failureKey, isStaffEmail, loginLocked, nextFailure, SESSION_SECONDS, staffSignInError,
  USERNAME_RE,
} from "@/lib/domain/auth-rules";
import { env } from "@/lib/env";
import { cleanupLogs } from "@/lib/maintenance/log-cleanup";
import { sendResetMail, sendVerificationMail } from "./emails";

const SIGN_IN: Record<string, "email" | "username"> = { "/sign-in/email": "email", "/sign-in/username": "username" };

/** Failure counter for one account, kept in the rate_limit table under a "login-fail:" key. */
async function failuresOf(key: string) {
  return (await db().query.rateLimit.findFirst({ where: eq(schema.rateLimit.key, key) })) ?? null;
}

async function findByEmail(email: string) {
  return db().query.user.findFirst({ where: eq(schema.user.email, email.toLowerCase()) });
}

async function providersOf(userId: string) {
  const rows = await db().select({ p: schema.account.providerId }).from(schema.account)
    .where(eq(schema.account.userId, userId));
  return rows.map((r) => r.p);
}

function createAuth() {
  const e = env();
  return betterAuth({
    secret: e.BETTER_AUTH_SECRET,
    baseURL: e.BETTER_AUTH_URL,
    database: drizzleAdapter(db(), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      resetPasswordTokenExpiresIn: 60 * 60,
      // A reset (often because the password leaked) signs out every device; Better Auth leaves them signed in otherwise.
      // A device's signed session cookie (cookieCache) still works for up to 5 minutes.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        if (!isStaffEmail(user.email)) await sendResetMail(user.email, url);
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        if (!isStaffEmail(user.email)) await sendVerificationMail(user.email, url);
      },
    },
    // Google is NOT a trusted provider: it links to an existing account only when Google reports the
    // email as verified (and the local account is verified).
    socialProviders: e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: e.GOOGLE_CLIENT_ID, clientSecret: e.GOOGLE_CLIENT_SECRET } }
      : {},
    account: { accountLinking: { enabled: true } },
    // The session is read from a signed cookie for 5 minutes instead of the database on every request: fewer round
    // trips to Neon (Singapore) and no failure when one slow lookup times out. getUser() still loads the user row
    // fresh, so a disabled account is stopped at once; a session deleted elsewhere ends within 5 minutes.
    // 30 days, renewed once a day while used (owner 2026-11-26): a tablet in use stays signed in, one unused for 30 days
    // signs out. Without these Better Auth renews to 7 days, so lengths were uneven.
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24, cookieCache: { enabled: true, maxAge: 5 * 60 } },
    // Per-IP limits stay loose (a whole office shares one IP); wrong passwords are limited per account below.
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "rateLimit",
      customRules: {
        "/sign-in/email": { window: 60, max: 60 },
        "/sign-in/username": { window: 60, max: 60 },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        const field = SIGN_IN[ctx.path];
        if (field) {
          const f = await failuresOf(failureKey(ctx.path, String(ctx.body?.[field] ?? "")));
          if (loginLocked(f, Date.now())) {
            throw new APIError("TOO_MANY_REQUESTS", { message: "Too many attempts. Please wait 15 minutes and try again." });
          }
        }
        if (ctx.path === "/sign-in/email") {
          const found = await findByEmail(String(ctx.body?.email ?? ""));
          const msg = customerSignInError(found ?? null, found ? await providersOf(found.id) : []);
          if (msg) throw new APIError("FORBIDDEN", { message: msg });
        }
        if (ctx.path === "/sign-in/username") {
          const name = String(ctx.body?.username ?? "").toLowerCase();
          const found = await db().query.user.findFirst({ where: eq(schema.user.username, name) });
          const msg = staffSignInError(found ?? null);
          if (msg) throw new APIError("FORBIDDEN", { message: msg });
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        const field = SIGN_IN[ctx.path];
        if (!field) return;
        const key = failureKey(ctx.path, String(ctx.body?.[field] ?? ""));
        const returned = ctx.context.returned as { statusCode?: number } | undefined;
        const status = returned && typeof returned === "object" ? returned.statusCode : undefined;
        if (status === undefined) {
          await db().delete(schema.rateLimit).where(eq(schema.rateLimit.key, key));
        } else if (status === 401) {
          const next = nextFailure(await failuresOf(key), Date.now());
          await db().insert(schema.rateLimit).values({ id: key, key, ...next })
            .onConflictDoUpdate({ target: schema.rateLimit.key, set: next });
        }
      }),
    },
    databaseHooks: {
      account: {
        create: {
          // Google must never attach itself to a staff or disabled account.
          before: async (account) => {
            if (account.providerId !== "google") return;
            const owner = await db().query.user.findFirst({ where: eq(schema.user.id, account.userId) });
            if (owner && (owner.kind === "staff" || owner.status === "disabled")) return false;
          },
        },
      },
      session: {
        create: {
          before: async (session) => {
            const owner = await db().query.user.findFirst({ where: eq(schema.user.id, session.userId) });
            if (!owner || owner.status === "disabled") return false;
            // Expired sessions are never read again: each login removes the user's old ones, so the table stays small.
            await db().delete(schema.session).where(and(eq(schema.session.userId, owner.id), lt(schema.session.expiresAt, new Date())));
            const expiresAt = new Date(Date.now() + SESSION_SECONDS[owner.kind] * 1000);
            // Every 15 days sessions unused for 15 days are deleted (owner 2026-12-11; the audit log is kept).
            try { after(() => cleanupLogs().catch(() => undefined)); } catch { /* outside a request (scripts) */ }
            return { data: { ...session, expiresAt } };
          },
        },
      },
    },
    plugins: [
      username({ minUsernameLength: 3, maxUsernameLength: 32, usernameValidator: (u) => USERNAME_RE.test(u) }),
      nextCookies(), // must stay last
    ],
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

/** Better Auth server instance, created on first use. */
export function auth() {
  instance ??= createAuth();
  return instance;
}
