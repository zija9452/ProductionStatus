import type { ReactNode } from "react";

export type PillTone = "new" | "prog" | "ok" | "bad" | "info";

const TONES: Record<PillTone, string> = {
  new: "bg-accent-soft text-accent",
  prog: "bg-warn-soft text-warn",
  ok: "bg-ok-soft text-ok",
  bad: "bg-bad-soft text-bad",
  info: "bg-info-soft text-info",
};

/** Prototype `.pill.p-new|p-prog|p-ok|p-bad`. */
export const Pill = ({ tone, children }: { tone: PillTone; children: ReactNode }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONES[tone]}`}>{children}</span>
);

/** The request's holder (one list: lib/domain/request). */
export type { Holder } from "@/lib/domain/request";
import type { Holder } from "@/lib/domain/request";

const DOT: Record<Holder, string> = {
  admin: "bg-brand",
  designer: "bg-accent",
  incharge: "bg-info",
  checker: "bg-info",
  client: "bg-bad",
  client_q: "bg-bad",
  done: "bg-ok",
  printing: "bg-warn",
  transfer: "bg-warn",
  cutting: "bg-warn",
  received: "bg-warn",
  stitching: "bg-warn",
  finishing: "bg-warn",
  packing: "bg-warn",
  shipment: "bg-warn",
  // 014 order parts: held (waiting for design approval) and cancelled.
  hold: "bg-muted",
  cancelled: "bg-bad",
  camera: "bg-info",
};

/** Prototype `.nowline`: "● Now with <b>Filing Designer · Bilal</b>". */
export const StatusLine = ({ holder, name }: { holder: Holder; name: string }) => (
  <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
    <i className={`keep-round size-2 flex-none rounded-full ${DOT[holder]}`} />
    {holder === "done" ? <b className="text-ink">{name}</b> : <span>In <b className="text-ink">{name}</b></span>}
  </div>
);

type Group = { holder: Holder; label: string; articles: number[]; note: string };

/**
 * "Now with" of an article-wise request (owner 2026-10-28): every holder with their articles. `compact` (lists):
 * "✏ Ali (2) · Mockup Incharge (1)" with the full lines on hover; otherwise one line each with the article numbers.
 */
export function HolderLines({ groups, compact = false, title }: { groups: Group[]; compact?: boolean; title?: (n: number) => string }) {
  const full = (g: Group) => `${g.label} · ${g.articles.map((n) => `Article ${n}`).join(", ")}${g.note ? ` (${g.note})` : ""}`;
  if (compact) {
    return (
      <div title={groups.map(full).join("\n")} className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-tight text-muted">
        {groups.map((g) => (
          <span key={`${g.holder}${g.label}${g.note}`} className="inline-flex items-center gap-1 whitespace-nowrap">
            <i className={`keep-round size-2 flex-none rounded-full ${DOT[g.holder]}`} />
            <b className="font-semibold text-ink">{g.label}</b> ({g.articles.length})
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1 text-[13px]">
      {groups.map((g) => (
        <div key={`${g.holder}${g.label}${g.note}`} className="flex items-start gap-1.5">
          <i className={`keep-round mt-1.5 size-2 flex-none rounded-full ${DOT[g.holder]}`} />
          <span>
            <b className="text-ink">{g.label}</b>
            <span className="text-muted"> · {g.articles.map((n, i) => (
              <span key={n} title={title?.(n)}>{i ? ", " : ""}Article {n}</span>
            ))}{g.note ? ` (${g.note})` : ""}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** "Old design" (owner 2026-11-11): a mockup or order made from a design from before the portal. */
/** Spec 020: a sample (SR-…), the same tag shape as "Old design", in the brand colour so production notices it. */
export const SampleTag = ({ on = true }: { on?: boolean }) => (on
  ? <span className="ml-1.5 inline-block bg-brand/20 px-1.5 py-px align-middle font-body text-[11px] font-semibold tracking-normal text-ink normal-case">Sample</span>
  : null);

export const OldTag = ({ on = true }: { on?: boolean }) => (on
  ? <span className="ml-1.5 inline-block bg-sunken px-1.5 py-px align-middle font-body text-[11px] font-semibold tracking-normal text-muted normal-case">Old design</span>
  : null);
