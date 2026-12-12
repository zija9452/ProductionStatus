"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { changePasswordAction, type SecurityState } from "@/app/(portal)/portal/security-actions";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { SettingsCard, Shown } from "./ProfileForm";

/** Password card: change it (current, new with a strength bar, new again). */
function PasswordCard({ email }: { email: string }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<SecurityState, FormData>(changePasswordAction, {});
  const shown = useRef<SecurityState | null>(null);
  useEffect(() => {
    if (state.saved && shown.current !== state) {
      shown.current = state;
      toast("Password changed");
      setOpen(false);
    }
  }, [state, toast]);
  const bad = (f: SecurityState["field"]) => (state.field === f ? true : undefined);
  return (
    <form action={action}>
      <SettingsCard
        id="password" title="Password"
        text="Change it any time, and right away if you think someone else knows it."
        hint={open ? "At least 8 characters. Longer, with letters, numbers and symbols, is safer." : undefined}
        footer={open ? <>
          <Button onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
          <Button type="submit" variant="primary" busy={pending}>Update password</Button>
        </> : <Button onClick={() => setOpen(true)}>Change password</Button>}
      >
        {!open ? (
          <Shown label="Password" value="••••••••••" />
        ) : <>
          {/* The login email, hidden: a password manager then saves the new password against the right account. */}
          <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
          <Field label="Current password">
            <PasswordInput name="current" required autoComplete="current-password" autoFocus aria-invalid={bad("current")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password">
              <PasswordInput name="next" required minLength={8} maxLength={128} meter autoComplete="new-password" aria-invalid={bad("next")} />
            </Field>
            <Field label="Confirm new password">
              <PasswordInput name="confirm" required minLength={8} maxLength={128} autoComplete="new-password" aria-invalid={bad("confirm")} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="signOutOthers" defaultChecked className="size-4 accent-accent" />
            Log out of all other devices
          </label>
          {state.error && <ErrorBox>{state.error}</ErrorBox>}
        </>}
      </SettingsCard>
    </form>
  );
}

/** Settings → Login & security (owner 2026-12-11): the login email, and the password. */
export function SecuritySettings({ email }: { email: string }) {
  return (
    <div className="flex flex-col gap-5">
      <SettingsCard id="login" title="Login" text="The email you log in with. To change it, message us.">
        <Shown label="Email" value={email} />
      </SettingsCard>
      <PasswordCard email={email} />
    </div>
  );
}
