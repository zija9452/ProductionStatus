"use client";

import { useState } from "react";
import { staffAction } from "@/lib/offline/actions";
import { Dialog } from "@/components/ui/Dialog";
import { createStaffMessageUpload, decideTestPrintChangeAction, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { AddFileTile, CameraPick, FileTile } from "@/components/requests/parts";
import { uploadToTarget } from "@/components/requests/uploads";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Select, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";
import { testPrintRounds, tpChangePending } from "@/lib/domain/order-flow";
import { SidePanel } from "./StageTop";
import { SendIcon } from "./QuickForward";
import { BackDesigner, madeBy } from "./AssignDialog";
import { kindOf } from "@/lib/domain/history-kind";

/** Camera (owner 2026-11-16): the sample came back for photos again: who sent it and why, like the designer's red line. */
export function RetakeNote({ r }: { r: StaffDetail["r"] }) {
  const last = r.history.filter((h) => h.toLabel === "Camera").at(-1);
  if (r.at !== "camera" || !last || kindOf(last) !== "sent_back") return null;
  return (
    <p className="m-0 border-l-[3px] border-bad bg-bad-soft px-3 py-2 text-sm whitespace-pre-wrap">
      <b className="text-xs">↩ Photos again · {last.fromLabel}:</b> {last.note || "Take the photos again."}
    </p>
  );
}

/**
 * Camera, test print back from Cutting (owner 2026-11-11; the Filing Incharge before): a button next to the panel
 * title to take photos of the printed sample on the phone and send them to Admin (who sends them on to the customer).
 */
export function TestPrintPhotos({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  if ((d.role !== "incharge" && d.role !== "camera") || !d.actions.includes("tp_photos")) return null;
  return (
    <>
      <Button variant="primary" small title="Take photos of the printed sample; they go to the designer" onClick={() => setOpen(true)}>📷 Take photos</Button>
      {open && <PhotosDialog d={d} onClose={() => setOpen(false)} onDone={onDone} />}
    </>
  );
}

type Pick = { tmp: string; file: File; preview: string };

function PhotosDialog({ d, onClose, onDone }: { d: StaffDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [picks, setPicks] = useState<Pick[]>([]);
  const [main, setMain] = useState<string | null>(null);
  const [backing, setBacking] = useState(false);
  const [backTo, setBackTo] = useState(() => madeBy(d));
  const designer = d.r.designer ?? "designer";
  const tpRev = testPrintRounds(d.r.history).filter((t) => t.result === "changes").length + 1;
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const add = (fs: File[]) => setPicks((x) => [...x, ...fs.filter((f) => f.type.startsWith("image/")).slice(0, 10 - x.length)
    .map((file) => ({ tmp: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }))]);

  async function back() {
    if (!note.trim()) return setError("Write what the designer should change.");
    setBusy(true); setError("");
    const res = await staffAction({ code: d.r.code, action: "back", note: note.trim(), designerId: backTo || null }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} sent back to ${d.designers.find((x) => x.id === backTo)?.name ?? designer}`);
    onClose();
    onDone();
  }

  async function send() {
    if (!picks.length) return setError("Attach at least one photo of the sample.");
    setBusy(true); setError("");
    try {
      const files = [];
      for (const p of picks) {
        const mime = p.file.type || "image/jpeg";
        const t = await createStaffMessageUpload({ code: d.r.code, fileName: p.file.name, mime, size: p.file.size });
        if (!t.ok) throw new Error(t.error);
        await uploadToTarget(t.data, p.file, () => {});
        files.push({ id: p.tmp, provider: t.data.provider, key: t.data.key, name: p.file.name, mime, size: p.file.size });
      }
      // The TP Rev's pictures (main first), sent to Admin with the move (owner 2026-11-06).
      const res = await staffAction({ code: d.r.code, action: "tp_photos", note: note.trim(), files: files as never, mains: [main ?? picks[0].tmp] });
      if (!res.ok) throw new Error(res.error);
    } catch (e) {
      setBusy(false);
      return setError(e instanceof Error && e.message ? e.message : NET_ERROR);
    }
    setBusy(false);
    picks.forEach((p) => URL.revokeObjectURL(p.preview));
    toast(`${d.r.code} · photos saved · with the Filing Incharge`);
    onClose();
    onDone();
  }

  return (
    <SidePanel label="Test print photos" title={<>{backing ? "Back to designer" : "Test print photos"} · {d.r.code} · TP Rev {tpRev}</>} onClose={onClose}
      actions={<>
          <Button small className="!py-2 min-w-20 justify-center" onClick={backing ? () => { setBacking(false); setError(""); } : onClose}>{backing ? "← Back" : "Cancel"}</Button>
          {backing
            ? <Button small className="!py-2 min-w-20 justify-center" variant="primary" busy={busy} disabled={!note.trim()} onClick={() => void back()}>↩ Send back</Button>
            : <Button small className="!py-2 min-w-20 justify-center" variant="primary" busy={busy} disabled={!picks.length} onClick={() => void send()}>{busy ? "Saving…" : "Save"}</Button>}
      </>}>
      <div className="flex flex-col gap-5">
        {backing ? (
          <>
            <BackDesigner d={d} value={backTo} onChange={setBackTo} />
            <Field label="What should change?">
              <Textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tell the designer what to fix, e.g. the red needs to be brighter." />
            </Field>
          </>
        ) : (
          <>
            <RetakeNote r={d.r} />
            <p className="m-0 text-xs text-muted">Photos of the printed sample. &quot;Make main&quot; picks the one shown first. They go to the Filing Incharge, who checks them and sends them to Admin.</p>
            <div className="flex flex-wrap gap-2">
              {picks.map((p) => (
                <FileTile key={p.tmp} name={p.file.name} mime={p.file.type} url={p.preview} href={p.preview}
                  main={(main ?? picks[0]?.tmp) === p.tmp} onMain={busy ? undefined : () => setMain(p.tmp)}
                  onRemove={busy ? undefined : () => { URL.revokeObjectURL(p.preview); setPicks((x) => x.filter((y) => y.tmp !== p.tmp)); if (main === p.tmp) setMain(null); }} />
              ))}
              {picks.length < 10 && d.role !== "camera" && <AddFileTile label="Photo" accept="image/*" onPick={add} />}
            </div>
            {/* Camera (owner 2026-12-01): the wide camera box like Shipment Pictures, the phone's camera only. */}
            {picks.length < 10 && d.role === "camera" && <CameraPick label="Photo" disabled={busy} onPick={add} />}
            <Field label="Note" optional>
              <Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything for the Filing Incharge?" />
            </Field>
          </>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        {/* The sample is not right (owner 2026-11-06): a new file from the designer, still the same TP Rev for the customer. */}
        {/* Camera only photographs (owner 2026-11-11); sending the sample back is the Filing Incharge's. */}
        {!backing && d.role !== "camera" && (
          <button type="button" onClick={() => { setBacking(true); setError(""); }} className="w-fit cursor-pointer self-end border-0 bg-transparent p-0 text-xs font-semibold text-bad hover:underline">
            ↩ Back to designer · {designer}
          </button>
        )}
          </div>
    </SidePanel>
  );
}

/**
 * The Filing Incharge, Camera's photos in (owner 2026-11-16): right → Admin; not right → the designer (a new test
 * print) or Camera (new photos).
 */
export function TestPrintReview({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [backing, setBacking] = useState(false);
  if (!d.actions.includes("tp_ok")) return null;
  return (
    <>
      <Button variant="primary" small busy={busy} onClick={async () => {
        setBusy(true);
        const res = await staffAction({ code: d.r.code, action: "tp_ok", note: "" }).catch(() => ({ ok: false as const, error: NET_ERROR }));
        setBusy(false);
        if (!res.ok) return toast(res.error);
        toast(`${d.r.code} · test print photos sent to Admin`);
        onDone();
      }}><SendIcon /> Send to Admin</Button>
      <Button small busy={busy} onClick={() => setBacking(true)}>↩ Not right</Button>
      {backing && <TpBackDialog d={d} onClose={() => setBacking(false)} onDone={onDone} />}
    </>
  );
}

/**
 * Admin, test print photos in (owner 2026-11-06): a button next to the panel title sends the TP Rev to the customer,
 * who approves it or asks for changes on its card, like a mockup.
 */
export function TestPrintToCustomer({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [backing, setBacking] = useState(false);
  if (d.role !== "admin" || !d.actions.includes("tp_send")) return null;
  return (
    <>
      <Button variant="primary" small busy={busy} onClick={async () => {
        setBusy(true);
        const res = await staffAction({ code: d.r.code, action: "tp_send", note: "" }).catch(() => ({ ok: false as const, error: NET_ERROR }));
        setBusy(false);
        if (!res.ok) return toast(res.error);
        toast(`${d.r.code} · test print sent to the customer`);
        onDone();
      }}><SendIcon /> Send test print to customer</Button>
      {/* Owner 2026-11-11: photos not clear → Camera; the sample not right → the designer or the Filing Incharge. */}
      {d.actions.includes("back") && <Button small busy={busy} onClick={() => setBacking(true)}>↩ Back</Button>}
      {backing && <TpBackDialog d={d} onClose={() => setBacking(false)} onDone={onDone} />}
    </>
  );
}

/** Admin sends the test print photos back (owner 2026-11-11): to Camera, the designer or the Filing Incharge, with a note. */
function TpBackDialog({ d, onClose, onDone }: { d: StaffDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const designer = d.r.designer ?? "designer";
  // The Filing Incharge on Camera's photos (owner 2026-11-16): the designer or Camera, not themselves.
  const incharge = d.role === "incharge";
  // A dropdown, the Filing Incharge by default for Admin (owner 2026-11-11).
  const options: (readonly ["incharge" | "designer" | "camera", string, string])[] = [
    ...(incharge ? [] : [["incharge", "Filing Incharge", "The Incharge looks at the sample and decides."] as const]),
    ["designer", `Designer · ${designer}`, "The sample is not right: a new file, and the whole test print again."],
    ["camera", "Camera", "The photos are not clear: take them again."],
  ];
  const [to, setTo] = useState(options[0][0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const name = options.find((o) => o[0] === to)![1];

  async function send() {
    if (!note.trim()) return setError("Write why it goes back.");
    setBusy(true); setError("");
    const res = await staffAction({ code: d.r.code, action: "back", note: note.trim(), backTo: to }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} sent back to ${name}`);
    onClose();
    onDone();
  }

  return (
    <Dialog label="Send test print back" title={<>Send back · {d.r.code}</>} onClose={onClose}>
      <Field label="Send back to">
        <Select value={to} onChange={(e) => setTo(e.target.value as typeof to)}>
          {options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </Select>
      </Field>
      <span className="-mt-1 text-xs text-muted">{options.find((o) => o[0] === to)![2]}</span>
      <Field label="Why?">
        <Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)}
          placeholder={to === "camera" ? "e.g. the photos are blurry, take them in daylight" : "e.g. the red is too dark"} />
      </Field>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" busy={busy} disabled={!note.trim()} onClick={() => void send()}>↩ Back to {name}</Button>
      </div>
    </Dialog>
  );
}

/**
 * Admin: the customer asked for a change on an approved test print (owner 2026-11-06). Accept → a new test print round
 * (the part comes back to Admin to assign); Decline → the approval stays. The customer is told either way.
 */
export function TestPrintChangeDecision({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const asked = d.role === "admin" && d.r.type === "order" ? tpChangePending(d.r.history) : null;
  if (!asked) return null;
  return (
    <>
      <Button variant="primary" small onClick={() => setOpen(true)}>⚠ Change request</Button>
      {open && <ChangeDialog d={d} note={asked.note} what={asked.kind === "approve" ? `Approve Rev ${asked.n} instead` : `Changes on Rev ${asked.n ?? ""}`.trim()}
        switching={asked.kind === "approve"} onClose={() => setOpen(false)} onDone={onDone} />}
    </>
  );
}

function ChangeDialog({ d, note: asked, what, switching, onClose, onDone }: { d: StaffDetail; note: string; what: string; switching: boolean; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(accept: boolean) {
    setBusy(true); setError("");
    const res = await decideTestPrintChangeAction({ code: d.r.code, accept, note }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(accept ? `${d.r.code} · change accepted · new test print` : `${d.r.code} · change declined`);
    onClose();
    onDone();
  }
  return (
    <Dialog label="Change request" title={<>Change request · {d.r.code}</>} onClose={onClose}>
        <p className="m-0 text-xs text-muted">{switching
          ? "The customer asks to approve another test print Rev. Accept sends it to the Filing Incharge to make all sizes from that Rev; decline keeps the approval."
          : "The customer approved the test print and now asks for a change. Accept starts a new test print (it comes back to you to assign); decline keeps the approval."}</p>
        <p className="m-0 bg-warn-soft px-2.5 py-1.5 text-sm whitespace-pre-wrap"><b className="text-xs">Customer · {what}{asked ? ":" : ""}</b> {asked}</p>
        <Field label="Reply to the customer" optional>
          <Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Close</Button>
          <Button busy={busy} onClick={() => void go(false)}>Decline</Button>
          <Button variant="primary" busy={busy} onClick={() => void go(true)}>{switching ? "✓ Accept · approve this Rev" : "✓ Accept · new test print"}</Button>
        </div>
    </Dialog>
  );
}

/**
 * Filing Incharge, the printed test print is with Camera (owner 2026-11-11): "✓ Received" (takes it off the Inbox;
 * Camera sends the photos), or "↩ Not right" with what to change, which sends it back to the designer for a new file
 * (same TP Rev for the customer). Not right stays offered after Received, until Camera has sent the photos.
 */
export function TestPrintReceived({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [backing, setBacking] = useState(false);
  const [backTo, setBackTo] = useState(() => madeBy(d));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  // Also when Admin sent it to the Incharge (owner 2026-11-11): only "↩ Not right" then.
  // Once Camera's photos are in, TestPrintReview has the buttons (owner 2026-11-16); this is for the wait.
  if (d.role !== "incharge" || d.r.at !== "camera" || !d.actions.includes("back")) return null;
  const designer = d.r.designer ?? "designer";

  async function back() {
    if (!note.trim()) return setError("Write what the designer should change.");
    setBusy(true); setError("");
    const res = await staffAction({ code: d.r.code, action: "back", note: note.trim(), designerId: backTo || null }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} sent back to ${d.designers.find((x) => x.id === backTo)?.name ?? designer}`);
    setBacking(false);
    onDone();
  }

  return (
    <>
      {/* Owner 2026-11-16: just a note while Camera takes the photos, not a button. */}
      <span className="inline-flex items-center border border-line px-2.5 py-1.5 text-xs font-semibold text-muted opacity-70" aria-disabled="true">⏳ Waiting for photos</span>
      <Button small busy={busy} onClick={() => setBacking(true)}>↩ Not right</Button>
      {backing && (
        <Dialog label="Test print not right" title={<>Back to designer · {d.r.code}</>} onClose={() => setBacking(false)}>
          <p className="m-0 text-xs text-muted">The designer makes a new file and it is printed again. For the customer it stays the same TP Rev.</p>
          <BackDesigner d={d} value={backTo} onChange={setBackTo} />
          <Field label="What should change?">
            <Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. the red is too dark, make it brighter" />
          </Field>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex justify-end gap-2">
            <Button onClick={() => setBacking(false)}>Cancel</Button>
            <Button variant="primary" busy={busy} disabled={!note.trim()} onClick={() => void back()}>↩ Send back</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
