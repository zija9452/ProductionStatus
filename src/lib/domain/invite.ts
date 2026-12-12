import { createHash, randomBytes } from "node:crypto";

/**
 * Customer invites (owner 2026-12-11: the portal is invite-only; Admin adds a customer and the app emails a link to
 * set their password). Pure helpers, so they are tested.
 *
 * The link carries a random token; only its SHA-256 is stored, so the database alone cannot be used to log in.
 * One-time: it is deleted when used, and a new invite replaces the old one.
 */
export const INVITE_DAYS = 7;
export const INVITE_PREFIX = "invite:";

/** 32 random bytes, URL-safe (43 characters). */
export const newInviteToken = () => randomBytes(32).toString("base64url");

/** What is stored for a token: its SHA-256 in hex. */
export const hashInviteToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** A token looks like ours (43 URL-safe characters): anything else is refused before the database is asked. */
export const isInviteTokenShape = (token: string) => /^[A-Za-z0-9_-]{43}$/.test(token);

export const inviteExpiry = (now: number) => new Date(now + INVITE_DAYS * 24 * 60 * 60 * 1000);

export const inviteUrl = (base: string, token: string) => `${base.replace(/\/+$/, "")}/invite/${token}`;

/**
 * A customer's account state for Admin: "invited" until they set a password (or log in with Google, old accounts),
 * then their status.
 */
export const customerState = (methods: string[], status: "active" | "disabled") =>
  status === "disabled" ? "disabled" : methods.length === 0 ? "invited" : "active";
