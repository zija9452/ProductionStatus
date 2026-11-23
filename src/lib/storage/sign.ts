import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Cloudinary request signature: SHA-1 of the sorted "k=v&k=v" params followed by the API secret. */
export function cloudinarySignature(params: Record<string, string | number>, apiSecret: string): string {
  const base = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return createHash("sha1").update(base + apiSecret).digest("hex");
}

/** HMAC token for the development file store (upload and download links). */
export function devToken(secret: string, key: string, expires: number, maxBytes = 0): string {
  return createHmac("sha256", secret).update(`${key}|${expires}|${maxBytes}`).digest("hex");
}

export function devTokenValid(secret: string, key: string, expires: number, maxBytes: number, token: string, now = Date.now()) {
  if (!token || now > expires) return false;
  const want = Buffer.from(devToken(secret, key, expires, maxBytes));
  const got = Buffer.from(token);
  return want.length === got.length && timingSafeEqual(want, got);
}

/** Keys are relative paths made by keys.ts; refuse anything that could escape the store. */
export const safeKey = (key: string) => !!key && !key.includes("..") && !key.startsWith("/") && !/[\\:]/.test(key);
