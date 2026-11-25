"use client";

import { useEffect, useMemo } from "react";
import { AddFileTile, FileTile } from "@/components/requests/parts";
import { uploadToTarget } from "@/components/requests/uploads";
import { Note } from "@/components/ui/Field";
import type { UploadTarget } from "@/lib/storage/provider";
import { friendlyError } from "@/lib/domain/errors";

export type PickedUpload = { provider: UploadTarget["provider"]; key: string; name: string; mime: string; size: number };
type Res<T> = { ok: true; data?: T } | { ok: false; error: string };

/**
 * Uploads a picked file with a signed target. Forms call it on Save, so nothing reaches the cloud before that
 * (owner 2026-10-27).
 */
export async function uploadPicked(
  file: File,
  getTarget: (f: { fileName: string; mime: string; size: number }) => Promise<Res<UploadTarget>>,
  onProgress: (p: number) => void,
): Promise<Res<PickedUpload>> {
  const t = await getTarget({ fileName: file.name, mime: file.type || "application/octet-stream", size: file.size });
  if (!t.ok) return t;
  try {
    await uploadToTarget(t.data!, file, onProgress);
  } catch (e) {
    return { ok: false, error: friendlyError(e) };
  }
  return { ok: true, data: { provider: t.data!.provider, key: t.data!.key, name: file.name, mime: file.type, size: file.size } };
}

/**
 * One file picked as a tile, like the customer's upload: picture preview, × to undo the pick, "Replace" for a saved
 * file. The file stays in the browser until the form saves it with `uploadPicked`.
 */
export function FilePicker({ accept, label = "Upload", current, picked, onPick, progress }: {
  accept?: string;
  label?: string;
  /** The file already saved (editing). */
  current?: { name: string; url: string | null; mime: string | null } | null;
  picked: File | null;
  onPick: (f: File | null) => void;
  /** Upload progress while saving. */
  progress?: number | null;
}) {
  const preview = useMemo(() => (picked ? URL.createObjectURL(picked) : null), [picked]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const busy = progress != null;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        {picked ? (
          <FileTile name={picked.name} mime={picked.type} url={preview ?? undefined} progress={progress ?? undefined}
            onRemove={busy ? undefined : () => onPick(null)} />
        ) : current && (
          <FileTile name={current.name} mime={current.mime ?? ""} url={current.url ?? undefined} href={current.url ?? undefined} />
        )}
        {!busy && <AddFileTile label={picked || current ? "Replace" : label} accept={accept} multiple={false}
          onPick={(fs) => fs[0] && onPick(fs[0])} />}
      </div>
      {picked && !busy && <Note>Not uploaded yet: it is sent when you save.</Note>}
    </div>
  );
}
