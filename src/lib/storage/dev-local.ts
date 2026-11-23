import { devToken } from "./sign";
import type { StorageProvider } from "./provider";

export const DEV_STORE = ".data/uploads";

/** Development-only store: files in .data/uploads, written and read through HMAC-signed routes. */
export function devLocalProvider(secret: string): StorageProvider {
  return {
    name: "dev-local",
    async createUpload(key, _mime, maxBytes) {
      const expires = Date.now() + 10 * 60 * 1000;
      return {
        provider: "dev-local",
        url: "/api/dev-upload",
        fields: { key, expires: String(expires), max: String(maxBytes), token: devToken(secret, key, expires, maxBytes) },
        key,
        maxBytes,
      };
    },
    async getDownloadUrl(key, expiresInSeconds) {
      const expires = Date.now() + expiresInSeconds * 1000;
      const q = new URLSearchParams({ key, expires: String(expires), token: devToken(secret, key, expires) });
      return `/api/dev-files?${q}`;
    },
    async delete(key) {
      const { rm } = await import("node:fs/promises");
      const { join } = await import("node:path");
      await rm(join(DEV_STORE, key), { force: true });
    },
  };
}
