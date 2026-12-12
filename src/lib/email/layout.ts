/**
 * The J&S email design (owner 2026-12-12: "a professional template with our logo and name, and what to do, like in
 * the real world"). One layout for every email the app sends: invites and passwords now; mockup, test print, invoice
 * and dispatch emails later.
 *
 * Built the way email needs it: tables and inline styles (Gmail and Outlook drop <style> and modern CSS), a solid
 * button colour (Outlook ignores gradients), the logo as an inline attachment (cid:) so it shows without a public
 * website, a hidden preview line, and a plain-text copy (fewer emails land in spam). Pure, so it is tested.
 */

export const BRAND = "J&S Sportswear";
/** The logo's content id, used only when the app has no public https address (a computer in development). */
export const LOGO_CID = "jns-logo";

/**
 * Where the email loads the logo from (owner 2026-12-12: an attached logo showed broken and as an attachment).
 * A public https site: its /email-logo.png (88 px, 3 KB, cached a year), the way real emails do it. Otherwise (localhost) null: attach it (cid:).
 */
export const hostedLogo = (appUrl: string) =>
  /^https:\/\//.test(appUrl) && !/\/\/(localhost|127\.)/.test(appUrl) ? `${appUrl.replace(/\/+$/, "")}/email-logo.png` : null;

const INK = "#231F20";
const ORANGE = "#F39A0E";
const MUTED = "#6B6460";
const LINE = "#E7E2DC";
const PAGE = "#F4F1EC";
const FONT = "Arial,Helvetica,sans-serif";

export type EmailContent = {
  subject: string;
  /** The grey line inboxes show after the subject. */
  preview: string;
  /** "Hello Lahore Lions," — no name: "Hello,". */
  name?: string;
  heading: string;
  /** Plain text, one string per paragraph (escaped here). */
  paragraphs: string[];
  /** "What to do next": short numbered steps. */
  steps?: string[];
  cta: { label: string; url: string };
  /** Small line under the button: how long the link works, etc. */
  note?: string;
  /** Why they got it ("You are receiving this because…"). */
  reason: string;
};

export const escapeHtml = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const greeting = (name?: string) => (name?.trim() ? `Hello ${name.trim()},` : "Hello,");

export function emailHtml(c: EmailContent, logoSrc: string | null = null): string {
  const e = escapeHtml;
  const p = (t: string) => `<p style="margin:0 0 14px;font:15px/1.6 ${FONT};color:${INK}">${e(t)}</p>`;
  const steps = c.steps?.length
    ? `<p style="margin:6px 0 8px;font:bold 13px/1.4 ${FONT};color:${INK};text-transform:uppercase;letter-spacing:.04em">What to do next</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px">
        ${c.steps.map((s, i) => `<tr>
          <td valign="top" style="padding:0 10px 8px 0"><div style="width:22px;height:22px;border-radius:11px;background:${ORANGE};font:bold 12px/22px ${FONT};color:${INK};text-align:center">${i + 1}</div></td>
          <td valign="top" style="padding:2px 0 8px;font:14px/1.5 ${FONT};color:${INK}">${e(s)}</td></tr>`).join("")}
      </table>`
    : "";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(c.subject)}</title></head>
<body style="margin:0;padding:0;background:${PAGE}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAGE}">${e(c.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE}">
<tr><td align="center" style="padding:0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border:1px solid ${LINE}">
    <tr><td style="background:${INK};padding:18px 28px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img src="${logoSrc ? e(logoSrc) : `cid:${LOGO_CID}`}" width="44" height="44" alt="J&amp;S" style="display:block;border:0"></td>
        <td valign="middle" style="padding-left:12px;font:bold 18px/1.2 ${FONT};color:#FFFFFF;letter-spacing:.06em;text-transform:uppercase">J&amp;S Sportswear</td>
      </tr></table>
    </td></tr>
    <tr><td style="height:4px;line-height:4px;font-size:0;background:${ORANGE}">&nbsp;</td></tr>
    <tr><td style="padding:30px 28px 8px">
      <h1 style="margin:0 0 18px;font:bold 22px/1.3 ${FONT};color:${INK}">${e(c.heading)}</h1>
      ${p(greeting(c.name))}
      ${c.paragraphs.map(p).join("\n      ")}
      ${steps}
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 12px"><tr>
        <td bgcolor="${ORANGE}" style="background:${ORANGE};border-radius:4px">
          <a href="${e(c.cta.url)}" target="_blank" style="display:inline-block;padding:13px 26px;font:bold 15px/1 ${FONT};color:${INK};text-decoration:none">${e(c.cta.label)}</a>
        </td></tr></table>
      ${c.note ? `<p style="margin:0 0 22px;font:13px/1.5 ${FONT};color:${MUTED}">${e(c.note)}</p>` : ""}
      <p style="margin:0 0 6px;font:12px/1.5 ${FONT};color:${MUTED}">Button not working? Copy this link into your browser:</p>
      <p style="margin:0 0 24px;font:12px/1.5 ${FONT};word-break:break-all"><a href="${e(c.cta.url)}" style="color:${MUTED}">${e(c.cta.url)}</a></p>
      <p style="margin:0 0 4px;font:15px/1.6 ${FONT};color:${INK}">Kind regards,</p>
      <p style="margin:0 0 26px;font:bold 15px/1.6 ${FONT};color:${INK}">The J&amp;S Sportswear team</p>
    </td></tr>
    <tr><td style="border-top:1px solid ${LINE};padding:18px 28px 22px;background:#FAF8F5">
      <p style="margin:0 0 6px;font:12px/1.5 ${FONT};color:${MUTED}">${e(c.reason)}</p>
      <p style="margin:0;font:12px/1.5 ${FONT};color:${MUTED}">Questions? Just reply to this email.</p>
      <p style="margin:10px 0 0;font:11px/1.5 ${FONT};color:${MUTED}">&copy; ${new Date().getFullYear()} ${e(BRAND)}</p>
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

/** The same email as plain text. */
export function emailText(c: EmailContent): string {
  const parts = [c.heading, greeting(c.name), ...c.paragraphs];
  if (c.steps?.length) parts.push(["What to do next:", ...c.steps.map((s, i) => `${i + 1}. ${s}`)].join("\n"));
  parts.push(`${c.cta.label}: ${c.cta.url}`);
  if (c.note) parts.push(c.note);
  parts.push(`Kind regards,\nThe ${BRAND} team`, `${c.reason}\nQuestions? Just reply to this email.`);
  return parts.join("\n\n");
}
