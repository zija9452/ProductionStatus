"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, type ReactNode } from "react";
import { AuthHeading } from "@/components/auth/AuthFrame";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Input } from "@/components/ui/Field";
import { MSG } from "@/lib/domain/auth-rules";
import { logInAction, type FormState } from "./actions";

/** A labelled box with its own message under it (owner 2026-11-25: the mistake shows where it is). */
function Box({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-[13px] font-semibold text-ink">
      <span>{label}</span>
      {children}
      {error ? <span className="text-[12px] font-normal text-bad">{error}</span> : hint ? <span className="text-[12px] font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

/**
 * The customer's Log in (owner 2026-11-25: a real-world page; 2026-12-11: invite-only, so no Create account and no
 * Google). Boxes with their own messages, show password, Caps Lock, and what was typed kept after a mistake. Submits
 * to a server action, so it works before JavaScript loads.
 */
export function LoginForm() {
  const params = useSearchParams();
  const [state, logIn, loggingIn] = useActionState<FormState, FormData>(logInAction, {});
  // A message about one box shows under it; the others (wrong password, too many tries, account off) on top.
  const topError = (params.get("disabled") ? MSG.disabled : "") || (state.field ? "" : state.error);
  const err = (name: string) => (state.field === name ? state.error : undefined);
  const v = (name: string) => state.values?.[name] ?? "";

  return (
    <>
      <AuthHeading title="Welcome back" text="Log in to see your mockups, orders and prices." />
      {topError && <ErrorBox>{topError}</ErrorBox>}
      <form key={JSON.stringify(state.values ?? {})} action={logIn} className="flex flex-col gap-3.5" noValidate>
        <Box label="Email" error={err("email")}>
          <Input name="email" type="email" required autoComplete="email" inputMode="email" autoFocus defaultValue={v("email")} aria-invalid={!!err("email")} className="h-10" />
        </Box>
        <div className="flex flex-col gap-1.5">
          <Box label="Password" error={err("password")}>
            <PasswordInput name="password" required autoComplete="current-password" aria-invalid={!!err("password")} className="h-10" />
          </Box>
          <Link href="/reset-password" className="self-end text-[13px] font-semibold text-accent">Forgot password?</Link>
        </div>
        <Button type="submit" variant="primary" className="h-10 w-full justify-center" busy={loggingIn}>{loggingIn ? "Logging in…" : "Log in"}</Button>
        <p className="m-0 text-center text-[13px] text-muted">New customer? J&amp;S Sportswear sets up your account and emails you a link.</p>
      </form>
    </>
  );
}
