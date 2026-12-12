import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Resend } from "resend";
import { env } from "@/lib/env";
import { emailHtml, emailText, hostedLogo, LOGO_CID, type EmailContent } from "@/lib/email/layout";

type Mail = { to: string } & EmailContent;

/** The logo, read once, sent inside each email (cid:) so it shows without a public website. */
let logo: Buffer | undefined;
const logoFile = async () => (logo ??= await readFile(join(process.cwd(), "public", "jns_logo.png")));

/** Real email is set up: Gmail (both GMAIL_* set) or Resend. Otherwise mail goes only to the local outbox file. */
export function emailReady() {
  const { E2E_EMAIL_OUTBOX, GMAIL_USER, GMAIL_APP_PASSWORD, RESEND_API_KEY } = env();
  return !E2E_EMAIL_OUTBOX && Boolean((GMAIL_USER && GMAIL_APP_PASSWORD) || RESEND_API_KEY);
}

/** The name shown as the sender: from EMAIL_FROM ("J&S Sportswear <x@y>"), else the brand. */
const senderName = (from: string) => from.match(/^\s*"?([^"<]+?)"?\s*</)?.[1] ?? "J&S Sportswear";

/** One Gmail connection, reused (owner 2026-12-12: Gmail with an App password, about 500 emails a day). */
let gmail: import("nodemailer").Transporter | undefined;
async function gmailTransport(user: string, pass: string) {
  if (!gmail) {
    const nodemailer = await import("nodemailer");
    gmail = nodemailer.createTransport({ service: "gmail", auth: { user, pass: pass.replace(/\s+/g, "") } });
  }
  return gmail;
}

async function send(mail: Mail) {
  const { E2E_EMAIL_OUTBOX, GMAIL_USER, GMAIL_APP_PASSWORD, RESEND_API_KEY, EMAIL_FROM } = env();
  if (!emailReady()) {
    if (process.env.NODE_ENV === "production" && !E2E_EMAIL_OUTBOX) throw new Error("Email is not set up (GMAIL_USER / GMAIL_APP_PASSWORD).");
    const outbox = E2E_EMAIL_OUTBOX ?? "test-results/email-outbox.jsonl";
    await mkdir(dirname(outbox), { recursive: true });
    await appendFile(outbox, JSON.stringify({ to: mail.to, subject: mail.subject, url: mail.cta.url }) + "\n");
    console.log(`[email → ${outbox}] ${mail.subject} · ${mail.to} · ${mail.cta.url}`);
    return;
  }
  // The live site: the logo loads from it. Localhost (nothing outside can reach it): the logo goes inside the email.
  const logoUrl = env().EMAIL_LOGO_URL ?? hostedLogo(env().BETTER_AUTH_URL);
  const html = emailHtml(mail, logoUrl);
  const logoPart = logoUrl ? [] : [{ filename: "jns-logo.png", content: await logoFile(), contentType: "image/png" }];
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    // Gmail sends only from its own address; the name in front is ours.
    const t = await gmailTransport(GMAIL_USER, GMAIL_APP_PASSWORD);
    await t.sendMail({ from: { name: senderName(EMAIL_FROM), address: GMAIL_USER }, to: mail.to, subject: mail.subject, html, text: emailText(mail),
      attachments: logoPart.map((a) => ({ ...a, cid: LOGO_CID, contentDisposition: "inline" as const })) });
    return;
  }
  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: EMAIL_FROM, to: mail.to, subject: mail.subject, html, text: emailText(mail),
    attachments: logoPart.map((a) => ({ ...a, contentId: LOGO_CID })),
  });
  if (error) throw new Error(`Email failed: ${error.message}`);
}

export const sendVerificationMail = (to: string, url: string) =>
  send({ to, subject: "Confirm your email · J&S Sportswear", preview: "One click to confirm your email and open your portal.",
    heading: "Confirm your email address",
    paragraphs: ["Please confirm that this is your email address, so we can keep you updated about your mockups and orders."],
    cta: { label: "Confirm email", url }, note: "This link works once.",
    reason: "You are receiving this because this email was used for a J&S Sportswear portal account. If that was not you, you can ignore this email." });

export const sendResetMail = (to: string, url: string) =>
  send({ to, subject: "Reset your password · J&S Sportswear", preview: "Choose a new password for your J&S portal. The link is valid for 1 hour.",
    heading: "Reset your password",
    paragraphs: ["We received a request to reset the password for your J&S Sportswear portal."],
    steps: ["Click the button below.", "Choose a new password (at least 8 characters).", "Log in with your email and the new password."],
    cta: { label: "Reset password", url }, note: "For your security, this link is valid for 1 hour and works once. After a reset, you are logged out on all devices.",
    reason: "You are receiving this because a password reset was requested for this email. If you did not ask for it, ignore this email: your password stays the same." });

/** Admin added the customer (owner 2026-12-11: invite-only portal): a link to set their password, valid 7 days. */
export const sendInviteMail = (to: string, clubName: string, url: string) =>
  send({ to, name: clubName, subject: "Your J&S Sportswear portal account is ready", preview: "Set your password to follow your mockups and orders online.",
    heading: "Welcome to the J&S Sportswear portal",
    paragraphs: [
      "We have created a portal account for you. In the portal you can follow your mockups and test prints, and see your orders, shipments and invoices, all in one place.",
    ],
    steps: ["Click \"Set your password\" below.", "Choose a password (at least 8 characters).", "Your portal opens straight away. Next time, log in with this email and your password."],
    cta: { label: "Set your password", url }, note: "This link is personal: it works once and is valid for 7 days. If it has expired, reply to this email and we will send a new one.",
    reason: "You are receiving this because J&S Sportswear created a portal account for this email address." });
