import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { getUser } from "@/lib/auth/guards";
import { verifyEmailFromCookie } from "@/lib/auth/verify-cookie";
import { VerifyEmail } from "./verify-email";

/** The email comes from an httpOnly cookie (set at sign-up/login) or the signed-in user, never from the URL. */
async function Body() {
  await connection();
  const fromCookie = await verifyEmailFromCookie();
  const u = fromCookie ? null : await getUser();
  const email = fromCookie ?? (u && u !== "disabled" ? u.email : "");
  return <VerifyEmail email={email} />;
}

export default function VerifyEmailPage() {
  return (
    <AuthFrame split>
      <Suspense>
        <Body />
      </Suspense>
    </AuthFrame>
  );
}
