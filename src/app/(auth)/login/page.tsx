import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { LoginForm } from "./login-form";

async function Form() {
  await connection(); // per request (the ?disabled message)
  return <LoginForm />;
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
