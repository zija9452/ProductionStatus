"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { createRequestUpload, submitSampleRequest } from "@/app/(portal)/portal/[tab]/actions";
import { adminOrderUpload, adminSubmitSample } from "@/app/(staff)/app/new-order/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Textarea } from "@/components/ui/Field";
import { MAX_FILE_BYTES, MSG, SAMPLE_MSG, type DraftFile } from "@/lib/domain/request";
import { friendlyError } from "@/lib/domain/errors";
import { AddFileTile, FileTile, LockNote, Panel } from "./parts";
import { SendingOverlay } from "./SendingOverlay";
import { uploadToTarget } from "./uploads";

type Pending = { tmp: string; name: string; mime: string; progress: number; error?: string; file: File };

/**
 * Spec 020 (owner 2026-12-12): a sample request is only reference pictures and one text box, no articles or styles.
 * The customer sends it from Sample request; Admin sends it for a customer (`customerId`) from Samples → + New sample.
 */
export function SampleForm({ customerId, admin = false }: { customerId: string; admin?: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(() => crypto.randomUUID());
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState<DraftFile[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState("");
  const previews = useRef(new Map<string, string>());
  const [sending, start] = useTransition();
  const home = admin ? "/app/samples" : "/portal/sample";

  async function upload(file: File, tmp = crypto.randomUUID()) {
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const mime = file.type || "application/octet-stream";
    setPending((p) => [...p.filter((x) => x.tmp !== tmp), { tmp, name: file.name, mime, progress: 0, file }]);
    const input = { requestId: id, folder: "designs" as const, fileName: file.name, mime, size: file.size };
    const t = admin ? await adminOrderUpload(customerId, input) : await createRequestUpload(input);
    try {
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data!, file, (progress) => setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
      const fid = crypto.randomUUID();
      if (mime.startsWith("image/")) previews.current.set(fid, URL.createObjectURL(file));
      setFiles((fs) => [...fs, { id: fid, provider: t.data!.provider, key: t.data!.key, name: file.name, mime, size: file.size }]);
      setPending((p) => p.filter((x) => x.tmp !== tmp));
    } catch (e) {
      setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, error: friendlyError(e) } : x)));
    }
  }

  /** A new empty form: Next keeps this page alive in the background, so "+ New sample" must not reopen the sent one. */
  function startOver() {
    setId(crypto.randomUUID());
    setNotes("");
    setFiles([]);
    setPending([]);
    setError("");
  }

  function submit() {
    const e = pending.length ? "Wait until all files finish uploading (or remove the failed ones)."
      : !notes.trim() && files.length === 0 ? SAMPLE_MSG.empty : "";
    setError(e);
    if (e) return;
    start(async () => {
      const draft = { id, notes, files };
      const r = admin ? await adminSubmitSample({ ...draft, customerId }) : await submitSampleRequest(draft);
      if (!r.ok) return setError(r.error);
      router.push(admin ? `/app/samples?open=${encodeURIComponent(r.data!.code)}` : `/portal/sample/${encodeURIComponent(r.data!.code)}`);
      startOver();
    });
  }

  return (
    <>
      {sending && <SendingOverlay />}
      <Panel>
        <Field label="Reference pictures">
          <div className="flex flex-wrap gap-2">
            {files.map((f) => (
              <FileTile key={f.id} name={f.name} mime={f.mime} url={previews.current.get(f.id)}
                onRemove={() => setFiles((fs) => fs.filter((x) => x.id !== f.id))} />
            ))}
            {pending.map((p) => (
              <div key={p.tmp} className="flex flex-col items-center gap-1">
                <FileTile name={p.name} mime={p.mime} progress={p.progress} error={p.error}
                  onRemove={() => setPending((x) => x.filter((y) => y.tmp !== p.tmp))} />
                {p.error && <button type="button" className="cursor-pointer text-[11px] font-semibold text-accent" onClick={() => upload(p.file, p.tmp)}>Retry</button>}
              </div>
            ))}
            <AddFileTile label="Upload" onPick={(fs) => fs.forEach((f) => upload(f))} />
          </div>
        </Field>
        <span className="-mt-1.5 text-xs text-muted">Pictures of what you want, a garment you like, logos…</span>
        <Field label="What do you need?">
          <Textarea rows={6} value={notes} maxLength={5000} onChange={(e) => setNotes(e.target.value)}
            placeholder="Write anything: the product, sizes, fit, colours, what should change from your last order…" />
        </Field>
      </Panel>
      <LockNote>{admin ? "After you send it, this sample is locked and waits in Samples for your approval."
        : "After you send it, this request is locked. Our team reviews it and gets back to you."}</LockNote>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Button onClick={() => { startOver(); router.push(home); }}>Cancel</Button>
        <Button variant="primary" onClick={submit} spinner={false} busy={sending}>Send sample request</Button>
      </div>
    </>
  );
}
