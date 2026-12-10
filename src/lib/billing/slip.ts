import { z } from "zod";

/** Payment slip files (owner 2026-12-10), the customer's and Admin's: a photo or a PDF, at most 20 MB. */
export const PROOF_MAX = 20 * 1024 * 1024;
export const proofKeyPrefix = (folderSlug: string) => `customers/${folderSlug}/payments/`;
/**
 * Only photos and PDFs (owner 2026-12-10: no harmful files): the type and the file's ending must both be one of these.
 * SVG is not allowed (it can hold code). Files are stored and opened on the storage's own site, never inside the app.
 */
const PROOF_TYPES: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"], "image/png": ["png"], "image/webp": ["webp"], "image/heic": ["heic"], "image/heif": ["heif", "heic"], "application/pdf": ["pdf"],
};
export const proofMime = (m: string, name?: string) => {
  const ends = PROOF_TYPES[m.toLowerCase()];
  if (!ends) return false;
  return name === undefined || ends.includes(name.split(".").pop()?.toLowerCase() ?? "");
};
/** What the browser picker accepts. */
export const SLIP_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,.jpg,.jpeg,.png,.webp,.heic,.pdf";

/** An uploaded slip as a form sends it. */
export const SlipFile = z.object({
  provider: z.enum(["cloudinary", "r2", "dev-local"]), key: z.string().min(1).max(400), name: z.string().min(1).max(200),
  mime: z.string().max(120), size: z.number().int().positive().max(PROOF_MAX),
}, { error: "Add the payment slip: a photo or PDF." });
