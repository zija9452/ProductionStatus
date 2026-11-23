import { randomBytes } from "node:crypto";
import { expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "@/lib/crypto/secret-box";

const key = randomBytes(32).toString("base64");

it("round-trips a password", () => {
  const box = encryptSecret("bilal-pass-1", key);
  expect(box.startsWith("v1.")).toBe(true);
  expect(box).not.toContain("bilal");
  expect(decryptSecret(box, key)).toBe("bilal-pass-1");
});

it("uses a fresh IV each time", () => expect(encryptSecret("same", key)).not.toBe(encryptSecret("same", key)));

it("returns null for a wrong key, tampering or empty values", () => {
  const box = encryptSecret("secret", key);
  expect(decryptSecret(box, randomBytes(32).toString("base64"))).toBeNull();
  expect(decryptSecret(box.slice(0, -2) + "AA", key)).toBeNull();
  expect(decryptSecret(null, key)).toBeNull();
  expect(decryptSecret("garbage", key)).toBeNull();
});

it("refuses a key of the wrong size", () => expect(() => encryptSecret("x", "c2hvcnQ=")).toThrow());
