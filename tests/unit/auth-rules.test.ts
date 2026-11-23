import { describe, expect, it } from "vitest";
import {
  canRemoveAdmin, canSeedAdmin, customerSignInError, failureKey, googleLinkAllowed, isStaffEmail, LOGIN_LOCK, loginLocked, MSG,
  nextFailure, staffEmail, staffSignInError,
} from "@/lib/domain/auth-rules";

const customer = { kind: "customer" as const, status: "active" as const };
const staff = { kind: "staff" as const, status: "active" as const };

describe("customer sign-in", () => {
  it("lets unknown emails through to the normal error", () => expect(customerSignInError(null, [])).toBeNull());
  it("sends staff to the staff login", () => expect(customerSignInError(staff, ["credential"])).toBe(MSG.useStaffLogin));
  it("blocks disabled customers", () =>
    expect(customerSignInError({ ...customer, status: "disabled" }, ["credential"])).toBe(MSG.disabled));
  it("tells Google-only customers to use Google", () => expect(customerSignInError(customer, ["google"])).toBe(MSG.googleOnly));
  it("allows password customers", () => expect(customerSignInError(customer, ["google", "credential"])).toBeNull());
});

describe("staff sign-in", () => {
  it("sends customers to the customer login", () => expect(staffSignInError(customer)).toBe(MSG.useCustomerLogin));
  it("blocks disabled staff", () => expect(staffSignInError({ ...staff, status: "disabled" })).toBe(MSG.disabled));
  it("allows active staff", () => expect(staffSignInError(staff)).toBeNull());
});

describe("Google linking", () => {
  it("creates new customers", () => expect(googleLinkAllowed(null, true)).toBe(true));
  it("links existing customers", () => expect(googleLinkAllowed(customer, true)).toBe(true));
  it("never links staff", () => expect(googleLinkAllowed(staff, true)).toBe(false));
  it("never links an unverified Google email", () => expect(googleLinkAllowed(customer, false)).toBe(false));
});

it("staff placeholder emails", () => {
  expect(staffEmail("Bilal")).toBe("bilal@staff.jns.local");
  expect(isStaffEmail("bilal@staff.jns.local")).toBe(true);
  expect(isStaffEmail("kits@lahorelions.pk")).toBe(false);
});

describe("login lock per account", () => {
  const t0 = 1_000_000;
  it("locks after 5 failures within 15 minutes", () => {
    let f = null as ReturnType<typeof nextFailure> | null;
    for (let i = 0; i < 4; i++) f = nextFailure(f, t0 + i);
    expect(loginLocked(f, t0 + 10)).toBe(false);
    f = nextFailure(f, t0 + 5);
    expect(loginLocked(f, t0 + 10)).toBe(true);
    expect(loginLocked(f, t0 + 5 + LOGIN_LOCK.windowMs)).toBe(false);
  });
  it("starts counting again after the window", () =>
    expect(nextFailure({ count: 5, lastRequest: t0 }, t0 + LOGIN_LOCK.windowMs)).toEqual({ count: 1, lastRequest: t0 + LOGIN_LOCK.windowMs }));
  it("keys are per path and case-insensitive", () =>
    expect(failureKey("/sign-in/username", " Bilal ")).toBe("login-fail:/sign-in/username:bilal"));
});

it("first admin only once", () => {
  expect(canSeedAdmin(0)).toBe(true);
  expect(canSeedAdmin(1)).toBe(false);
});

it("the last active admin cannot be removed", () => {
  expect(canRemoveAdmin(1)).toBe(false);
  expect(canRemoveAdmin(2)).toBe(true);
});
