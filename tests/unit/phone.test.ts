import { expect, it } from "vitest";
import { normalizePhone } from "@/lib/domain/phone";

it("normalizes local Pakistani numbers to +92", () => {
  expect(normalizePhone("0300 1234567")).toBe("+923001234567");
  expect(normalizePhone("+92 300 1234567")).toBe("+923001234567");
});

it("keeps international numbers", () => {
  expect(normalizePhone("+44 7911 123456")).toBe("+447911123456");
});

it("rejects invalid input", () => {
  expect(normalizePhone("12")).toBeNull();
  expect(normalizePhone("hello")).toBeNull();
  expect(normalizePhone("")).toBeNull();
});
