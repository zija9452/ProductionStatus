"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { getUser } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { storageFor } from "@/lib/storage";

/**
 * A chat attachment removed (✕) before it was sent (owner 2026-11-19): deleted from the cloud right away. Only a chat
 * file (".../replies/...") that no message has; a customer only their own. A failure is left to the daily sweep.
 */
export async function dropChatUpload(input: unknown): Promise<void> {
  const p = z.object({ provider: z.enum(["cloudinary", "dev-local"]), key: z.string().min(1).max(500) }).safeParse(input);
  if (!p.success || !p.data.key.startsWith("customers/") || !p.data.key.includes("/replies/")) return;
  const u = await getUser();
  if (!u || u === "disabled") return;
  if (u.kind === "customer") {
    const c = await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) });
    if (!c || !p.data.key.startsWith(`customers/${c.folderSlug}/`)) return;
  }
  const sent = await db().query.requestFile.findFirst({ where: eq(schema.requestFile.key, p.data.key), columns: { id: true } });
  if (sent) return;
  await storageFor(p.data.provider).delete(p.data.key).catch(() => undefined);
}
