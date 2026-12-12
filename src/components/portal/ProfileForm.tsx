"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { updateProfile, type ProfileState } from "@/app/(portal)/portal/profile-actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";

/**
 * One settings card (owner 2026-12-11: like a real app's settings): a title and a line about it on top, the details
 * in the middle, and a grey footer with a hint on the left and the buttons on the right.
 */
export function SettingsCard({ id, title, text, footer, hint, children }: {
  id?: string; title: string; text: string; footer?: ReactNode; hint?: ReactNode; children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border border-line bg-surface">
      <header className="border-b border-line px-5 py-4 phone:px-4">
        <h3 className="m-0 text-base font-bold">{title}</h3>
        <p className="m-0 mt-0.5 text-sm text-muted">{text}</p>
      </header>
      <div className="flex flex-col gap-4 px-5 py-5 phone:px-4">{children}</div>
      {(footer || hint) && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-sunken px-5 py-3 phone:px-4">
          <span className="text-xs text-muted">{hint}</span>
          <span className="ml-auto flex gap-2">{footer}</span>
        </footer>
      )}
    </section>
  );
}

/** A detail as text (not editing): small grey label, the value under it. */
export function Shown({ label, value, empty = "Not added yet" }: { label: string; value: ReactNode; empty?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-semibold text-muted">{label}</span>
      <span className={`break-words text-sm ${value ? "font-medium" : "text-muted"}`}>{value || empty}</span>
    </div>
  );
}

/**
 * The customer's Profile card (owner 2026-11-17: "Edit" opens the details to change, "Save changes" or "Cancel";
 * Save stays off until something differs). The login email and password are in the Login & security cards.
 */
export function ProfileForm({ clubName, contactName, phone }: { clubName: string; contactName: string; phone: string }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [changed, setChanged] = useState(false);
  const open = (on: boolean) => { setEditing(on); setChanged(false); };
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  // Once per save (not again when the page re-renders): a toast, and back to showing the details.
  const shown = useRef<ProfileState | null>(null);
  useEffect(() => {
    if (state.saved && shown.current !== state) { shown.current = state; toast("Profile saved"); open(false); }
  }, [state, toast]);
  return (
    <form action={action} onInput={(e) => {
      const f = new FormData(e.currentTarget);
      const now = (k: string) => String(f.get(k) ?? "").trim();
      setChanged(now("clubName") !== clubName.trim() || now("contactName") !== contactName.trim() || now("phone") !== phone.trim());
    }}>
      <SettingsCard
        id="profile" title="Profile" text="Your club and who we talk to about your orders."
        hint={editing ? "Your club name shows on your mockups, orders and invoices." : undefined}
        footer={editing ? <>
          <Button onClick={() => open(false)} disabled={pending}>Cancel</Button>
          <Button type="submit" variant="primary" busy={pending} disabled={!changed} title={changed ? undefined : "Nothing changed yet"}>Save changes</Button>
        </> : <Button onClick={() => open(true)}>Edit profile</Button>}
      >
        {editing ? <>
          <Field label="Club / company name"><Input name="clubName" defaultValue={clubName} required maxLength={120} autoComplete="organization" autoFocus /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name"><Input name="contactName" defaultValue={contactName} required maxLength={120} autoComplete="name" /></Field>
            <Field label="Phone / WhatsApp"><Input name="phone" type="tel" defaultValue={phone} required autoComplete="tel" placeholder="03xx xxxxxxx or +country code" /></Field>
          </div>
          {state.error && <ErrorBox>{state.error}</ErrorBox>}
        </> : <>
          <Shown label="Club / company name" value={clubName} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Shown label="Your name" value={contactName} />
            <Shown label="Phone / WhatsApp" value={phone} />
          </div>
        </>}
      </SettingsCard>
    </form>
  );
}
