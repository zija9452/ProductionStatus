"use server";

import { timingSafeEqual } from "node:crypto";
import { verifyPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { logAdmin } from "@/lib/admin/log";
import { requireStaff, requireSuperAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { safe } from "@/lib/safe-action";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

/**
 * The print-files folder PIN (owner 2026-11-16): a PC's folder (the server, or a USB when the server is down) is picked
 * once; picking or changing it asks this PIN, so only Admin sets it. No PIN set yet = nothing asked.
 */
const KEY = "folder_pin";
// Kept as plain text (owner 2026-11-16: not an important key; Admin sees it in Settings). A PIN saved before that is
// a hash ("salt:key") until Admin saves it again.
const isHash = (v: string) => v.includes(":");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const pinRow = () => db().query.appSetting.findFirst({ where: eq(schema.appSetting.key, KEY) });

/** Is a PIN set (so the folder picker asks it)? */
export async function folderPinNeeded(): Promise<boolean> {
  await requireStaff();
  return !!(await pinRow());
}

/** Checks the PIN before the folder window opens. */
export const checkFolderPin = safe(async function checkFolderPin(pin: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireStaff();
  const row = await pinRow();
  if (!row) return { ok: true };
  const p = z.string().min(1).max(64).safeParse(pin);
  // A wrong PIN waits a little, so guessing is slow.
  const ok = p.success && (isHash(row.value) ? await verifyPassword({ hash: row.value, password: p.data }) : same(row.value, p.data));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return { ok: false, error: "Wrong PIN." };
  }
  return { ok: true };
});

/** The PIN, when it was set and by whom (Administration → Settings). `pin` is null for an old hashed one. */
export async function folderPinInfo(): Promise<{ set: boolean; pin: string | null; at: string | null; by: string | null }> {
  await requireSuperAdmin();
  const row = await pinRow();
  if (!row) return { set: false, pin: null, at: null, by: null };
  const by = row.updatedBy ? (await db().query.user.findFirst({ where: eq(schema.user.id, row.updatedBy), columns: { name: true } }))?.name ?? null : null;
  return { set: true, pin: isHash(row.value) ? null : row.value, at: row.updatedAt.toISOString(), by };
}

/** Admin sets or changes the PIN (4 to 12 digits). */
export const setFolderPin = safe(async function setFolderPin(pin: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const { user } = await requireSuperAdmin();
  const p = z.string().regex(/^\d{4,12}$/, "Use 4 to 12 digits.").safeParse(pin);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const value = p.data;
  ringAllStaff(); // Shown on many pages: every staff account saves its offline copies again (rare, after the response).
  await db().insert(schema.appSetting).values({ key: KEY, value, updatedBy: user.id })
    .onConflictDoUpdate({ target: schema.appSetting.key, set: { value, updatedBy: user.id, updatedAt: new Date() } });
  await logAdmin(user.id, "setting", KEY, "set");
  refresh();
  return { ok: true };
});
