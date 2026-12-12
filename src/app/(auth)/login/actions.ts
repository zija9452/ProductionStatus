"use server";

import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { rememberVerifyEmail } from "@/lib/auth/verify-cookie";
import { db, schema } from "@/lib/db/client";
import { defaultPage } from "@/lib/domain/nav";
import type { Role } from "@/lib/domain/roles";
import { ACTIVE_ROLE_COOKIE } from "@/lib/auth/guards";

/**
 * A form's answer (owner 2026-11-25): the message, the box it is about (shown under that box), and what was typed
 * (never the password), so the form is not emptied after a mistake.
 */
export type FormState = { error?: string; field?: string; values?: Record<string, string> };


/** Maps a Better Auth error to the message shown on the login forms. */
function loginError(e: APIError) {
  if (e.statusCode === 429) return "Too many attempts. Please wait 15 minutes and try again.";
  return e.body?.message ?? "Invalid email or password.";
}

/** Customer email/password login; works before JavaScript loads (progressive enhancement). */
export async function logInAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { email };
  if (!email) return { error: "Enter your email.", field: "email", values };
  if (!password) return { error: "Enter your password.", field: "password", values };
  try {
    await auth().api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    if (e.statusCode === 403 && /verif/i.test(e.body?.message ?? "")) {
      await rememberVerifyEmail(email);
      redirect("/verify-email");
    }
    return { error: loginError(e), values };
  }
  redirect("/portal/status");
}

/** Staff username login; works before JavaScript loads. */
export async function staffLogInAction(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  try {
    await auth().api.signInUsername({ body: { username, password }, headers: await headers() });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    return { error: e.statusCode === 401 ? "Invalid username or password" : loginError(e) };
  }
  const u = await db().query.user.findFirst({ where: eq(schema.user.username, username) });
  const chosen = (await cookies()).get(ACTIVE_ROLE_COOKIE)?.value as Role | undefined;
  const role = u && chosen && u.roles.includes(chosen) ? chosen : u?.roles[0];
  redirect(u && role ? defaultPage(role, u.department) : "/app");
}
