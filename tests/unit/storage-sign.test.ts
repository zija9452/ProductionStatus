import { describe, expect, it } from "vitest";
import { cloudinaryResource } from "@/lib/storage/cloudinary";
import { cloudinarySignature, devToken, devTokenValid, safeKey } from "@/lib/storage/sign";

it("Cloudinary signature follows the documented example", () => {
  // Example from Cloudinary's "Generating authentication signatures" docs.
  expect(cloudinarySignature({ eager: "w_400,h_300,c_pad|w_260,h_200,c_crop", public_id: "sample_image", timestamp: 1315060510 }, "abcd"))
    .toBe("bfd09f95f331f558cbd1320e67aa8d488770583e");
});

describe("dev token", () => {
  const exp = 2_000_000;
  const t = devToken("s3cret", "settings/size-charts/a.pdf", exp, 100);
  it("accepts the right token before expiry", () => expect(devTokenValid("s3cret", "settings/size-charts/a.pdf", exp, 100, t, exp - 1)).toBe(true));
  it("rejects after expiry, other keys or other limits", () => {
    expect(devTokenValid("s3cret", "settings/size-charts/a.pdf", exp, 100, t, exp + 1)).toBe(false);
    expect(devTokenValid("s3cret", "settings/size-charts/b.pdf", exp, 100, t, exp - 1)).toBe(false);
    expect(devTokenValid("s3cret", "settings/size-charts/a.pdf", exp, 999, t, exp - 1)).toBe(false);
  });
});

it("refuses keys that escape the store", () => {
  expect(safeKey("settings/size-charts/a.pdf")).toBe(true);
  expect(safeKey("../secret")).toBe(false);
  expect(safeKey("/etc/passwd")).toBe(false);
  expect(safeKey("C:\\x")).toBe(false);
});

describe("cloudinary resource type", () => {
  it("images and PDFs are image resources without extension in the id", () =>
    expect(cloudinaryResource("customers/a/docs/size_chart/slim.PDF")).toEqual({ type: "image", publicId: "customers/a/docs/size_chart/slim", ext: "pdf" }));
  it("other files are raw resources keeping the full key", () =>
    expect(cloudinaryResource("customers/a/docs/spec/pattern.dxf")).toEqual({ type: "raw", publicId: "customers/a/docs/spec/pattern.dxf", ext: "dxf" }));
});
