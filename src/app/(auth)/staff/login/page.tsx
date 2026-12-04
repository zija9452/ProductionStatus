"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import { staffLogInAction, type FormState } from "@/app/(auth)/login/actions";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { MSG } from "@/lib/domain/auth-rules";

function StaffLogin() {
  const params = useSearchParams();
  const [state, logIn, pending] = useActionState<FormState, FormData>(staffLogInAction, {});
  const error = state.error ?? (params.get("disabled") ? MSG.disabled : "");

  return (
    <form action={logIn} className="flex flex-col gap-3.5">
      <Note className="text-center">Production status · staff login</Note>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Field label="Username"><Input name="username" required autoComplete="username" autoCapitalize="none" /></Field>
      <Field label="Password"><PasswordInput name="password" required autoComplete="current-password" /></Field>
      <Button type="submit" variant="primary" className="w-full justify-center" busy={pending}>Log in</Button>
      <Note>Forgot password? Ask your admin.</Note>
    </form>
  );
}

export default function StaffLoginPage() {
  return (
    <AuthFrame brand="Staff">
      <Suspense>
        <StaffLogin />
      </Suspense>
    </AuthFrame>
  );
}
