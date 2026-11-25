"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { createRequestUpload } from "@/app/(portal)/portal/[tab]/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import type { OldDesignProduct, OldFile } from "@/lib/domain/order";
import { MAX_FILE_BYTES, MSG } from "@/lib/domain/request";
import { AddFileTile, FileTile } from "./parts";
import { uploadToTarget } from "./uploads";
import { friendlyError } from "@/lib/domain/errors";

type Pending = { tmp: string; name: string; mime: string; progress: number; error?: string };

/**
 * "+ Old design" in the order wizard (owner 2026-10-28): a design J&S made before the portal, so it has no approved
 * mockup here. The customer picks the article and adds its old pictures; the order then goes to J&S like any other.
 */
export function OldDesignDialog({ draftId, products, onAdd, onClose, upload: makeUpload = createRequestUpload }: {
  /** Spec 017 (owner 2026-11-24): picked as category → article → style. */
  draftId: string; products: OldDesignProduct[];
  /** Admin's "+ Add Order" uploads into the chosen customer's folder (owner 2026-11-14). */
  upload?: typeof createRequestUpload;
  onAdd: (a: { team: string; categoryId: string; categoryName: string; style: string; note: string; files: OldFile[] }, previews: Record<string, string>) => void;
  onClose: () => void;
}) {
  const groups = [...new Set(products.map((p) => p.group))];
  const [group, setGroup] = useState(groups.length === 1 ? groups[0] : "");
  const inGroup = products.filter((p) => p.group === group);
  const [categoryId, setCategoryId] = useState(inGroup.length === 1 ? inGroup[0].id : "");
  const styles = products.find((p) => p.id === categoryId)?.styles ?? [];
  const [style, setStyle] = useState(styles.length === 1 ? styles[0] : "");
  const pickGroup = (g: string) => {
    const ps = products.filter((p) => p.group === g);
    setGroup(g); setCategoryId(ps.length === 1 ? ps[0].id : "");
    setStyle(ps.length === 1 && ps[0].styles.length === 1 ? ps[0].styles[0] : "");
  };
  const pickProduct = (id: string) => {
    const s = products.find((p) => p.id === id)?.styles ?? [];
    setCategoryId(id); setStyle(s.length === 1 ? s[0] : "");
  };
  const [team, setTeam] = useState("");
  const [note, setNote] = useState("");
  const [files, setFiles] = useState<OldFile[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState("");

  async function upload(file: File) {
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const tmp = crypto.randomUUID();
    const mime = file.type || "application/octet-stream";
    setPending((p) => [...p, { tmp, name: file.name, mime, progress: 0 }]);
    const t = await makeUpload({ requestId: draftId, folder: "items", fileName: file.name, mime, size: file.size });
    try {
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data!, file, (progress) => setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
      const id = crypto.randomUUID();
      if (mime.startsWith("image/")) setPreviews((x) => ({ ...x, [id]: URL.createObjectURL(file) }));
      setFiles((x) => [...x, { id, provider: t.data!.provider, key: t.data!.key, name: file.name, mime, size: file.size }]);
      setPending((p) => p.filter((x) => x.tmp !== tmp));
    } catch (e) {
      setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, error: friendlyError(e) } : x)));
    }
  }

  const mainId = files.find((f) => f.mime.startsWith("image/"))?.id;
  function add() {
    const product = products.find((p) => p.id === categoryId);
    if (!team.trim()) return setError("Write the team name.");
    if (!group) return setError("Choose the category.");
    if (!product) return setError("Choose the article.");
    if (!style) return setError("Choose the style.");
    if (!files.length) return setError("Add a picture of the old design.");
    if (pending.length) return setError("Wait until all pictures finish uploading (or remove the failed ones).");
    const main = files.find((f) => f.id === mainId);
    onAdd({ team: team.trim(), categoryId, categoryName: product.label, style, note: note.trim(), files: main ? [main, ...files.filter((f) => f !== main)] : files }, previews);
    onClose();
  }

  return (
    <Dialog title="Old design" onClose={onClose}>
        <p className="m-0 text-sm text-muted">A design we made for you before. Add its pictures and we will make it again.</p>
        {/* Team name first (owner 2026-11-11): the order is named after it. */}
        <Field label="Team name">
          <Input autoFocus maxLength={120} value={team} onChange={(e) => setTeam(e.target.value)} placeholder="e.g. Lahore Lions" />
        </Field>
        {/* Category → Article → Style from the customer's catalog (spec 017, owner 2026-11-24). */}
        {!products.length && <ErrorBox>No articles in the catalog yet. Ask the admin to add them.</ErrorBox>}
        <Field label="Category">
          <Select value={group} onChange={(e) => pickGroup(e.target.value)}>
            <option value="">Choose the category</option>
            {groups.map((g) => <option key={g} value={g}>{g}</option>)}
          </Select>
        </Field>
        <Field label="Article">
          <Select value={categoryId} onChange={(e) => pickProduct(e.target.value)} disabled={!group}>
            <option value="">{group ? "Choose the article" : "Choose the category first"}</option>
            {inGroup.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </Select>
        </Field>
        <Field label="Style">
          <Select value={style} onChange={(e) => setStyle(e.target.value)} disabled={!categoryId}>
            <option value="">{categoryId ? "Choose the style" : "Choose the article first"}</option>
            {styles.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </Field>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted">Pictures of the old design</span>
          <div className="flex flex-wrap gap-2">
            {/* The first picture is the main one (owner 2026-11-11, like the designer's uploads); "Make main" brings one first. */}
            {files.map((f) => {
              const pic = f.mime.startsWith("image/");
              return (
                <FileTile key={f.id} name={f.name} mime={f.mime} url={previews[f.id]} href={previews[f.id]}
                  main={pic && f.id === mainId} onMain={pic ? () => setFiles((x) => [f, ...x.filter((y) => y.id !== f.id)]) : undefined}
                  onRemove={() => setFiles((x) => x.filter((y) => y.id !== f.id))} />
              );
            })}
            {pending.map((p) => (
              <FileTile key={p.tmp} name={p.name} mime={p.mime} progress={p.error ? undefined : p.progress} error={p.error}
                onRemove={() => setPending((x) => x.filter((y) => y.tmp !== p.tmp))} />
            ))}
            <AddFileTile label="Upload" onPick={(fs) => fs.forEach((f) => void upload(f))} />
          </div>
        </div>
        <Field label="Note (optional)">
          <Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. the 2019 home kit, same colors" />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!!pending.length} onClick={add}>Add</Button>
        </div>
    </Dialog>
  );
}
