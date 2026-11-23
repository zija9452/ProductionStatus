"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { GoogleIcon, OrDivider } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { authClient } from "@/lib/auth/auth-client";
import { MSG } from "@/lib/domain/auth-rules";
import { logInAction, signUpAction, type FormState } from "./actions";

const toggle = "inline-flex items-center rounded-md px-1.5 py-[5px] text-xs font-semibold text-accent";

/** Sign-up and log-in forms. Both submit to server actions, so they work before JavaScript loads. */
export function LoginForm({ google: googleOn }: { google: boolean }) {
  const params = useSearchParams();
  const mode = params.get("mode") === "login" ? "login" : "signup";
  const [googleError, setGoogleError] = useState("");
  const [signUpState, signUp, signingUp] = useActionState<FormState, FormData>(signUpAction, {});
  const [logInState, logIn, loggingIn] = useActionState<FormState, FormData>(logInAction, {});

  const google = () => {
    if (!googleOn) return setGoogleError("Google login is not set up yet. Please use email and password for now.");
    authClient.signIn.social({ provider: "google", callbackURL: "/portal/status" });
  };
  const error = googleError || (params.get("disabled") ? MSG.disabled : "") || (mode === "signup" ? signUpState.error : logInState.error);

  return (
    <>
      <Note>Create your account or log in. Mockups, orders and invoices in one place.</Note>
      <Button className="w-full justify-center" onClick={google}><GoogleIcon />Continue with Google</Button>
      <OrDivider />
      {error && <ErrorBox>{error}</ErrorBox>}

      {mode === "signup" ? (
        <form action={signUp} className="flex flex-col gap-3.5">
          <Field label="Club / company name"><Input name="clubName" required autoComplete="organization" /></Field>
          <Field label="Your name"><Input name="contactName" required autoComplete="name" /></Field>
          <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
          <Field label="Phone / WhatsApp"><Input name="phone" type="tel" required autoComplete="tel" /></Field>
          <Field label="Password"><Input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
          <Button type="submit" variant="primary" className="w-full justify-center" disabled={signingUp}>Create account</Button>
          <Note>Already have an account? <Link href="/login?mode=login" className={toggle}>Log in</Link></Note>
        </form>
      ) : (
        <form action={logIn} className="flex flex-col gap-3.5">
          <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
          <Field label="Password"><Input name="password" type="password" required autoComplete="current-password" /></Field>
          <Button type="submit" variant="primary" className="w-full justify-center" disabled={loggingIn}>Log in</Button>
          <Note>
            New here? <Link href="/login" className={toggle}>Create account</Link>
            · <Link href="/reset-password" className="font-semibold text-accent">Forgot password?</Link>
          </Note>
        </form>
      )}
    </>
  );
}
