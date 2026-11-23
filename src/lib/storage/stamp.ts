/**
 * A Cloudinary picture link with a yellow band added under the picture and `label` on it (owner 2026-11-10, like the
 * EuropeanSports slip band): the picture keeps its full size, the band is extra height (7% of the width), the text
 * fits 90% of the width and 60% of the band. Cloudinary draws it, so a downloaded or forwarded picture carries it too. Any other link
 * (dev store, files that are not pictures) comes back as it was.
 */
export function stampedUrl(url: string, mime: string, label: string): string {
  if (!mime.startsWith("image/") || mime === "image/svg+xml") return url;
  const at = url.match(/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//)?.[0];
  if (!at) return url;
  // Cloudinary text: URL-encoded, and "," and "/" encoded twice.
  const text = encodeURIComponent(label).replace(/%2C/g, "%252C").replace(/%2F/g, "%252F");
  const band = [
    "$bh_iw_mul_0.07,$tw_iw_mul_0.9",
    "c_lpad,w_iw,h_ih_add_$bh,g_north,b_rgb:FFD01F",
    `l_text:Arial_200_bold:${text},co_black`,
    "c_fit,w_$tw,h_$bh_mul_0.6",
    "fl_layer_apply,g_south,y_$bh_mul_0.2",
  ].join("/");
  return `${at}${band}/${url.slice(at.length)}`;
}
