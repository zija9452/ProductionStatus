import { randomBytes } from "node:crypto";
import { db, schema } from "@/lib/db/client";
import { safeSegment } from "@/lib/storage/share-paths";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

/** Windows-safe, unique folder name: "Lahore Lions CC" → "lahore-lions-cc-3f9a". */
export function folderSlugFor(clubName: string) {
  const base = safeSegment(clubName).toLowerCase().replace(/\s+/g, "-").slice(0, 60) || "customer";
  return `${base}-${randomBytes(2).toString("hex")}`;
}

export async function createCustomer(userId: string, clubName: string, phone: string, contactName: string) {
  ringAllStaff(); // A new client in Admin's lists: every staff account saves again (rare, after the response).
  await db().insert(schema.customer).values({ userId, clubName, contactName, phone, folderSlug: folderSlugFor(clubName) });
}
