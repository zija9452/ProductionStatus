"use client";

import { useEffect, useRef, useState } from "react";
import { checkFolderPin, folderPinNeeded } from "@/app/(staff)/app/folder-actions";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Field, Input } from "@/components/ui/Field";
import { SecretInput } from "@/components/ui/SecretInput";
import { NET_ERROR } from "@/lib/domain/request";
import { folderRoot, pickShareFolder, setFolderRoot } from "@/lib/storage/share-client";

type Dir = Awaited<ReturnType<typeof pickShareFolder>>;

/**
 * Picks this PC's print-files folder (owner 2026-11-16): the server, or a USB when it is down. Asks Admin's folder
 * PIN first (when one is set); then "Choose folder" opens the window (the browser only opens it from a click); then
 * the person writes where that folder is (owner 2026-11-20: in this order; the browser never tells it; empty = the
 * server) and Save keeps both.
 */
export function FolderPicker({ onPicked, onClose }: { onPicked: (dir: Dir) => void | Promise<void>; onClose: () => void }) {
  const [step, setStep] = useState<"loading" | "pin" | "pick" | "path">("loading");
  // The folder just chosen, kept until its location is written and saved.
  const [dir, setDir] = useState<Dir | null>(null);
  // The folder window is open (owner 2026-11-20: a second click gave "File picker already active").
  const opening = useRef(false);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [path, setPath] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    folderPinNeeded().then((need) => setStep(need ? "pin" : "pick")).catch(() => { setError(NET_ERROR); setStep("pin"); });
    folderRoot().then((r) => setPath(r ?? "")).catch(() => {});
  }, []);

  async function check() {
    if (!pin.trim()) return setError("Enter the PIN.");
    setBusy(true); setError("");
    const res = await checkFolderPin(pin.trim()).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setStep("pick");
  }

  async function pick() {
    if (opening.current) return;
    opening.current = true; setOpen(true); setError("");
    try {
      setDir(await pickShareFolder());
      setStep("path");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      // Another folder window is still open somewhere on this page: that one counts.
      if (e instanceof Error && /already active/i.test(e.message)) return setError("A folder window is already open. Choose the folder there, or close it and try again.");
      setError(e instanceof Error && e.message ? e.message : "Couldn't use that folder. Try again.");
    } finally {
      opening.current = false; setOpen(false);
    }
  }

  async function save() {
    if (!dir) return setStep("pick");
    setError(""); setBusy(true);
    try {
      // Kept on this PC for Copy path (empty: the server's path).
      await setFolderRoot(path);
      await onPicked(dir);
      onClose();
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error && e.message ? e.message : "Couldn't use that folder. Try again.");
    }
  }

  if (step === "loading") return null;
  return (
    <Dialog label="Print files folder" title="Print files folder" onClose={onClose}>
      {step === "pin" ? (
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void check(); }}>
          <p className="m-0 text-sm text-muted">Only Admin changes where this PC saves print files. Enter the folder PIN.</p>
          <Field label="PIN">
            <SecretInput autoFocus inputMode="numeric" autoComplete="off" maxLength={12} value={pin}
              onChange={(e) => { setPin(e.target.value); setError(""); }} aria-invalid={!!error} />
          </Field>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex justify-end gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" busy={busy}>Continue</Button>
          </div>
        </form>
      ) : step === "pick" ? (
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void pick(); }}>
          <p className="m-0 text-sm text-muted">Pick the folder print files are saved in: the local server, or a USB when the server is down. This PC keeps it until it is changed again.</p>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex justify-end gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" busy={open}>Choose folder</Button>
          </div>
        </form>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <p className="m-0 text-sm text-muted">Chosen: <b className="font-mono text-ink">{dir?.name}</b>. Now write where this folder is.</p>
          <Field label="Folder path" optional>
            <Input autoFocus value={path} maxLength={300} className="font-mono" placeholder={"\\\\srv-1\\F"}
              onChange={(e) => { setPath(e.target.value); setError(""); }} />
          </Field>
          <span className="-mt-2 text-xs text-muted">Where the folder is, e.g. <span className="font-mono">E:\</span> for a USB. Empty = the server. Used for Copy path.</span>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex justify-end gap-2">
            <Button disabled={busy} onClick={() => { setError(""); setStep("pick"); }}>← Choose again</Button>
            <Button type="submit" variant="primary" busy={busy}>Save</Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
