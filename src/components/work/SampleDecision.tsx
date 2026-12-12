"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { approveSample, approveSampleDesign, declineSample, sampleOrderOptions, sampleProducts, sampleUpload } from "@/app/(staff)/app/sample-actions";
import { uploadToTarget } from "@/components/requests/uploads";
import { MAX_FILE_BYTES, MSG, type DraftFile } from "@/lib/domain/request";
import { ProductPicker } from "@/components/requests/ProductPicker";
import { AddFileTile, CatCard, FileTile } from "@/components/requests/parts";
import type { CatalogProduct } from "@/lib/requests/products";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Field, Select, Textarea } from "@/components/ui/Field";
import { friendlyError } from "@/lib/domain/errors";
import { SheetForm } from "@/components/requests/SheetForm";
import { sizeCounts, totalPieces, type Sheet } from "@/lib/domain/sheet";

/**
 * One article of the sample: its product (`categoryId`) and style. No "what changes" (owner 2026-12-12: the changes
 * come in the new size spec, and most samples are for a fabric).
 */
type Row = { id: string; categoryId: string; style: string; desc: string; fileIds: string[];
  /** Admin's own pictures for this article (owner 2026-12-12), uploaded here. */
  uploads: DraftFile[] };
type Pending = { tmp: string; rowId: string; name: string; mime: string; progress: number; error?: string; file: File };
/** The sample's reference pictures (design 1). */
type Ref = { id: string; name: string; mime: string; url: string };

/**
 * Spec 020 (owner 2026-12-12): Admin's decision on a sample request that has no articles yet. Approve = choose its
 * products (Category → Product → Style, only styles on for this customer) with what changes; Decline = a reason the
 * customer sees. Asking the customer first is in the customer chat, as on any request.
 */
export function SampleDecision({ code, notes, refs, onDone }: { code: string;
  /** The customer's text and reference pictures: each article starts with them; Admin keeps what is for it. */
  notes: string; refs: Ref[]; onDone: () => void }) {
  const [open, setOpen] = useState<"approve" | "decline" | null>(null);
  return (
    <div className="flex flex-col gap-2.5 border-l-[3px] border-brand bg-sunken px-3 py-2.5 text-sm">
      <span><b>Sample request</b> · approve it with the products to make, or decline it. To ask the customer first, use the customer chat.</span>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" small onClick={() => setOpen("approve")}>✓ Approve…</Button>
        <Button small onClick={() => setOpen("decline")}>Decline…</Button>
      </div>
      {open === "approve" && <ApproveDialog code={code} notes={notes} refs={refs} onClose={() => setOpen(null)} onDone={onDone} />}
      {open === "decline" && <DeclineDialog code={code} onClose={() => setOpen(null)} onDone={onDone} />}
    </div>
  );
}

