"use client";

import { useActionState } from "react";
import { AuthFrame, AuthHeading } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { completeProfile, type ProfileState } from "./actions";

export default function CompleteProfilePage() {
  const [state, action, pending] = useActionState<ProfileState, FormData>(completeProfile, {});
  return (
    <AuthFrame split>
      <AuthHeading title="One last step" />
      <Note>Tell us your club or company, your name and a phone / WhatsApp number for your orders.</Note>
      {state.error && <ErrorBox>{state.error}</ErrorBox>}
      <form action={action} className="flex flex-col gap-3.5">
        <Field label="Club / company name"><Input name="clubName" required autoComplete="organization" /></Field>
        <Field label="Your name"><Input name="contactName" required autoComplete="name" /></Field>
        <Field label="Phone / WhatsApp"><Input name="phone" type="tel" required autoComplete="tel" /></Field>
        <Button type="submit" variant="primary" className="w-full justify-center" busy={pending}>Continue</Button>
      </form>
    </AuthFrame>
  );
}
