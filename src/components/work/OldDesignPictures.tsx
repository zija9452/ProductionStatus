"use client";

import { useState } from "react";
import { addOldDesignPictures, createOldDesignUpload, setOldDesignMain, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { AddFileTile, FileTile } from "@/components/requests/parts";
import { uploadToTarget } from "@/components/requests/uploads";
import { ErrorBox } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { articlePictures } from "@/lib/domain/articles";
import { MAX_FILE_BYTES, MSG, NET_ERROR } from "@/lib/domain/request";
import { friendlyError } from "@/lib/domain/errors";

type Item = StaffDetail["r"]["items"][number];
type Pending = { tmp: string; name: string; mime: string; progress: number; error?: string };

/**
 * Old design article (owner 2026-11-11): Admin, an Incharge or a designer adds the office pictures of the design, and
 * picks the main one. They join the article's approved pictures, which the customer and the order see.
 */
export function OldDesignPictures({ d, it, onDone }: { d: StaffDetail; it: Item; onDone: () => void }) {
  const toast = useToast();
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState("");
  const pics = articlePictures(d.r.files, it.id, it.approvedRev);

  async function upload(files: File[]) {
    setError("");
    const done: { id: string; provider: "cloudinary" | "r2" | "dev-local"; key: string; name: string; mime: string; size: number }[] = [];
    await Promise.all(files.map(async (file) => {
      if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
      const tmp = crypto.randomUUID();
      const mime = file.type || "application/octet-stream";
      setPending((p) => [...p, { tmp, name: file.name, mime, progress: 0 }]);
      try {
        const t = await createOldDesignUpload({ code: d.r.code, itemId: it.id, fileName: file.name, mime, size: file.size });
        if (!t.ok) throw new Error(t.error);
        await uploadToTarget(t.data, file, (progress) => setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
        done.push({ id: tmp, provider: t.data.provider, key: t.data.key, name: file.name, mime, size: file.size });
        setPending((p) => p.filter((x) => x.tmp !== tmp));
      } catch (e) {
        setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, error: friendlyError(e) } : x)));
      }
    }));
    if (!done.length) return;
    const res = await addOldDesignPictures({ code: d.r.code, itemId: it.id, files: done }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (!res.ok) return setError(res.error);
    toast(done.length > 1 ? `${done.length} pictures added` : "Picture added");
    onDone();
  }

  async function makeMain(fileId: string) {
    const res = await setOldDesignMain({ code: d.r.code, itemId: it.id, fileId }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (!res.ok) return setError(res.error);
    onDone();
  }

  const mainId = pics.find((f) => f.isMain)?.id ?? pics[0]?.id;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted">Old design · add the office pictures of this design; the main one shows first everywhere.</span>
      <div className="flex flex-wrap gap-2">
        {pics.map((f) => (
          <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url}
            main={f.id === mainId} onMain={f.mime.startsWith("image/") ? () => void makeMain(f.id) : undefined} />
        ))}
        {pending.map((p) => (
          <FileTile key={p.tmp} name={p.name} mime={p.mime} progress={p.error ? undefined : p.progress} error={p.error}
            onRemove={p.error ? () => setPending((x) => x.filter((y) => y.tmp !== p.tmp)) : undefined} />
        ))}
        <AddFileTile label="Add pictures" accept="image/*,.pdf" onPick={(fs) => void upload(fs)} />
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
    </div>
  );
}
