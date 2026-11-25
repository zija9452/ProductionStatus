"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState, type ReactNode } from "react";
import { AuthHeading, GoogleIcon, OrDivider } from "@/components/auth/AuthFrame";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Input } from "@/components/ui/Field";
import { authClient } from "@/lib/auth/auth-client";
import { MSG } from "@/lib/domain/auth-rules";
import { logInAction, signUpAction, type FormState } from "./actions";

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
 * The customer's Log in and Create account (owner 2026-11-25: a real-world page): tabs, Google, boxes with their own
 * messages, show password, Caps Lock, a strength bar, and what was typed kept after a mistake. Both forms submit to
 * server actions, so they work before JavaScript loads. Log in first: most visits are returning customers.
 */
export function LoginForm({ google: googleOn }: { google: boolean }) {
  const params = useSearchParams();
  const mode = params.get("mode") === "signup" ? "signup" : "login";
  const [googleError, setGoogleError] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);
  const [signUpState, signUp, signingUp] = useActionState<FormState, FormData>(signUpAction, {});
  const [logInState, logIn, loggingIn] = useActionState<FormState, FormData>(logInAction, {});
  const state = mode === "signup" ? signUpState : logInState;

  const google = () => {
    if (!googleOn) return setGoogleError("Google login is not set up yet. Please use email and password for now.");
    setGoogleBusy(true);
    void authClient.signIn.social({ provider: "google", callbackURL: "/portal/status" }).catch(() => setGoogleBusy(false));
  };
  // A message about one box shows under it; the others (wrong password, too many tries, account off) on top.
  const topError = googleError || (params.get("disabled") ? MSG.disabled : "") || (state.field ? "" : state.error);
  const err = (name: string) => (state.field === name ? state.error : undefined);
  const v = (name: string) => state.values?.[name] ?? "";
  const tab = (m: "login" | "signup", label: string) => (
    <Link href={m === "login" ? "/login" : "/login?mode=signup"} role="tab" aria-selected={mode === m} replace scroll={false}
      className={`flex-1 py-2 text-center text-sm font-semibold ${mode === m ? "bg-surface text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]" : "text-muted hover:text-ink"}`}>
      {label}
    </Link>
  );

  return (
    <>
      <AuthHeading title={mode === "login" ? "Welcome back" : "Create your account"}
        text={mode === "login" ? "Log in to see your mockups, orders and prices." : "For clubs, schools and teams ordering from J&S."} />
      <div role="tablist" aria-label="Log in or create account" className="flex gap-1 bg-sunken p-1">
        {tab("login", "Log in")}
        {tab("signup", "Create account")}
      </div>
      <Button className="h-10 w-full justify-center" onClick={google} busy={googleBusy}><GoogleIcon />Continue with Google</Button>
      <OrDivider />
      {topError && <ErrorBox>{topError}</ErrorBox>}

      {mode === "signup" ? (
        // key: a new answer refills the boxes with what was typed (defaultValue is read once).
        // Two boxes a line on a wide screen (owner 2026-11-25: it fits one screen like Log in).
        <form key={JSON.stringify(signUpState.values ?? {})} action={signUp} className="flex flex-col gap-3.5" noValidate>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Box label="Club / company" error={err("clubName")}>
              <Input name="clubName" required autoComplete="organization" defaultValue={v("clubName")} aria-invalid={!!err("clubName")} className="h-10" />
            </Box>
            <Box label="Your name" error={err("contactName")}>
              <Input name="contactName" required autoComplete="name" defaultValue={v("contactName")} aria-invalid={!!err("contactName")} className="h-10" />
            </Box>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Box label="Email" error={err("email")}>
              <Input name="email" type="email" required autoComplete="email" inputMode="email" defaultValue={v("email")} aria-invalid={!!err("email")} className="h-10" />
            </Box>
            <Box label="Phone / WhatsApp" error={err("phone")}>
              <Input name="phone" type="tel" required autoComplete="tel" inputMode="tel" title="Pakistan: 03xx xxxxxxx. Other countries: start with + and the country code."
                defaultValue={v("phone")} aria-invalid={!!err("phone")} className="h-10" />
            </Box>
          </div>
          <Box label="Password" error={err("password")}>
            <PasswordInput name="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" meter aria-invalid={!!err("password")} className="h-10" />
          </Box>
          <Button type="submit" variant="primary" className="h-10 w-full justify-center" busy={signingUp}>{signingUp ? "Creating account…" : "Create account"}</Button>
          <p className="m-0 text-center text-[13px] text-muted">Already have an account? <Link href="/login" className="font-semibold text-accent">Log in</Link></p>
        </form>
      ) : (
        <form key={JSON.stringify(logInState.values ?? {})} action={logIn} className="flex flex-col gap-3.5" noValidate>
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
          <p className="m-0 text-center text-[13px] text-muted">New to J&amp;S? <Link href="/login?mode=signup" className="font-semibold text-accent">Create an account</Link></p>
        </form>
      )}
    </>
  );
}
