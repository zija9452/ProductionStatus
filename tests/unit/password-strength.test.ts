import { describe, expect, it } from "vitest";
import { passwordStrength } from "@/lib/domain/password-strength";

describe("passwordStrength (owner 2026-11-25: sign-up hint)", () => {
  it("is empty for nothing and too short under 8", () => {
    expect(passwordStrength("").label).toBe("");
    expect(passwordStrength("Ab1!").label).toBe("Too short");
  });
  it("grades by length, cases, digits and symbols", () => {
    expect(passwordStrength("abcdefgk").label).toBe("Weak");
    expect(passwordStrength("abcdefg1").label).toBe("Weak");
    expect(passwordStrength("Abcdefg1").label).toBe("Fair");
    expect(passwordStrength("Abcdefg1!").label).toBe("Good");
    expect(passwordStrength("Kite-Jersey9").label).toBe("Strong");
    expect(passwordStrength("Abcdefghij1!").label).toBe("Weak");
  });
  it("calls plain runs and repeats weak however long", () => {
    expect(passwordStrength("aaaaaaaaaaaaaa").label).toBe("Weak");
    expect(passwordStrength("12345678Ab!xyz").label).toBe("Weak");
    expect(passwordStrength("Password123!").label).toBe("Weak");
  });
});
