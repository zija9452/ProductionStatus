import { env } from "@/lib/env";
import { cloudinaryProvider } from "./cloudinary";
import { devLocalProvider } from "./dev-local";
import type { ProviderName, StorageProvider } from "./provider";

/** The cloud adapter in use: Cloudinary when its keys are set, otherwise the dev store (never in production). */
export function cloudStorage(): StorageProvider {
  const e = env();
  if (e.CLOUDINARY_CLOUD_NAME && e.CLOUDINARY_API_KEY && e.CLOUDINARY_API_SECRET) {
    return cloudinaryProvider({ cloud: e.CLOUDINARY_CLOUD_NAME, apiKey: e.CLOUDINARY_API_KEY, apiSecret: e.CLOUDINARY_API_SECRET });
  }
  if (process.env.NODE_ENV === "production") throw new Error("CLOUDINARY_* keys are not set.");
  return devLocalProvider(e.BETTER_AUTH_SECRET);
}

/**
 * Office server files (owner 2026-11-07): written by the staff browser straight to \\srv-1\F, so the server has no
 * link to give (people open the path on the office network) and nothing to delete in the cloud.
 */
const shareProvider = {
  name: "share",
  createUpload: () => Promise.reject(new Error("Office server files are written by the browser.")),
  getDownloadUrl: () => Promise.resolve(""),
  delete: () => Promise.resolve(),
} as unknown as StorageProvider;

/** A picture an internal back replaced (owner 2026-11-12): its row stays for the chats, the file is deleted. */
const replacedProvider = {
  name: "replaced",
  createUpload: () => Promise.reject(new Error("Replaced pictures have no file.")),
  getDownloadUrl: () => Promise.resolve(""),
  delete: () => Promise.resolve(),
} as unknown as StorageProvider;

/** Adapter for a stored file's provider (files keep working after the default provider changes). */
export function storageFor(provider: ProviderName): StorageProvider {
  if (provider === "dev-local") return devLocalProvider(env().BETTER_AUTH_SECRET);
  if (provider === "cloudinary") return cloudStorage();
  if (provider === "share") return shareProvider;
  if (provider === "replaced") return replacedProvider;
  throw new Error(`No server adapter for ${provider}`);
}
