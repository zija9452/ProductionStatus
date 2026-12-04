import { createHmac, createSign } from "node:crypto";
import { env } from "@/lib/env";

/**
 * Firestore "something changed, go refetch" signal (constitution: Firestore is signal-only, spec 009).
 * Writes `signals/<id> = { ts }` over the Firestore REST API with the service account, so the server needs no
 * Firebase package. Best-effort: never throws, and does nothing when the Firebase env is not set.
 */

/**
 * "admin" for every Admin screen; `i_mockup` / `i_filing` for a department's Incharge; `c_<hash>` per customer and
 * `d_<hash>` per designer (opaque, so a signal carries no user id). `u_<hash>` per staff account: its offline copies
 * are saved again (owner 2026-12-04: only the accounts a change is for ask the server, not all staff).
 */
export type SignalId = "admin" | "i_mockup" | "i_filing" | "checker" | "camera" | `c_${string}` | `d_${string}` | `u_${string}`;

const opaque = (id: string) => createHmac("sha256", env().BETTER_AUTH_SECRET).update(id).digest("hex").slice(0, 24);
export const customerSignalId = (customerId: string): SignalId => `c_${opaque(customerId)}`;
export const designerSignalId = (userId: string): SignalId => `d_${opaque(`designer:${userId}`)}`;
/** One staff account's offline-save signal (spec 019): rung by ringStaff for the accounts a change shows to. */
export const staffSignalId = (userId: string): SignalId => `u_${opaque(`staff:${userId}`)}`;
export const inchargeSignalId = (dept: "mockup" | "filing"): SignalId => `i_${dept}`;

let cached: { token: string; exp: number } | undefined;

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");

async function accessToken(email: string, key: string): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 60 > now) return cached.token;
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) return null;
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: now + j.expires_in };
  return j.access_token;
}

/** Tells open screens listening on `signals/<id>` to refetch. Call after the DB transaction has committed. */
export async function signal(id: SignalId): Promise<void> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const email = process.env.FIREBASE_CLIENT_EMAIL;
  const key = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!project || !email || !key) return;
  try {
    const token = await accessToken(email, key);
    if (!token) return;
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/signals/${id}`, {
      method: "PATCH",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ fields: { ts: { timestampValue: new Date().toISOString() } } }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.warn(`signal ${id}: Firestore ${res.status}`);
  } catch (e) {
    console.warn(`signal ${id} failed:`, e instanceof Error ? e.message : e);
  }
}
