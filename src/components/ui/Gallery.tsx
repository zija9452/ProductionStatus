"use client";

import { ImageLink } from "./ImageViewer";

type GalleryFile = { id: string; url: string; name: string; mime: string };

/**
 * Prototype `.gal`: file tiles; pictures open in the viewer, other files in a new tab. Pictures have no caption (owner
 * 2026-11-03: the computer's file name means nothing to the viewer); other files keep their name so they can be told
 * apart.
 */
export function Gallery({ files }: { files: GalleryFile[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5">
      {/* A file with no link was replaced or deleted (owner 2026-11-12): nothing to show. */}
      {files.filter((f) => f.url).map((f) => {
        const pic = f.mime.startsWith("image/") || /\.(png|jpe?g|jfif|webp|gif|svg)$/i.test(f.name);
        return (
          <ImageLink key={f.id} href={f.url} name={f.name} mime={f.mime} className="m-0 block overflow-hidden rounded-lg border border-line bg-sunken">
            {pic
              // eslint-disable-next-line @next/next/no-img-element -- signed storage URLs
              ? <img src={f.url} alt={f.name} className="block aspect-square w-full object-contain" />
              : <div className="grid aspect-square w-full place-items-center font-mono text-sm font-semibold text-muted">{f.name.split(".").pop()?.toUpperCase()}</div>}
            {!pic && <div className="truncate px-2 py-1.5 text-xs text-ink">{f.name}</div>}
          </ImageLink>
        );
      })}
    </div>
  );
}
