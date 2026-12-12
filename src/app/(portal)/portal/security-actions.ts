"use server";

import { eq } from "drizzle-orm";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { refresh } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { requireCustomer } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { failureKey, loginLocked, nextFailure } from "@/lib/domain/auth-rules";

/**
 * The customer's Settings → Login & security (owner 2026-12-11): change the password. Every action checks the
 * signed-in customer first. (A list of signed-in devices was tried and removed: owner wants it later, for Admin.)
 */
export type SecurityState = { error?: string; saved?: boolean; field?: "current" | "next" | "confirm" };

const TOO_MANY = "Too many wrong passwords. Please wait 15 minutes and try again.";
const PASSWORD = z.string().min(8, "Use at least 8 characters.").max(128, "Use at most 128 characters.");

async function failuresOf(key: string) {
  return (await db().query.rateLimit.findFirst({ where: eq(schema.rateLimit.key, key) })) ?? null;
}

/** Change the password: the current one is checked, wrong guesses are limited like the login (5 per 15 minutes). */
export async function changePasswordAction(_: SecurityState, form: FormData): Promise<SecurityState> {
  const { user } = await requireCustomer();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const signOutOthers = form.get("signOutOthers") === "on";
  if (!current) return { error: "Enter your current password.", field: "current" };
  const ok = PASSWORD.safeParse(next);
  if (!ok.success) return { error: ok.error.issues[0].message, field: "next" };
  if (next === current) return { error: "The new password must be different from the current one.", field: "next" };
  if (next !== confirm) return { error: "The two new passwords don't match.", field: "confirm" };

  const key = failureKey("/change-password", user.id);
  if (loginLocked(await failuresOf(key), Date.now())) return { error: TOO_MANY, field: "current" };
  try {
    await auth().api.changePassword({
      body: { currentPassword: current, newPassword: next, revokeOtherSessions: signOutOthers },
      headers: await headers(),
    });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    if (/invalid password/i.test(e.body?.message ?? "") || e.statusCode === 400 || e.statusCode === 401) {
      const n = nextFailure(await failuresOf(key), Date.now());
      await db().insert(schema.rateLimit).values({ id: key, key, ...n })
        .onConflictDoUpdate({ target: schema.rateLimit.key, set: n });
      return { error: "Your current password is not right.", field: "current" };
    }
    return { error: e.body?.message ?? "The password could not be changed. Please try again." };
  }
  await db().delete(schema.rateLimit).where(eq(schema.rateLimit.key, key));
  refresh();
  return { saved: true };
}
