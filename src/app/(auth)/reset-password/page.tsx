"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthFrame, AuthHeading } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/Button";
import { Callout, ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { authClient } from "@/lib/auth/auth-client";
import { useRetryWait, waitMessage } from "@/components/auth/useRetryWait";

function ResetPassword() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const [error, setError] = useState(params.get("error") ? "This reset link has expired or was already used. Ask for a new one." : "");
  const [sent, setSent] = useState(false);
  const wait = useRetryWait();
  const [busy, setBusy] = useState(false);

  async function requestLink(form: FormData) {
    setError("");
    setBusy(true);
    const res = await authClient.requestPasswordReset({ email: String(form.get("email")), redirectTo: "/reset-password", fetchOptions: wait.fetchOptions });
    if (res.error) setError(res.error.status === 429 ? "wait" : res.error.message ?? "Could not send the email.");
    else setSent(true);
    setBusy(false);
  }

  async function setPassword(form: FormData) {
    setError("");
    const res = await authClient.resetPassword({ newPassword: String(form.get("password")), token: token! });
    if (res.error) setError(res.error.message ?? "Could not reset the password.");
    else router.push("/login");
  }

  return (
    <>
      <AuthHeading title={token ? "Choose a new password" : "Reset password"} text={token ? undefined : "We will email you a link to set a new password."} />
      {wait.left > 0 ? <ErrorBox>{waitMessage(wait.left)}</ErrorBox> : error && error !== "wait" && <ErrorBox>{error}</ErrorBox>}
      {token && !error ? (
        <form action={setPassword} className="flex flex-col gap-3.5">
          <Field label="New password"><Input name="password" type="password" minLength={8} required autoComplete="new-password" /></Field>
          <Button type="submit" variant="primary" className="w-full justify-center">Save new password</Button>
        </form>
      ) : sent ? (
        <Callout>If an account exists for this email, a reset link is on its way. It is valid for 1 hour.</Callout>
      ) : (
        <form action={requestLink} className="flex flex-col gap-3.5">
          <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
          <Button type="submit" variant="primary" className="w-full justify-center" busy={busy} disabled={wait.left > 0}>{busy ? "Sending…" : "Send reset link"}</Button>
        </form>
      )}
      <Note><Link href="/login" className="font-semibold text-accent">Back to login</Link></Note>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthFrame split>
      <Suspense>
        <ResetPassword />
      </Suspense>
    </AuthFrame>
  );
}
