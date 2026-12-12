import { describe, expect, it } from "vitest";
import {
  customerState, hashInviteToken, INVITE_DAYS, inviteExpiry, inviteUrl, isInviteTokenShape, newInviteToken,
} from "@/lib/domain/invite";

describe("invite token", () => {
  it("is 43 URL-safe characters and new each time", () => {
    const a = newInviteToken(), b = newInviteToken();
    expect(isInviteTokenShape(a)).toBe(true);
    expect(a).not.toBe(b);
  });
  it("only its hash is stored: 64 hex, same token → same hash, not the token itself", () => {
    const t = newInviteToken();
    expect(hashInviteToken(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashInviteToken(t)).toBe(hashInviteToken(t));
    expect(hashInviteToken(t)).not.toContain(t);
  });
  it("refuses anything that is not a token", () => {
    for (const bad of ["", "abc", "x".repeat(42), "x".repeat(44), "a".repeat(42) + "/", "' or 1=1 --" + "a".repeat(32)]) {
      expect(isInviteTokenShape(bad)).toBe(false);
    }
  });
  it("lasts 7 days", () => {
    expect(INVITE_DAYS).toBe(7);
    expect(inviteExpiry(0).getTime()).toBe(7 * 24 * 60 * 60 * 1000);
  });
  it("link", () => {
    expect(inviteUrl("https://x.com/", "T")).toBe("https://x.com/invite/T");
    expect(inviteUrl("http://localhost:3000", "T")).toBe("http://localhost:3000/invite/T");
  });
});

describe("customerState", () => {
  it("invited until a password is set; disabled wins", () => {
    expect(customerState([], "active")).toBe("invited");
    expect(customerState(["credential"], "active")).toBe("active");
    expect(customerState(["google"], "active")).toBe("active");
    expect(customerState([], "disabled")).toBe("disabled");
  });
});
