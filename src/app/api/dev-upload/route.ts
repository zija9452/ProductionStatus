import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { DEV_STORE } from "@/lib/storage/dev-local";
import { devTokenValid, safeKey } from "@/lib/storage/sign";

/** Development-only upload target used by the dev-local storage adapter. */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const form = await req.formData();
  const key = String(form.get("key") ?? "");
  const expires = Number(form.get("expires"));
  const max = Number(form.get("max"));
  const file = form.get("file");
  if (!safeKey(key) || !devTokenValid(process.env.BETTER_AUTH_SECRET!, key, expires, max, String(form.get("token") ?? ""))) {
    return Response.json({ error: "Upload link expired. Try again." }, { status: 403 });
  }
  if (!(file instanceof File) || file.size > max) return Response.json({ error: "File too large." }, { status: 413 });
  const path = join(DEV_STORE, key);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, Buffer.from(await file.arrayBuffer()));
  return Response.json({ key });
}
