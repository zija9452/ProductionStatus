import { cloudinarySignature } from "./sign.ts";
import type { PendingFile, StorageProvider, UploadTarget } from "./provider.ts";

/** Chat attachments not sent yet (owner 2026-11-19): tagged on upload; the sweep keeps sent ones, deletes the rest. */
export const PENDING_TAG = "chat-pending";

/** Kept by Cloudinary as "image" resources; the only formats such an upload may be. */
const IMAGE_FORMATS = ["pdf", "png", "jpg", "jpeg", "webp", "gif", "svg"] as const;

type Keys = { cloud: string; apiKey: string; apiSecret: string };

/**
 * Cloudinary keeps images and PDFs as "image" resources (public id = key without extension) and every other
 * file (AI, DXF, ZIP…) as "raw" resources (public id = full key). The resource type follows from the key.
 */
export function cloudinaryResource(key: string): { type: "image" | "raw"; publicId: string; ext: string } {
  const slash = key.lastIndexOf("/");
  const dot = key.lastIndexOf(".");
  const ext = dot > slash ? key.slice(dot + 1).toLowerCase() : "";
  const image = (IMAGE_FORMATS as readonly string[]).includes(ext);
  return image ? { type: "image", publicId: dot > slash ? key.slice(0, dot) : key, ext } : { type: "raw", publicId: key, ext };
}

/** Cloudinary over its REST API, signed on the server (no SDK). */
export function cloudinaryProvider({ cloud, apiKey, apiSecret }: Keys): StorageProvider {
  const sign = (params: Record<string, string>): Record<string, string> => {
    const all = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
    return { ...all, api_key: apiKey, signature: cloudinarySignature(all, apiSecret) };
  };
  const signed = (publicId: string, extra: Record<string, string> = {}) => sign({ ...extra, public_id: publicId });
  const admin = { Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}` };
  const destroy = async (type: string, publicId: string) => {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${type}/destroy`, { method: "POST", body: new URLSearchParams(signed(publicId)) });
    if (!res.ok) throw new Error(`Cloudinary delete failed (${res.status})`);
  };
  return {
    name: "cloudinary",
    async createUpload(key, _mime, maxBytes, opts): Promise<UploadTarget> {
      const r = cloudinaryResource(key);
      // Security audit (owner 2026-12-11): the file type is part of the signature, so a picture/PDF upload can only be
      // one of these (a video or a huge PSD sent by going around the app is refused by Cloudinary itself).
      const extra: Record<string, string> = {};
      if (r.type === "image") extra.allowed_formats = IMAGE_FORMATS.join(",");
      if (opts?.pending) extra.tags = PENDING_TAG;
      const fields = signed(r.publicId, extra);
      return { provider: "cloudinary", url: `https://api.cloudinary.com/v1_1/${cloud}/${r.type}/upload`, fields, key, maxBytes };
    },
    async getDownloadUrl(key) {
      const r = cloudinaryResource(key);
      return r.type === "image"
        ? `https://res.cloudinary.com/${cloud}/image/upload/${r.publicId}${r.ext ? `.${r.ext}` : ""}`
        : `https://res.cloudinary.com/${cloud}/raw/upload/${r.publicId}`;
    },
    async delete(key) {
      const r = cloudinaryResource(key);
      await destroy(r.type, r.publicId);
    },
    pending: {
      async list() {
        const out: PendingFile[] = [];
        for (const type of ["image", "raw"] as const) {
          let cursor = "";
          do {
            const q = new URLSearchParams({ max_results: "500", ...(cursor ? { next_cursor: cursor } : {}) });
            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/resources/${type}/tags/${PENDING_TAG}?${q}`, { headers: admin });
            if (!res.ok) throw new Error(`Cloudinary list failed (${res.status})`);
            const j = (await res.json()) as { resources: { public_id: string; created_at: string }[]; next_cursor?: string };
            out.push(...j.resources.map((x) => ({ type, publicId: x.public_id, at: new Date(x.created_at) })));
            cursor = j.next_cursor ?? "";
          } while (cursor);
        }
        return out;
      },
      drop: destroy,
      async keep(type, publicIds) {
        for (let i = 0; i < publicIds.length; i += 1000) {
          const ids = publicIds.slice(i, i + 1000);
          // Signed with the ids joined by ","; sent as public_ids[] (Cloudinary's array form).
          const body = new URLSearchParams(sign({ command: "remove", tag: PENDING_TAG, public_ids: ids.join(",") }));
          body.delete("public_ids");
          for (const id of ids) body.append("public_ids[]", id);
          const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${type}/tags`, { method: "POST", body });
          if (!res.ok) throw new Error(`Cloudinary tag failed (${res.status})`);
        }
      },
    },
  };
}
