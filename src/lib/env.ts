import { z } from "zod";

const optional = z.string().optional().transform((v) => (v ? v : undefined));

const schema = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  /** Google login is offered only when both are set. */
  /**
   * Email (owner 2026-12-12): Gmail with an App password when both GMAIL_* are set, else Resend when its key is set.
   * With neither (development), emails are written to the outbox file instead of being sent.
   */
  GMAIL_USER: optional,
  GMAIL_APP_PASSWORD: optional,
  RESEND_API_KEY: optional,
  /** The logo emails load (owner 2026-12-12: no logo attachment). Empty: <BETTER_AUTH_URL>/email-logo.png on the live site. */
  EMAIL_LOGO_URL: optional,
  EMAIL_FROM: z.string().min(3),
  /** Cloud file storage. Without these (development), files go to .data/uploads. */
  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
  E2E_EMAIL_OUTBOX: optional,
  /** Protected main admin username (cannot be disabled or demoted). */
  SUPER_ADMIN_USERNAME: optional,
  /** 32 bytes base64: encrypts staff passwords that Admin can view. */
  STAFF_PASSWORD_KEY: z.string().refine((k) => Buffer.from(k, "base64").length === 32, "STAFF_PASSWORD_KEY must be 32 bytes (base64)."),
});

let cached: z.infer<typeof schema> | undefined;

/** Validated environment, parsed on first use so builds without secrets still work. */
export function env() {
  cached ??= schema.parse(process.env);
  return cached;
}
