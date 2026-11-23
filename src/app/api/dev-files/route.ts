import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { DEV_STORE } from "@/lib/storage/dev-local";
import { devTokenValid, safeKey } from "@/lib/storage/sign";

const TYPES: Record<string, string> = { ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };

/** Development-only signed download for the dev-local storage adapter. */
export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const key = q.get("key") ?? "";
  if (!safeKey(key) || !devTokenValid(process.env.BETTER_AUTH_SECRET!, key, Number(q.get("expires")), 0, q.get("token") ?? "")) {
    return new Response("Link expired", { status: 403 });
  }
  try {
    const data = await readFile(join(DEV_STORE, key));
    return new Response(data, { headers: { "Content-Type": TYPES[extname(key).toLowerCase()] ?? "application/octet-stream" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
