"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { updateProfile, type ProfileState } from "@/app/(auth)/complete-profile/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";

/** One settings section: its name and a line about it on the left, the details on the right (one column on a phone). */
function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-b border-line py-7 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
      <div>
        <h2 className="m-0 text-base font-bold">{title}</h2>
        <p className="m-0 mt-1 text-sm text-muted">{text}</p>
      </div>
      <div className="flex max-w-lg flex-col gap-4">{children}</div>
    </section>
  );
}

/** A detail as text (not editing). */
function Shown({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-semibold">{label}</span>
      <span className={`text-sm ${value ? "" : "text-muted"}`}>{value || "Not added yet"}</span>
    </div>
  );
}

/**
 * The customer's Settings page (owner 2026-11-17: a page under Terms & conditions, not a button in the sidebar; laid
 * out like a proper settings page): the details shown, "Edit" opens them to change, "Save changes" or "Cancel". The
 * login email is shown, not changed here.
 */
export function ProfileForm({ clubName, contactName, phone, email }: { clubName: string; contactName: string; phone: string; email: string }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  // Save stays off until a detail differs from what is saved (owner 2026-11-17).
  const [changed, setChanged] = useState(false);
  const open = (on: boolean) => { setEditing(on); setChanged(false); };
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  // Once per save (not again when the page re-renders): a toast, and back to showing the details.
  const shown = useRef<ProfileState | null>(null);
  useEffect(() => {
    if (state.saved && shown.current !== state) { shown.current = state; toast("Settings saved"); open(false); }
  }, [state, toast]);
  return (
    <form action={action} className="flex max-w-4xl flex-col" onInput={(e) => {
      const f = new FormData(e.currentTarget);
      const now = (k: string) => String(f.get(k) ?? "").trim();
      setChanged(now("clubName") !== clubName.trim() || now("contactName") !== contactName.trim() || now("phone") !== phone.trim());
    }}>
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <p className="m-0 text-sm text-muted">Your account details.</p>
        {!editing && <Button onClick={() => open(true)}>Edit</Button>}
      </div>
      <Section title="Club / company" text="Shown on your mockups and orders.">
        {editing ? <Field label="Club / company name"><Input name="clubName" defaultValue={clubName} required autoComplete="organization" autoFocus /></Field>
          : <Shown label="Club / company name" value={clubName} />}
      </Section>
      <Section title="Your details" text="Who we talk to about your orders.">
        {editing ? <>
          <Field label="Your name"><Input name="contactName" defaultValue={contactName} required autoComplete="name" /></Field>
          <Field label="Phone / WhatsApp"><Input name="phone" type="tel" defaultValue={phone} required autoComplete="tel" /></Field>
        </> : <>
          <Shown label="Your name" value={contactName} />
          <Shown label="Phone / WhatsApp" value={phone} />
        </>}
      </Section>
      <Section title="Login" text="The email you log in with.">
        <Shown label="Email" value={email} />
      </Section>
      {editing && (
        <div className="flex flex-col items-end gap-3 pt-6">
          {state.error && <div className="w-full"><ErrorBox>{state.error}</ErrorBox></div>}
          <div className="flex gap-2">
            <Button onClick={() => open(false)} disabled={pending}>Cancel</Button>
            <Button type="submit" variant="primary" busy={pending} disabled={!changed} title={changed ? undefined : "Nothing changed yet"}>Save changes</Button>
          </div>
        </div>
      )}
    </form>
  );
}
