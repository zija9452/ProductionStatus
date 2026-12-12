import { randomUUID } from "node:crypto";
import { and, eq, gt, like, sql } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db, schema, withTx } from "@/lib/db/client";
import { env } from "@/lib/env";
import {
  hashInviteToken, INVITE_PREFIX, inviteExpiry, inviteUrl, isInviteTokenShape, newInviteToken,
} from "@/lib/domain/invite";
import { emailReady, sendInviteMail } from "@/lib/auth/emails";
import { ringAllStaff } from "@/lib/realtime/staff-ring";

const { verification, user, account, customer } = schema;

/** A new invite link for a customer account; any older link of theirs stops working. Returns the link. */
export async function createInvite(userId: string) {
  const token = newInviteToken();
  await withTx(async (tx) => {
    await tx.delete(verification).where(eq(verification.identifier, INVITE_PREFIX + userId));
    await tx.insert(verification).values({
      id: randomUUID(), identifier: INVITE_PREFIX + userId, value: hashInviteToken(token), expiresAt: inviteExpiry(Date.now()),
    });
  });
  return inviteUrl(env().BETTER_AUTH_URL, token);
}

/** Emails the invite; false when it could not be sent (Admin then copies the link instead). */
export async function emailInvite(to: string, clubName: string, url: string) {
  try {
    await sendInviteMail(to, clubName, url);
    // No email set up (a computer in development): the mail only went to the local outbox file, not to the customer.
    return emailReady();
  } catch (e) {
    console.error("[invite] email failed", e instanceof Error ? e.message : e);
    return false;
  }
}

/** The customer an unused, unexpired invite token belongs to, or null. */
export async function findInvite(token: string) {
  if (!isInviteTokenShape(token)) return null;
  const [row] = await db().select({ identifier: verification.identifier, email: user.email, status: user.status, clubName: customer.clubName })
    .from(verification)
    // The user id is the part after "invite:". ::int is needed: a bare parameter is read as text, and
    // substring(text from text) is the regex form, which gave null, so every link showed "can't be used".
    .innerJoin(user, eq(user.id, sql`substring(${verification.identifier} from ${INVITE_PREFIX.length + 1}::int)`))
    .leftJoin(customer, eq(customer.userId, user.id))
    .where(and(eq(verification.value, hashInviteToken(token)), like(verification.identifier, `${INVITE_PREFIX}%`), gt(verification.expiresAt, new Date())))
    .limit(1);
  if (!row || row.status !== "active") return null;
  return { userId: row.identifier.slice(INVITE_PREFIX.length), email: row.email, clubName: row.clubName ?? "" };
}

/**
 * Uses an invite: sets the password, marks the email as verified (the link came to it), and deletes the invite so it
 * works once only. Returns the email to log in with, or null if the link is no longer valid.
 */
export async function acceptInvite(token: string, password: string) {
  const found = await findInvite(token);
  if (!found) return null;
  const hash = await hashPassword(password);
  ringAllStaff(); // Admin's Customers list: Invited → Active (after the response).
  const used = await withTx(async (tx) => {
    // Deleting first and checking a row went makes two clicks at once use the link only once.
    const gone = await tx.delete(verification)
      .where(and(eq(verification.identifier, INVITE_PREFIX + found.userId), eq(verification.value, hashInviteToken(token))))
      .returning({ id: verification.id });
    if (gone.length === 0) return false;
    const has = await tx.query.account.findFirst({ where: and(eq(account.userId, found.userId), eq(account.providerId, "credential")) });
    if (has) await tx.update(account).set({ password: hash }).where(eq(account.id, has.id));
    else await tx.insert(account).values({ id: randomUUID(), accountId: found.userId, providerId: "credential", userId: found.userId, password: hash });
    await tx.update(user).set({ emailVerified: true }).where(eq(user.id, found.userId));
    return true;
  });
  return used ? found.email : null;
}
