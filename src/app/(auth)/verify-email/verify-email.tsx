"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthHeading } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/Button";
import { Callout, ErrorBox, Note } from "@/components/ui/Field";
import { authClient } from "@/lib/auth/auth-client";
import { devEmailLink } from "./dev-link";

export function VerifyEmail({ email }: { email: string }) {
  const params = useSearchParams();
  const linkError = params.get("error");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [devLink, setDevLink] = useState<string | null>(null);

  useEffect(() => {
    if (email) devEmailLink(email).then(setDevLink);
  }, [email, sent]);

  async function resend() {
    setError("");
    const res = await authClient.sendVerificationEmail({ email, callbackURL: "/portal/status" });
    if (res.error) setError(res.error.message ?? "Could not send the email.");
    else setSent(true);
  }

  return (
    <>
      <AuthHeading title="Check your email" />
      {linkError && <ErrorBox>This verification link has expired or was already used. Send a new one below.</ErrorBox>}
      <Callout>We sent a verification link to <b>{email || "your email"}</b>. Click it to open your portal.</Callout>
      {error && <ErrorBox>{error}</ErrorBox>}
      {devLink && (
        <Callout>
          <b>Development:</b> email is not set up yet, so here is the link that was emailed:{" "}
          <a href={devLink} className="font-semibold text-accent">Verify now</a>
        </Callout>
      )}
      <Button variant="primary" className="w-full justify-center" onClick={resend} disabled={!email || sent}>
        {sent ? "Email sent" : "Resend verification email"}
      </Button>
      <Note>Wrong email? <Link href="/login" className="font-semibold text-accent">Back to login</Link></Note>
    </>
  );
}


