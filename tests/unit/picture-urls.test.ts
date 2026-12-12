import { describe, expect, it } from "vitest";
import { isPictureUrl, MAX_PICTURES, pictureUrls } from "@/lib/offline/picture-urls";

const pic = (n: number | string, ext = "png") => `https://res.cloudinary.com/demo/image/upload/customers/x/MR-00001/designs/${n}-a.${ext}`;

describe("offline pictures (owner 2026-12-09)", () => {
  it("finds Cloudinary pictures in saved copies, each once", () => {
    const copies = [{ files: [{ url: pic(1) }, { url: pic(2, "JPG") }], chat: [{ src: pic(1) }] }, null, { mockup: pic(3, "webp") }];
    expect(pictureUrls(copies)).toEqual([pic(1), pic(2, "JPG"), pic(3, "webp")]);
  });

  it("keeps .jfif, .avif and .bmp photos too (owner 2026-12-12: a sample's .jfif pictures were not saved)", () => {
    expect(pictureUrls([{ a: pic(1, "jfif"), b: pic(2, "avif"), c: pic(3, "BMP") }])).toEqual([pic(1, "jfif"), pic(2, "avif"), pic(3, "BMP")]);
    expect(isPictureUrl(pic(4, "jfif"))).toBe(true);
  });

  it("leaves PDFs, raw files and other sites as links", () => {
    const copies = [{
      a: "https://res.cloudinary.com/demo/image/upload/x/print.pdf",
      b: "https://res.cloudinary.com/demo/raw/upload/x/art.ai",
      c: "https://example.com/image/upload/x.png",
    }];
    expect(pictureUrls(copies)).toEqual([]);
  });

  it("keeps at most MAX_PICTURES", () => {
    const copies = [{ list: Array.from({ length: MAX_PICTURES + 5 }, (_, i) => pic(i)) }];
    expect(pictureUrls(copies)).toHaveLength(MAX_PICTURES);
  });

  it("isPictureUrl", () => {
    expect(isPictureUrl(pic(1, "jpeg"))).toBe(true);
    expect(isPictureUrl("https://res.cloudinary.com/demo/image/upload/x/print.pdf")).toBe(false);
  });
});
