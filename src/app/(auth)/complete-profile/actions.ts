"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { getUser } from "@/lib/auth/guards";
import { createCustomer } from "@/lib/customers/create-customer";
import { db, schema } from "@/lib/db/client";
import { normalizePhone } from "@/lib/domain/phone";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

export type ProfileState = { error?: string; saved?: boolean };

const Profile = z.object({
  clubName: z.string().trim().min(2, "Enter your club or company name.").max(120),
  contactName: z.string().trim().min(2, "Enter your name.").max(120),
  phone: z.string().trim().min(1, "Enter your phone / WhatsApp number."),
});

function parse(form: FormData) {
  const parsed = Profile.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message } as const;
  const phone = normalizePhone(parsed.data.phone);
  if (!phone) return { error: "Enter a valid phone / WhatsApp number. Outside Pakistan, start with + and your country code." } as const;
  return { clubName: parsed.data.clubName, contactName: parsed.data.contactName, phone } as const;
}

/** One-time profile step for customers who signed up with Google. */
export async function completeProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const u = await getUser();
  if (!u || u === "disabled" || u.kind !== "customer") redirect("/login");
  const data = parse(form);
  if ("error" in data) return { error: data.error };
  const existing = await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) });
  if (!existing) await createCustomer(u.id, data.clubName, data.phone, data.contactName);
  redirect("/portal/status");
}

/** Customer edits club name, their own name and phone later from the portal. */
export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const u = await getUser();
  if (!u || u === "disabled" || u.kind !== "customer") redirect("/login");
  const data = parse(form);
  if ("error" in data) return { error: data.error };
  ringAllStaff(); // The club's name shows on staff pages: every staff account saves again (rare, after the response).
  await db().update(schema.customer).set({ clubName: data.clubName, contactName: data.contactName, phone: data.phone })
    .where(eq(schema.customer.userId, u.id));
  // The sidebar's account card shows the new names at once.
  refresh();
  return { saved: true };
}
