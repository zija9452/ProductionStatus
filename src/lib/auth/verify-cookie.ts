import { cookies } from "next/headers";

/** Email waiting for verification, kept in an httpOnly cookie instead of the URL (no personal data in URLs). */
const NAME = "jns_verify_email";

/** Only from Server Actions / Route Handlers (cookies can't be set while rendering). */
export async function rememberVerifyEmail(email: string) {
  (await cookies()).set(NAME, email, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/verify-email", maxAge: 60 * 60 * 24,
  });
}

export async function verifyEmailFromCookie(): Promise<string | null> {
  return (await cookies()).get(NAME)?.value ?? null;
}
