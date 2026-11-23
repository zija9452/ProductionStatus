import { describe, expect, it } from "vitest";
import { googleLinkAllowed } from "@/lib/domain/auth-rules";

/**
 * Google linking rules enforced in lib/auth/auth.ts (databaseHooks.account.create + Google not trusted).
 * A live Google round-trip cannot run in CI; the full flow is checked manually per quickstart.md.
 */
describe("Google account linking", () => {
  it("links Google to an existing verified customer with the same email", () => {
    expect(googleLinkAllowed({ kind: "customer", status: "active" }, true)).toBe(true);
  });
  it("does not link when Google has not verified the email", () => {
    expect(googleLinkAllowed({ kind: "customer", status: "active" }, false)).toBe(false);
  });
  it("never links Google to staff or disabled accounts", () => {
    expect(googleLinkAllowed({ kind: "staff", status: "active" }, true)).toBe(false);
    expect(googleLinkAllowed({ kind: "customer", status: "disabled" }, true)).toBe(false);
  });
});
