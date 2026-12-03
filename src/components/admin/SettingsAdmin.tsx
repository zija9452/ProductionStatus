"use client";

import { useState } from "react";
import { setFolderPin } from "@/app/(staff)/app/folder-actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field } from "@/components/ui/Field";
import { SecretInput } from "@/components/ui/SecretInput";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";

const when = (d: string) => new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

type PinInfo = { set: boolean; pin: string | null; at: string | null; by: string | null };

/**
 * Administration → Settings (owner 2026-11-16): the print-files folder PIN, shown here (kept as plain text) with an
 * eye, and changed in place. Picking or changing a PC's folder (the server, or a USB when it is down) asks it.
 */
export function SettingsAdmin({ pin }: { pin: PinInfo }) {
  const toast = useToast();
  const [editing, setEditing] = useState(!pin.set);
  const [shown, setShown] = useState(false);
  const [a, setA] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!/^\d{4,12}$/.test(a)) return setError("Use 4 to 12 digits.");
    setBusy(true); setError("");
    const res = await setFolderPin(a).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setA(""); setEditing(false); setShown(false);
    toast("Folder PIN saved");
  }

  return (
    <section aria-label="Folder PIN" className="flex max-w-xl flex-col gap-5">
      <header className="flex flex-col gap-1 border-b border-line pb-4">
        <h2 className="m-0 text-base font-bold">Print files folder PIN</h2>
        <p className="m-0 text-sm text-muted">Asked when a PC picks or changes where print files are saved: the local server, or a USB when the server is down.</p>
      </header>

      <dl className="m-0 grid grid-cols-[140px_minmax(0,1fr)] items-center gap-x-5 gap-y-3 text-sm">
        <dt className="text-muted">PIN</dt>
        <dd className="m-0 flex items-center gap-2">
          {!pin.set ? <span className="font-semibold text-bad">Not set · anyone can change the folder</span>
            : pin.pin === null ? <span className="text-muted">Saved before · set it again to see it here</span>
            : (
              <>
                <span className="font-mono text-lg font-bold tracking-[.25em]">{shown ? pin.pin : "•".repeat(pin.pin.length)}</span>
                <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide PIN" : "Show PIN"} title={shown ? "Hide PIN" : "Show PIN"}
                  className="grid size-8 cursor-pointer place-items-center text-muted hover:text-ink">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
                    {!shown && <path d="M3 3l18 18" />}
                  </svg>
                </button>
              </>
            )}
        </dd>
        {pin.at && (
          <>
            <dt className="text-muted">Last changed</dt>
            <dd className="m-0">{when(pin.at)}{pin.by ? <span className="text-muted"> · {pin.by}</span> : null}</dd>
          </>
        )}
      </dl>

      {editing ? (
        <form className="flex flex-col gap-3 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <Field label={pin.set ? "New PIN" : "PIN"}>
            <SecretInput autoFocus inputMode="numeric" autoComplete="off" maxLength={12} placeholder="4 to 12 digits" value={a}
              onChange={(e) => { setA(e.target.value.replace(/\D/g, "")); setError(""); }} aria-invalid={!!error} />
          </Field>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex gap-2">
            <Button type="submit" variant="primary" busy={busy}>Save PIN</Button>
            {pin.set && <Button onClick={() => { setEditing(false); setA(""); setError(""); }}>Cancel</Button>}
          </div>
        </form>
      ) : (
        <Button className="self-start" onClick={() => setEditing(true)}>Change PIN</Button>
      )}
    </section>
  );
}
