"use client";

import type { UploadTarget } from "@/lib/storage/provider";

/** Uploads one file straight to the storage provider using a signed target; reports progress 0–100. */
export function uploadToTarget(target: UploadTarget, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const body = new FormData();
    Object.entries(target.fields).forEach(([k, v]) => body.append(k, v));
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", target.url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status < 300) return resolve();
      // The provider's reason when it gives one (Cloudinary: {"error":{"message":…}}).
      let why = "";
      try { why = JSON.parse(xhr.responseText)?.error?.message ?? ""; } catch {}
      reject(new Error(`Upload failed (${xhr.status})${why ? `: ${why}` : "."}`));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your internet and try again."));
    xhr.send(body);
  });
}
