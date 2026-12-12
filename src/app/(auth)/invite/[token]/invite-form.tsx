"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AuthHeading } from "@/components/auth/AuthFrame";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field } from "@/components/ui/Field";
import { acceptInviteAction, type InviteState } from "./actions";

/** Set your password, from the invite link (owner 2026-12-11). */
export function InviteForm({ token, email, clubName }: { token: string; email: string; clubName: string }) {
  const [state, action, pending] = useActionState<InviteState, FormData>(acceptInviteAction, {});
  if (state.expired) return <Expired />;
  return (
    <>
      <AuthHeading title={clubName ? `Welcome, ${clubName}` : "Welcome"} text="Choose a password to open your J&S portal." />
      <form action={action} className="flex flex-col gap-3.5">
        <input type="hidden" name="token" value={token} />
        {/* The email, so the browser's password manager saves the new password for it. */}
        <Field label="Email"><input type="email" name="username" value={email} autoComplete="username" readOnly
          className="w-full rounded-[2px] border border-line bg-sunken px-2.5 py-2 text-sm text-muted" /></Field>
        <Field label="Password">
          <PasswordInput name="password" required minLength={8} maxLength={128} meter autoComplete="new-password" autoFocus
            placeholder="At least 8 characters" aria-invalid={state.field === "password" || undefined} className="h-10" />
        </Field>
        <Field label="Confirm password">
          <PasswordInput name="confirm" required minLength={8} maxLength={128} autoComplete="new-password"
            aria-invalid={state.field === "confirm" || undefined} className="h-10" />
        </Field>
        {state.error && <ErrorBox>{state.error}</ErrorBox>}
        <Button type="submit" variant="primary" className="h-10 w-full justify-center" busy={pending}>{pending ? "Setting up…" : "Set password and continue"}</Button>
      </form>
    </>
  );
}

export function Expired() {
  return (
    <>
      <AuthHeading title="This link can't be used" text="It has expired (links last 7 days) or was already used. Ask J&S Sportswear to send you a new one." />
      <p className="m-0 text-center text-[13px] text-muted">Already set your password? <Link href="/login" className="font-semibold text-accent">Log in</Link></p>
    </>
  );
}
