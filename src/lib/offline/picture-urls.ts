/**
 * Spec 019, owner 2026-12-09 (replaces R11a "links only" for the work pages): the pictures of every order on an
 * account's work page (Admin Inbox, Designer / Incharge Inbox and My tasks, production My tasks, To check) and of its
 * open shortfalls / confirmations are kept on the device, so work goes on with no internet. Pure: used by the app and
 * by the service worker (no imports).
 *
 * Only Cloudinary pictures: their links never change (the file name carries its upload time), so a link is the key.
 * PDFs and other files stay links only.
 */
export const PICTURES_CACHE = "pictures";
/** At most this many pictures on a device (the newest work first). */
export const MAX_PICTURES = 400;
/** A bigger single picture is not kept (it still shows online). */
export const MAX_PICTURE_BYTES = 15 * 1024 * 1024;

const PICTURE = /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/.+\.(?:png|jpe?g|jfif|webp|avif|gif|bmp|svg)$/i;
const FIND = /https:\/\/res\.cloudinary\.com\/[^/"\s]+\/image\/upload\/[^"\s]+?\.(?:png|jpe?g|jfif|webp|avif|gif|bmp|svg)(?=["\s]|$)/gi;

export const isPictureUrl = (url: string) => PICTURE.test(url);

/** Every picture link inside saved copies, in order, each once, at most MAX_PICTURES. */
export function pictureUrls(copies: unknown[]): string[] {
  const out = new Set<string>();
  for (const c of copies) {
    if (c == null) continue;
    for (const m of JSON.stringify(c).matchAll(FIND)) {
      out.add(m[0]);
      if (out.size >= MAX_PICTURES) return [...out];
    }
  }
  return [...out];
}
