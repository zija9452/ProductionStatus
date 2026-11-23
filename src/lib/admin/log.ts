import { db, schema } from "@/lib/db/client";

/** Records an Administration change (who, what, on which record). */
export async function logAdmin(actorId: string, entity: string, entityId: string, action: string, detail?: unknown) {
  await db().insert(schema.adminLog).values({ actorId, entity, entityId, action, detail: detail ?? null });
}
