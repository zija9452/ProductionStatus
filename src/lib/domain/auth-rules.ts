import type { UserKind } from "./roles";

/** Staff have no real login email; Better Auth still needs one, so staff get this placeholder domain. */
export const STAFF_EMAIL_DOMAIN = "staff.jns.local";
export const staffEmail = (username: string) => `${username.toLowerCase()}@${STAFF_EMAIL_DOMAIN}`;
export const isStaffEmail = (email: string) => email.toLowerCase().endsWith(`@${STAFF_EMAIL_DOMAIN}`);

export const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;

export const MSG = {
  useStaffLogin: "This is a staff account. Please use the staff login.",
  useCustomerLogin: "This is a customer account. Please use the customer login.",
  googleOnly: "This account uses Google. Use Continue with Google, or set a password with Forgot password.",
  disabled: "Your account is disabled. Contact J&S.",
  staffEmail: "This email belongs to a staff account. Please use the staff login.",
} as const;

type KnownUser = { kind: UserKind; status: "active" | "disabled" };

/** Error message for a customer email/password sign-in, or null to let it continue. */
export function customerSignInError(user: KnownUser | null, providers: string[]): string | null {
  if (!user) return null; // unknown email: Better Auth answers "Invalid email or password"
  if (user.kind === "staff") return MSG.useStaffLogin;
  if (user.status === "disabled") return MSG.disabled;
  if (!providers.includes("credential")) return MSG.googleOnly;
  return null;
}

/** Error message for a staff username sign-in, or null to let it continue. */
export function staffSignInError(user: KnownUser | null): string | null {
  if (!user) return null;
  if (user.kind === "customer") return MSG.useCustomerLogin;
  if (user.status === "disabled") return MSG.disabled;
  return null;
}

/** Google may only create or link customer accounts, and only with an email Google has verified. */
export function googleLinkAllowed(user: KnownUser | null, googleEmailVerified: boolean): boolean {
  if (!googleEmailVerified) return false;
  return !user || (user.kind === "customer" && user.status === "active");
}

/** Wrong passwords are counted per account (not per IP: a whole office shares one IP). */
export const LOGIN_LOCK = { max: 5, windowMs: 15 * 60 * 1000 } as const;
export type LoginFailures = { count: number; lastRequest: number };

export const failureKey = (path: string, login: string) => `login-fail:${path}:${login.trim().toLowerCase()}`;

export function loginLocked(f: LoginFailures | null, now: number): boolean {
  return !!f && f.count >= LOGIN_LOCK.max && now - f.lastRequest < LOGIN_LOCK.windowMs;
}

export function nextFailure(f: LoginFailures | null, now: number): LoginFailures {
  if (!f || now - f.lastRequest >= LOGIN_LOCK.windowMs) return { count: 1, lastRequest: now };
  return { count: f.count + 1, lastRequest: now };
}

export const SESSION_SECONDS: Record<UserKind, number> = {
  customer: 60 * 60 * 24 * 30,
  // Staff 30 days too (owner 2026-11-26): each production department has a tablet that Admin signs in once.
  staff: 60 * 60 * 24 * 30,
};

/** The seed script may create an Admin only when no active Admin exists (first setup or recovery). */
export const canSeedAdmin = (activeAdmins: number) => activeAdmins === 0;

/**
 * The last active Admin can never be deleted, disabled or lose the Admin role,
 * otherwise nobody could manage accounts.
 */
export const canRemoveAdmin = (activeAdmins: number) => activeAdmins > 1;
