"use server";

import { and, asc, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { logAdmin } from "@/lib/admin/log";
import { requireStaff, requireSuperAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { safe } from "@/lib/safe-action";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

/**
 * Administration → Instructions (owner 2026-11-16): the instructions Admin keeps ready, one list for every order; the
 * designer picks an order's ones from it on the artwork (and may write their own there).
 */
const { instructionOption } = schema;
type Result = { ok: true } | { ok: false; error: string };
export type InstructionDept = "general" | "finishing";
export type InstructionRow = typeof instructionOption.$inferSelect;

export async function listInstructions(): Promise<InstructionRow[]> {
  await requireSuperAdmin();
  return db().select().from(instructionOption).orderBy(asc(instructionOption.dept), asc(instructionOption.sortOrder), asc(instructionOption.text));
}

/** The active ones, for the designer's dropdowns. */
export async function activeInstructions(): Promise<{ dept: InstructionDept; text: string }[]> {
  await requireStaff();
  return db().select({ dept: instructionOption.dept, text: instructionOption.text }).from(instructionOption)
    .where(eq(instructionOption.active, true)).orderBy(asc(instructionOption.sortOrder), asc(instructionOption.text));
}

const Input = z.object({
  id: z.string().uuid().optional(),
  dept: z.enum(["general", "finishing"]),
  text: z.string().trim().min(1, "Write the instruction.").max(300),
  sortOrder: z.number().int().min(0).max(100000),
  active: z.boolean(),
});

export const saveInstruction = safe(async function saveInstruction(input: unknown): Promise<Result> {
  const { user } = await requireSuperAdmin();
  ringAllStaff(); // Shown on many pages: every staff account saves its offline copies again (rare, after the response).
  const p = Input.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const { id, ...data } = p.data;
  const same = await db().query.instructionOption.findFirst({
    where: and(eq(instructionOption.dept, data.dept), eq(instructionOption.text, data.text), id ? ne(instructionOption.id, id) : undefined),
  });
  if (same) return { ok: false, error: "This instruction is already in the list." };
  const [row] = id
    ? await db().update(instructionOption).set(data).where(eq(instructionOption.id, id)).returning({ id: instructionOption.id })
    : await db().insert(instructionOption).values(data).returning({ id: instructionOption.id });
  if (!row) return { ok: false, error: "Instruction not found." };
  await logAdmin(user.id, "instruction", row.id, id ? "Updated" : "Created", data);
  refresh();
  return { ok: true };
});

/** Orders that picked it keep its text on their artwork. */
export const deleteInstruction = safe(async function deleteInstruction(id: string): Promise<Result> {
  const { user } = await requireSuperAdmin();
  ringAllStaff(); // Shown on many pages: every staff account saves its offline copies again (rare, after the response).
  const [row] = await db().delete(instructionOption).where(eq(instructionOption.id, String(id))).returning({ id: instructionOption.id });
  if (!row) return { ok: false, error: "Instruction not found." };
  await logAdmin(user.id, "instruction", row.id, "Deleted");
  refresh();
  return { ok: true };
});
