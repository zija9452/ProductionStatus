import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { googleEnabled } from "@/lib/env";
import { LoginForm } from "./login-form";

async function Form() {
  await connection(); // read env at request time, not at build time
  return <LoginForm google={googleEnabled()} />;
}

export default function LoginPage() {
  return (
    <AuthFrame split>
      <Suspense>
        <Form />
      </Suspense>
    </AuthFrame>
  );
}
