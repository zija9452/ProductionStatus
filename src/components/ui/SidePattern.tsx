import { ImageLink } from "./ImageViewer";
import { SIDE_LABEL, type FileSide } from "@/lib/domain/products";

type Side = Exclude<FileSide, "ideal">;

/** Colours for the two sides (owner 2026-10-24): both badges brand, both boxes a black border. */
export const SIDE_TONE: Record<Side, { badge: string; border: string }> = {
  front: { badge: "bg-brand text-brand-ink", border: "border-ink" },
  back: { badge: "bg-brand text-brand-ink", border: "border-ink" },
  right: { badge: "bg-brand text-brand-ink", border: "border-ink" },
  left: { badge: "bg-brand text-brand-ink", border: "border-ink" },
  other: { badge: "bg-brand text-brand-ink", border: "border-ink" },
};

export const SideBadge = ({ side }: { side: Side }) => (
  <span className={`inline-flex items-center rounded-md px-2.5 py-1 font-display text-sm font-bold uppercase tracking-[.08em] shadow-sm ${SIDE_TONE[side].badge}`}>
    {SIDE_LABEL[side]}
  </span>
);

/** Badge of an Admin-defined part (Front, Neck…; owner 2026-10-29), same look as the side badges. */
export const PartBadge = ({ name }: { name: string }) => (
  <span className="inline-flex items-center rounded-md bg-brand px-2.5 py-1 font-display text-sm font-bold uppercase tracking-[.08em] text-brand-ink shadow-sm">
    {name}
  </span>
);

/**
 * A mockup pattern picture (front left, back right), no FRONT/BACK labels and no padding (owner 2026-11-03).
 * Click opens it full size.
 */
export function LabelledPattern({ url, alt }: { url: string; alt: string }) {
  return (
    <ImageLink href={url} name={alt} mime="image/*" className="block w-full overflow-hidden rounded-lg border border-line bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
      <img src={url} alt={alt} className="mx-auto block max-h-64 w-auto max-w-full" />
    </ImageLink>
  );
}
