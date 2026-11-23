import { describe, expect, it } from "vitest";
import { cloudKey } from "@/lib/storage/keys";
import { providersFor } from "@/lib/storage/routing";
import { safeSegment, shareFolder } from "@/lib/storage/share-paths";

describe("safeSegment", () => {
  it("removes Windows-forbidden characters", () => expect(safeSegment('Lions: "A/B" <CC>?')).toBe("Lions A B CC"));
  it("drops trailing dots and spaces", () => expect(safeSegment("Kings Academy. ")).toBe("Kings Academy"));
  it("escapes reserved names", () => expect(safeSegment("CON")).toBe("CON_"));
  it("never returns empty", () => expect(safeSegment("???")).toBe("_"));
  it("limits length", () => expect(safeSegment("x".repeat(200))).toHaveLength(80));
});

describe("shareFolder", () => {
  const req = { department: "filing" as const, designer: "Usman", customer: "Lahore Lions CC", code: "OR-2210", title: "Season 26 Home Kit" };

  it("builds Incharge → Designer → Customer → request", () =>
    expect(shareFolder(req)).toEqual(["Filing Incharge", "Usman", "Lahore Lions CC", "OR-2210 - Season 26 Home Kit"]));
  it("names revision folders by department", () => {
    expect(shareFolder(req, { kind: "revision", rev: 2 }).at(-1)).toBe("print-files-rev-2");
    expect(shareFolder({ ...req, department: "mockup" }, { kind: "revision", rev: 1 })).toEqual(
      ["Mockup Incharge", "Usman", "Lahore Lions CC", "OR-2210 - Season 26 Home Kit", "mockup-rev-1"]);
  });
  it("puts shortfalls in their own folder", () =>
    expect(shareFolder(req, { kind: "shortfall", code: "SF-003" }).slice(-2)).toEqual(["shortfalls", "SF-003"]));
});

it("cloud keys follow customers/<slug>/<code>/<folder>/<file>", () =>
  expect(cloudKey("lahore-lions-cc-3f9a", "MR-1040", "designs", "crest?.png")).toBe("customers/lahore-lions-cc-3f9a/MR-1040/designs/crest-.png"));

it("routing keeps print files off the cloud", () => {
  expect(providersFor("print-file")).toEqual(["share"]);
  expect(providersFor("mockup-image")).toEqual(["cloudinary", "share"]);
  expect(providersFor("customer-file")[0]).toBe("cloudinary");
});

describe("cloud keys: no characters Cloudinary refuses (owner 2026-11-07)", () => {
  it("& # % ? become -", async () => {
    const { companyDocKey } = await import("@/lib/storage/keys");
    expect(companyDocKey("mockup_pattern", "A & B #1 50%.jpg")).toMatch(/\/\d+-A - B -1 50-\.jpg$/);
  });
});

describe("office server paths (owner 2026-11-07)", () => {
  it("opens as the server's Windows path", async () => {
    const { shareUnc } = await import("@/lib/storage/share-paths");
    expect(shareUnc("JNS Portal/Filing Incharge/A/x.cdr")).toBe(String.raw`\\srv-1\F\JNS Portal\Filing Incharge\A\x.cdr`);
  });
  it("accepts only paths inside JNS Portal", async () => {
    const { validShareKey } = await import("@/lib/storage/share-paths");
    expect(validShareKey("JNS Portal/Filing Incharge/x.cdr")).toBe(true);
    expect(validShareKey("Windows/system32/x")).toBe(false);
    expect(validShareKey("JNS Portal/../x")).toBe(false);
    expect(validShareKey("JNS Portal//x")).toBe(false);
  });
  it("a share file may be big; a cloud file may not", async () => {
    const { DraftFile, ShareFile } = await import("@/lib/requests/schemas");
    const big = { id: "a", key: "JNS Portal/F/x.cdr", name: "x.cdr", mime: "", size: 500 * 1024 * 1024 };
    expect(ShareFile.safeParse({ ...big, provider: "share" }).success).toBe(true);
    expect(DraftFile.safeParse({ ...big, provider: "cloudinary" }).success).toBe(false);
    expect(DraftFile.safeParse({ ...big, size: 10, provider: "share" }).success).toBe(false);
  });
  it("revision folder takes a version like 1.1", () => {
    const req = { department: "filing" as const, designer: "D", customer: "C", code: "OR-1", title: "T" };
    expect(shareFolder(req, { kind: "revision", rev: "1.1" }).at(-1)).toBe("print-files-rev-1.1");
  });
});
