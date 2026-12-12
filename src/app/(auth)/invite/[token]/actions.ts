"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { acceptInvite } from "@/lib/customers/invite";

export type InviteState = { error?: string; field?: "password" | "confirm"; expired?: boolean };

/** The customer chooses a password from their invite link, then is logged straight in. */
export async function acceptInviteAction(_: InviteState, form: FormData): Promise<InviteState> {
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.length < 8) return { error: "Use at least 8 characters.", field: "password" };
  if (password.length > 128) return { error: "Use at most 128 characters.", field: "password" };
  if (password !== confirm) return { error: "The two passwords don't match.", field: "confirm" };
  const email = await acceptInvite(token, password);
  if (!email) return { expired: true, error: "This link has expired or was already used. Ask J&S Sportswear for a new one." };
  try {
    await auth().api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    redirect("/login"); // the password is set; they can log in by hand
  }
  redirect("/portal/status");
}
