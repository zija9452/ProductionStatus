"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthHeading } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/Button";
import { Callout, ErrorBox, Note } from "@/components/ui/Field";
import { authClient } from "@/lib/auth/auth-client";
import { useRetryWait, waitMessage } from "@/components/auth/useRetryWait";

export function VerifyEmail({ email }: { email: string }) {
  const params = useSearchParams();
  const linkError = params.get("error");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const wait = useRetryWait();

  async function resend() {
    setError("");
    setSent(false);
    setBusy(true);
    const res = await authClient.sendVerificationEmail({ email, callbackURL: "/portal/status", fetchOptions: wait.fetchOptions });
    if (res.error) setError(res.error.status === 429 ? "wait" : res.error.message ?? "Could not send the email.");
    else setSent(true);
    setBusy(false);
  }

  return (
    <>
      <AuthHeading title="Check your email" />
      {linkError && <ErrorBox>This verification link has expired or was already used. Send a new one below.</ErrorBox>}
      <Callout>We sent a verification link to <b>{email || "your email"}</b>. Click it to open your portal.</Callout>
      {wait.left > 0 ? <ErrorBox>{waitMessage(wait.left)}</ErrorBox> : error && error !== "wait" && <ErrorBox>{error}</ErrorBox>}
      {sent && <Callout>A new link was sent to <b>{email}</b>. Check your inbox and spam folder.</Callout>}
      <Button variant="primary" className="w-full justify-center" onClick={resend} busy={busy} disabled={!email || wait.left > 0}>
        {busy ? "Sending…" : "Resend verification email"}
      </Button>
      <Note>Wrong email? <Link href="/login" className="font-semibold text-accent">Back to login</Link></Note>
    </>
  );
}
