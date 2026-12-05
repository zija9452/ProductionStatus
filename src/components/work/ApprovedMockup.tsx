"use client";

import { useState } from "react";
import { ImageLink } from "@/components/ui/ImageViewer";
import type { RequestDetail } from "@/lib/requests/queries";

/**
 * Production (owner 2026-11-11: Printing and Transfer): the approved mockup's main picture of the order's article, for
 * the test print and the full order alike, so they see what to make. One picture: its band (MR number, which could be
 * mixed up with the order number) is cut off at the bottom; "Show more" shows the whole picture with the band.
 */
export function ApprovedMockup({ r }: { r: RequestDetail }) {
  const src = r.items.find((i) => i.sourceItemId)?.sourceItemId;
  const pic = src ? r.sourcePics[src]?.[0] : undefined;
  return pic ? <MockupPicture pic={pic} /> : null;
}

/** The picture itself, also a shortfall's (owner 2026-12-05: as on its order). With no internet it shows the
 *  app's "No internet connection" picture (lib/offline/pictures.ts), as an order's does. */
export function MockupPicture({ pic }: { pic: { url: string; name: string; mime: string } }) {
  const [more, setMore] = useState(false);
  return (
    <section aria-label="Approved mockup" className="flex flex-col gap-2">
      <h4 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-accent">Approved mockup</h4>
      {/* Full panel width at its own shape; click opens it big. The band is 7% of the picture's width, under it
          (lib/storage/stamp.ts), and a negative bottom margin in % is of the width, so -7% hides exactly the band. */}
      <ImageLink href={pic.url} name={pic.name} mime={pic.mime} className="block w-full overflow-hidden border border-line bg-sunken">
        {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
        <img src={pic.url} alt="Approved mockup" className="block h-auto w-full" style={more ? undefined : { marginBottom: "-7%" }} />
      </ImageLink>
      <button type="button" onClick={() => setMore(!more)} className="w-fit self-end cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-accent hover:underline">
        {more ? "Show less" : "Show more"}
      </button>
    </section>
  );
}
