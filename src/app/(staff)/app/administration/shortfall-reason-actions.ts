"use server";

import { and, asc, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { logAdmin } from "@/lib/admin/log";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { DEPTS } from "@/lib/domain/shortfall";
import { safe } from "@/lib/safe-action";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

/**
 * Administration → Shortfall reasons (owner 2026-11-18): ready reasons for each mistake department (Designing to
 * Finishing). The report form shows the chosen department's active ones; "Other" lets the user write their own.
 */
const { shortfallReason } = schema;
type Result = { ok: true } | { ok: false; error: string };
export type ShortfallReasonRow = typeof shortfallReason.$inferSelect;

export async function listShortfallReasons(): Promise<ShortfallReasonRow[]> {
  await requireSuperAdmin();
  return db().select().from(shortfallReason).orderBy(asc(shortfallReason.dept), asc(shortfallReason.sortOrder), asc(shortfallReason.text));
}

const Input = z.object({
  id: z.string().uuid().optional(),
  dept: z.enum(DEPTS),
  text: z.string().trim().min(1, "Write the reason.").max(120, "Keep the reason under 120 letters."),
  sortOrder: z.number().int().min(0).max(100000),
  active: z.boolean(),
});

export const saveShortfallReason = safe(async function saveShortfallReason(input: unknown): Promise<Result> {
  const { user } = await requireSuperAdmin();
  ringAllStaff(); // Shown on many pages: every staff account saves its offline copies again (rare, after the response).
  const p = Input.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const { id, ...data } = p.data;
  const same = await db().query.shortfallReason.findFirst({
    where: and(eq(shortfallReason.dept, data.dept), eq(shortfallReason.text, data.text), id ? ne(shortfallReason.id, id) : undefined),
  });
  if (same) return { ok: false, error: `${data.dept} already has this reason.` };
  const [row] = id
    ? await db().update(shortfallReason).set(data).where(eq(shortfallReason.id, id)).returning({ id: shortfallReason.id })
    : await db().insert(shortfallReason).values(data).returning({ id: shortfallReason.id });
  if (!row) return { ok: false, error: "Reason not found." };
  await logAdmin(user.id, "shortfall_reason", row.id, id ? "Updated" : "Created", data);
  refresh();
  return { ok: true };
});

/** Shortfalls that used it keep its text. */
export const deleteShortfallReason = safe(async function deleteShortfallReason(id: string): Promise<Result> {
  const { user } = await requireSuperAdmin();
  ringAllStaff(); // Shown on many pages: every staff account saves its offline copies again (rare, after the response).
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Reason not found." };
  const [row] = await db().delete(shortfallReason).where(eq(shortfallReason.id, id)).returning({ id: shortfallReason.id });
  if (!row) return { ok: false, error: "Reason not found." };
  await logAdmin(user.id, "shortfall_reason", row.id, "Deleted");
  refresh();
  return { ok: true };
});
