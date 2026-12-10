"use client";

import { useState, type ReactNode } from "react";
import { ImageLink } from "@/components/ui/ImageViewer";
import { LiveCamera } from "@/components/ui/LiveCamera";

/** Prototype `.stepper`: pills, current is dark, finished are green. */
export function Stepper({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol aria-label="Steps" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined}
          className={`keep-round flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
            i === current ? "bg-ink text-bg" : i < current ? "bg-ok-soft text-ok" : "bg-sunken text-muted"
          }`}>
          <i className="font-mono text-[11px] not-italic">{i + 1}</i>{s}
        </li>
      ))}
    </ol>
  );
}

const CHIP = ["bg-accent-soft text-accent", "bg-warn-soft text-warn", "bg-ok-soft text-ok"];

/** Prototype `.design-chip` (colors cycle per design number). */
export const DesignChip = ({ k }: { k: number }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded px-2 py-[3px] font-mono text-xs ${CHIP[(k - 1) % 3]}`}>Design {k}</span>
);

/** Prototype `.panel` (and `.panel.sunk`). */
export const Panel = ({ sunk, children, className = "" }: { sunk?: boolean; children: ReactNode; className?: string }) => (
  <div className={`flex flex-col gap-3 rounded-lg p-4 ${sunk ? "border border-transparent bg-sunken" : "border border-line bg-surface"} ${className}`}>{children}</div>
);

/** Prototype `.ptitle`. */
export const PanelTitle = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5"><h3>{title}</h3>{children}</div>
);

/** Prototype `.cat` card. */
export const CatCard = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-2.5 rounded-lg border border-line bg-surface p-3.5 max-sm:p-2">{children}</div>
);

/** Prototype `.lock` note. */
export const LockNote = ({ children }: { children: ReactNode }) => (
  <div className="rounded-md bg-sunken px-3 py-2 text-[13px] text-muted">{children}</div>
);

const isImage = (mime: string, name: string) => mime.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(name);

/** A file tile: image preview or file-type badge (prototype `.thumb`). */
export function FileTile({ name, mime, url, href, onRemove, progress, error, main, onMain, large = false }: {
  name: string; mime: string; url?: string; onRemove?: () => void; progress?: number; error?: string;
  /** 120px instead of 76px (owner 2026-11-21: the confirmation's pictures). */
  large?: boolean;
  /** The main picture (shown first in reviews): "Main" under it; `onMain`: "Make main" under the others (owner 2026-11-03). */
  main?: boolean; onMain?: () => void;
  /** Clicking the tile opens it: images in the on-page viewer (zoom), other files in a new tab. */
  href?: string;
}) {
  const ext = name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "FILE";
  const face = url && isImage(mime, name)
    // eslint-disable-next-line @next/next/no-img-element -- signed storage URLs and local previews, sizes vary
    ? <img src={url} alt={name} className="block size-full object-cover" />
    : <div className="grid size-full place-items-center p-1 text-center font-mono text-[11px] font-semibold text-muted">{ext}<span className="block w-full truncate font-body text-[10px] font-normal">{name}</span></div>;
  const tile = (
    <div title={error ? `${name}: ${error}` : name} className={`relative ${large ? "size-[120px]" : "size-[76px]"} overflow-hidden rounded-md border bg-sunken ${error ? "border-bad" : "border-line"}`}>
      {href ? <ImageLink href={href} name={name} mime={mime} className="block size-full">{face}</ImageLink> : face}
      {progress !== undefined && !error && (
        <div className="absolute inset-x-0 bottom-0 bg-ink/70 text-center font-mono text-[10px] text-bg">{progress}%</div>
      )}
      {error && <div className="absolute inset-x-0 bottom-0 bg-bad text-center text-[10px] text-surface">Failed</div>}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`}
          className="absolute top-0.5 right-0.5 grid size-5 cursor-pointer place-items-center rounded-full border border-line bg-surface p-0 text-xs leading-none">×</button>
      )}
    </div>
  );
  if (!main && !onMain) return tile;
  // Like Administration (owner 2026-11-03): "Main" under the main one, "Make main" under the others.
  return (
    <div className="flex flex-col items-center gap-1">
      {tile}
      {main
        ? <span className="rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[.06em] text-brand-ink">Main</span>
        : <button type="button" onClick={onMain} className="cursor-pointer text-[11px] font-semibold text-accent">Make main</button>}
    </div>
  );
}

/** Prototype `.add` tile that opens the file picker. */
export const AddFileTile = ({ onPick, label = "Add file", accept, multiple = true }: {
  onPick: (files: File[]) => void; label?: string; accept?: string; multiple?: boolean;
}) => (
  <label className="flex size-[76px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border-[1.5px] border-dashed border-line px-1 text-center text-[11px] leading-tight text-muted hover:border-accent">
    <b className="text-xl leading-none text-accent">+</b>{label}
    <input type="file" multiple={multiple} accept={accept} className="sr-only" onChange={(e) => { onPick([...(e.target.files ?? [])]); e.target.value = ""; }} />
  </label>
);

/**
 * A wide box with a camera icon (owner 2026-11-24). Staff get the in-page camera only, no gallery or files
 * (owner 2026-12-01: so pictures can't be swapped). `files` (Admin, on a PC) opens the file picker instead.
 */
export function CameraPick({ label, disabled, onPick, files = false }: { label: string; disabled?: boolean; onPick: (fs: File[]) => void; files?: boolean }) {
  const [open, setOpen] = useState(false);
  const cls = `flex h-16 w-full items-center justify-center rounded-md border border-line bg-surface text-muted ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-accent hover:text-accent"}`;
  const icon = (
    <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden>
      <path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9Zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    </svg>
  );
  if (files) return (
    <label aria-label={`Add ${label.toLowerCase()}`} className={cls}>
      {icon}
      <input type="file" accept="image/*" multiple disabled={disabled} className="sr-only"
        onChange={(e) => { onPick([...(e.target.files ?? [])]); e.target.value = ""; }} />
    </label>
  );
  return (
    <>
      <button type="button" aria-label={`Take ${label.toLowerCase()}`} disabled={disabled} onClick={() => setOpen(true)} className={cls}>{icon}</button>
      {open && <LiveCamera onPhoto={(f) => onPick([f])} onClose={() => setOpen(false)} />}
    </>
  );
}
