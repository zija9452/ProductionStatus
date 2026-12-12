import { appendFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { Resend } from "resend";
import { env } from "@/lib/env";

/** Text from the app (a club name) put into the email's HTML safely. */
const escapeHtml = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mail = { to: string; subject: string; heading: string; text: string; cta: string; url: string };

function html({ heading, text, cta, url }: Mail) {
  return `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#231F20">
  <h2 style="text-transform:uppercase;letter-spacing:.02em">J&amp;S Sportswear</h2>
  <h3>${heading}</h3><p>${text}</p>
  <p><a href="${url}" style="display:inline-block;padding:10px 16px;border-radius:6px;background:linear-gradient(90deg,#F39A0E,#FFC72C);color:#231F20;font-weight:600;text-decoration:none">${cta}</a></p>
  <p style="color:#6B6460;font-size:12px">If you did not ask for this, you can ignore this email.</p></div>`;
}

async function send(mail: Mail) {
  const { E2E_EMAIL_OUTBOX, RESEND_API_KEY, EMAIL_FROM } = env();
  if (E2E_EMAIL_OUTBOX || !RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production" && !E2E_EMAIL_OUTBOX) throw new Error("RESEND_API_KEY is not set.");
    const outbox = E2E_EMAIL_OUTBOX ?? "test-results/email-outbox.jsonl";
    await mkdir(dirname(outbox), { recursive: true });
    await appendFile(outbox, JSON.stringify({ to: mail.to, subject: mail.subject, url: mail.url }) + "\n");
    console.log(`[email → ${outbox}] ${mail.subject} · ${mail.to} · ${mail.url}`);
    return;
  }
  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: EMAIL_FROM, to: mail.to, subject: mail.subject, html: html(mail),
  });
  if (error) throw new Error(`Email failed: ${error.message}`);
}

export const sendVerificationMail = (to: string, url: string) =>
  send({ to, url, subject: "Verify your email · J&S Sportswear", heading: "Verify your email",
    text: "Click the button to verify your email and open your portal.", cta: "Verify email" });

export const sendResetMail = (to: string, url: string) =>
  send({ to, url, subject: "Reset your password · J&S Sportswear", heading: "Reset your password",
    text: "Click the button to choose a new password. The link is valid for 1 hour.", cta: "Reset password" });

/** Admin added the customer (owner 2026-12-11: invite-only portal): a link to set their password, valid 7 days. */
export const sendInviteMail = (to: string, clubName: string, url: string) =>
  send({ to, url, subject: "Your J&S Sportswear portal account", heading: "Welcome to the J&S portal",
    text: `An account has been made for ${escapeHtml(clubName || "you")}. Click the button to choose your password and open your portal, where you can follow your mockups and orders. The link works once and is valid for 7 days.`,
    cta: "Set your password" });
