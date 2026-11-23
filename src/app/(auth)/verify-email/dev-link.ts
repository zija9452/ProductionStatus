"use server";

import { readFile } from "node:fs/promises";
import { env } from "@/lib/env";

/**
 * Development only, while no email service is set up: the newest link emailed to `email`
 * (read from the outbox file). Always null in production or when real email is configured.
 */
export async function devEmailLink(email: string): Promise<string | null> {
  if (process.env.NODE_ENV === "production" || env().RESEND_API_KEY) return null;
  try {
    const lines = (await readFile(env().E2E_EMAIL_OUTBOX ?? "test-results/email-outbox.jsonl", "utf8")).trim().split("\n");
    const mail = lines.map((l) => JSON.parse(l) as { to: string; url: string }).reverse().find((m) => m.to === email.toLowerCase());
    return mail?.url ?? null;
  } catch {
    return null;
  }
}