function ApproveDialog({ code, notes, refs, onClose, onDone }: { code: string; notes: string; refs: Ref[]; onClose: () => void; onDone: () => void }) {
  const [catalog, setCatalog] = useState<CatalogProduct[] | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  // The products load once, when the pop-up opens.
  useEffect(() => {
    sampleProducts(code).then((r) => (r.ok ? setCatalog(r.data!) : setError(r.error))).catch((e) => setError(friendlyError(e)));
  }, [code]);
  const byId = new Map((catalog ?? []).map((p) => [p.id, p] as const));
  const set = (id: string, fn: (r: Row) => Row) => setRows((rs) => rs.map((r) => (r.id === id ? fn(r) : r)));
  // A tile adds an article card, as in the mockup form; one style is chosen for it straight away.
  // Like the mockup form: the tiles until the first article, then "+ Add another article" brings them back.
  const [picking, setPicking] = useState(false);
  const add = (p: CatalogProduct) => {
    // Each article starts with the customer's text and all their pictures (owner 2026-12-12); Admin keeps what is for it.
    setRows((rs) => [...rs, { id: crypto.randomUUID(), categoryId: p.id, style: p.styles.length === 1 ? p.styles[0] : "", desc: notes, fileIds: refs.map((x) => x.id), uploads: [] }]);
    setPicking(false);
  };

  const [pending, setPending] = useState<Pending[]>([]);
  const previews = useRef(new Map<string, string>());
  async function upload(rowId: string, file: File, tmp = crypto.randomUUID()) {
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const mime = file.type || "application/octet-stream";
    setPending((p) => [...p.filter((x) => x.tmp !== tmp), { tmp, rowId, name: file.name, mime, progress: 0, file }]);
    const t = await sampleUpload(code, { requestId: crypto.randomUUID(), folder: "items", fileName: file.name, mime, size: file.size });
    try {
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data!, file, (progress) => setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
      const id = crypto.randomUUID();
      if (mime.startsWith("image/")) previews.current.set(id, URL.createObjectURL(file));
      set(rowId, (r) => ({ ...r, uploads: [...r.uploads, { id, provider: t.data!.provider, key: t.data!.key, name: file.name, mime, size: file.size }] }));
      setPending((p) => p.filter((x) => x.tmp !== tmp));
    } catch (e) {
      setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, error: friendlyError(e) } : x)));
    }
  }

  function save() {
    if (!rows.length) return setError("Add at least one article.");
    if (pending.length) return setError("Wait until all files finish uploading (or remove the failed ones).");
    const missing = rows.findIndex((r) => !r.style);
    if (missing >= 0) return setError(`Article ${missing + 1}: choose a style.`);
    setError("");
    start(async () => {
      const r = await approveSample({ code, products: rows.map(({ id, categoryId, style, desc, fileIds, uploads }) => ({ id, categoryId, style, desc, fileIds, uploads })) });
      if (!r.ok) return setError(r.error);
      onClose();
      onDone();
    });
  }

  return (
    <Dialog title={`Approve ${code}`} onClose={onClose} wide>
      <p className="m-0 text-sm text-muted">Choose each article the sample needs, as in a mockup request. Each one gets its own mockup.</p>
      {catalog === null && !error && <p className="m-0 text-sm text-muted">Loading articles…</p>}
      {catalog && !rows.length && (
        <ProductPicker catalog={catalog} items={rows} onAdd={add}
          empty="No style is on for this customer yet. In Administration, open the customer's Catalog, add the size spec and turn the style on." />
      )}
      {rows.map((row, n) => {
        const p = byId.get(row.categoryId);
        return (
          <CatCard key={row.id}>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-col">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[.1em] text-muted">Article {n + 1}{p?.groups[0] ? ` · ${p.groups[0].name}` : ""}</span>
                <b className="font-display text-xl uppercase tracking-[.02em]">{p?.name ?? "–"}</b>
              </div>
              <Button small disabled={busy} onClick={() => setRows((rs) => rs.filter((r) => r.id !== row.id))}>Remove</Button>
            </div>
            <div className="grid max-w-xl grid-cols-1 gap-3 min-[520px]:grid-cols-2">
              <Field label="Style">
                <Select value={row.style} disabled={busy} required onChange={(e) => set(row.id, (r) => ({ ...r, style: e.target.value }))}>
                  {!row.style && <option value="">Choose a style</option>}
                  {p?.styles.map((st) => <option key={st} value={st}>{st}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="Mockup description" optional>
              <Textarea rows={3} maxLength={5000} value={row.desc} disabled={busy} placeholder="What the designer should make for this article"
                onChange={(e) => set(row.id, (r) => ({ ...r, desc: e.target.value }))} />
            </Field>
            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">{refs.length ? "Pictures for this article · untick the customer's that are not for it, or upload your own" : "Pictures for this article"}</span>
                <div className="flex flex-wrap gap-2.5">
                  {refs.map((x) => {
                    const on = row.fileIds.includes(x.id);
                    return (
                      <div key={x.id} className={`flex flex-col items-center gap-1 ${on ? "" : "opacity-45"}`}>
                        <FileTile name={x.name} mime={x.mime} url={x.url} href={x.url} />
                        <label className="flex cursor-pointer items-center gap-1 text-[11px]">
                          <input type="checkbox" checked={on} disabled={busy} className="size-3.5 accent-[var(--brand)]"
                            onChange={() => set(row.id, (r) => ({ ...r, fileIds: on ? r.fileIds.filter((i) => i !== x.id) : [...r.fileIds, x.id] }))} />
                          Use
                        </label>
                      </div>
                    );
                  })}
                  {row.uploads.map((u) => (
                    <FileTile key={u.id} name={u.name} mime={u.mime} url={previews.current.get(u.id)}
                      onRemove={() => set(row.id, (r) => ({ ...r, uploads: r.uploads.filter((x) => x.id !== u.id) }))} />
                  ))}
                  {pending.filter((x) => x.rowId === row.id).map((x) => (
                    <div key={x.tmp} className="flex flex-col items-center gap-1">
                      <FileTile name={x.name} mime={x.mime} progress={x.progress} error={x.error} onRemove={() => setPending((p) => p.filter((y) => y.tmp !== x.tmp))} />
                      {x.error && <button type="button" className="cursor-pointer text-[11px] font-semibold text-accent" onClick={() => upload(row.id, x.file, x.tmp)}>Retry</button>}
                    </div>
                  ))}
                  <AddFileTile label="Upload" onPick={(fs) => fs.forEach((file) => upload(row.id, file))} />
                </div>
              </div>
          </CatCard>
        );
      })}
      {/* The tiles again under the cards, where the button was, so they show where Admin is looking. */}
      {catalog && rows.length > 0 && picking && (
        <div className="flex flex-col gap-2 border border-line bg-surface p-3">
          <div className="flex items-center justify-between gap-2"><b className="text-sm">Add another article</b>
            <Button small onClick={() => setPicking(false)}>Close</Button></div>
          <ProductPicker another catalog={catalog} items={rows} onAdd={add} />
        </div>
      )}
      {rows.length > 0 && !picking && (
        <button type="button" disabled={busy} onClick={() => setPicking(true)}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-surface px-4 py-4 text-sm font-semibold text-ink hover:border-brand">
          <span aria-hidden className="grid size-7 place-items-center rounded-full bg-brand text-brand-ink">+</span> Add another article
        </button>
      )}
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="primary" onClick={save} busy={busy} disabled={!rows.length}>Approve sample</Button>
      </div>
    </Dialog>
  );
}

function DeclineDialog({ code, onClose, onDone }: { code: string; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  function save() {
    if (!reason.trim()) return setError("Write why, so the customer knows.");
    start(async () => {
      const r = await declineSample({ code, reason });
      if (!r.ok) return setError(r.error);
      onClose();
      onDone();
    });
  }
  return (
    <Dialog title={`Decline ${code}`} onClose={onClose}>
      <Field label="Reason for the customer">
        <Textarea rows={4} maxLength={2000} value={reason} disabled={busy} autoFocus onChange={(e) => setReason(e.target.value)} />
      </Field>
      <p className="m-0 text-xs text-muted">The sample is closed. The customer sees this reason and can send a new request.</p>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="primary" onClick={save} busy={busy}>Decline sample</Button>
      </div>
    </Dialog>
  );
}

/**
 * A sample article's "✓ Approve design" (owner 2026-12-12): the design is approved and, in the same step, Admin gives
 * the fabric and the pieces per size. Its order part goes on through the order flow like any order (no test print).
 */
export function SampleOrderDialog({ code, itemId, article, approved = false, onClose, onDone }: {
  code: string; itemId: string; article: string;
  /** Its design is approved already: only the order is placed. */
  approved?: boolean; onClose: () => void; onDone: () => void;
}) {
  const [opts, setOpts] = useState<{ fabrics: string[]; sizes: string[] } | null>(null);
  const [fabric, setFabric] = useState("");
  const [colorType, setColorType] = useState<"normal" | "neon">("normal");
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  useEffect(() => {
    let live = true;
    sampleOrderOptions(code).then((r) => {
      if (!live) return;
      if (r.ok) { setOpts(r.data!); if (r.data!.fabrics.length === 1) setFabric(r.data!.fabrics[0]); } else setError(r.error);
    }).catch((e) => live && setError(friendlyError(e)));
    return () => { live = false; };
  }, [code]);
  const pieces = sheet ? totalPieces(sizeCounts(sheet.rows)) : 0;
  function save() {
    if (!fabric) return setError("Choose the fabric.");
    if (!sheet || !pieces) return setError("Add at least one row: its size and Qty.");
    start(async () => {
      const r = await approveSampleDesign({ code, itemId, fabric, colorType, sheet });
      if (!r.ok) return setError(r.error);
      onClose();
      onDone();
    });
  }
  return (
    <Dialog title={approved ? "Place sample order" : "Approve design · sample order"} onClose={onClose} wide>
      <p className="m-0 text-sm"><b>{article}</b></p>
      {!opts && !error && <span className="text-sm text-muted">Loading…</span>}
      {opts && (
        <>
          <Field label="Fabric">
            <Select value={fabric} disabled={busy} onChange={(e) => setFabric(e.target.value)}>
              <option value="">Choose a fabric</option>
              {opts.fabrics.map((f) => <option key={f} value={f}>{f}</option>)}
            </Select>
          </Field>
          {/* As on an order (owner 2026-12-12). */}
          <Field label="Color type">
            <Select value={colorType} disabled={busy} onChange={(e) => setColorType(e.target.value as "normal" | "neon")}>
              <option value="normal">Normal</option>
              <option value="neon">Neon/Fluorescent</option>
            </Select>
          </Field>
          {/* The order sheet, as on an order (owner 2026-12-12): any sizes; shortfalls work the same. */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Order sheet</span>
            <span className="text-xs text-muted">One row per player. Several pieces of one size without names: one row with their Qty.</span>
            <SheetForm label="Sample order sheet" sheet={sheet} total={pieces} onChange={setSheet} sizes={opts.sizes} />
          </div>
        </>
      )}
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="primary" onClick={save} busy={busy} disabled={!opts}>Place order</Button>
      </div>
    </Dialog>
  );
}
