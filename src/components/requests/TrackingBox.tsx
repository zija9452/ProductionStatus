"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DetailList, F, Sec } from "@/components/ui/Detail";
import { localTime } from "@/lib/tracking/format";
import { TRACK_LABEL, type TrackDetail, type TrackStatus } from "@/lib/tracking/types";

/** What the caller already knows about the shipment, shown as label → value in the box. */
export type TrackInfo = { code: string; trackingNo: string; courier: string; date?: string; pieces?: number };

const STEPS: TrackStatus[] = ["booked", "in_transit", "out_for_delivery", "delivered"];
// Times as the local time where they happened (lib/tracking/format): the same on the server and in the browser.
const dateTime = (iso: string) => localTime(iso);
const dateOnly = (iso: string) => localTime(iso, false);

const HEAD: Record<TrackStatus, { ring: string; icon: string }> = {
  booked: { ring: "bg-info-soft text-info", icon: "M4 7h16v12H4zM4 7l2-3h12l2 3M9 11h6" },
  in_transit: { ring: "bg-accent-soft text-accent", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01" },
  out_for_delivery: { ring: "bg-warn-soft text-warn", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01" },
  delivered: { ring: "bg-ok-soft text-ok", icon: "M5 12.5l4.5 4.5L19 7.5" },
  issue: { ring: "bg-bad-soft text-bad", icon: "M12 8v5M12 16.5v.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" },
};

/** Booked → In transit → Out for delivery → Delivered; a problem shows red at the step it reached. */
function Progress({ status }: { status: TrackStatus }) {
  const at = status === "issue" ? 1 : STEPS.indexOf(status);
  return (
    <ol className="m-0 grid list-none grid-cols-4 p-0" aria-label="Progress">
      {STEPS.map((s, i) => {
        const done = i <= at, bad = status === "issue" && i === at;
        return (
          <li key={s} className="relative flex flex-col items-center gap-1.5 text-center">
            {i > 0 && <span aria-hidden className={`absolute top-3 right-1/2 h-0.5 w-full ${i <= at ? (bad ? "bg-bad" : "bg-ok") : "bg-line"}`} />}
            <span className={`relative z-10 grid size-6 place-items-center rounded-full border-2 text-[11px] font-bold ${bad ? "border-bad bg-bad text-white" : done ? "border-ok bg-ok text-white" : "border-line bg-surface text-muted"}`}>
              {bad ? "!" : done ? "✓" : i + 1}
            </span>
            <span className={`text-xs ${i === at ? "font-semibold text-ink" : "text-muted"}`}>{TRACK_LABEL[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => { void navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }); }}
      className="cursor-pointer rounded border border-line px-2 py-0.5 text-xs text-muted hover:border-accent hover:text-accent">
      {done ? "Copied ✓" : "Copy"}
    </button>
  );
}

/**
 * The live status, progress and details. `full` (staff side panel, owner 2026-12-01): every detail FedEx sent and the
 * scan history too; the customer sees the short list.
 */
export function TrackingBody({ info, d, full = false }: { info: TrackInfo; d: TrackDetail; full?: boolean }) {
  const r = d.result;
  const head = r ? HEAD[r.status] : null;
  return (
    <div className="flex flex-col gap-5">
      {r && head ? (
        <div className="flex items-center gap-3 rounded-md border border-line bg-sunken p-3">
          <span className={`grid size-12 flex-none place-items-center rounded-full ${head.ring}`}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={head.icon} /></svg>
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-lg font-bold">
              {TRACK_LABEL[r.status]}
            </div>
            <div className="text-sm text-muted">{[r.note && r.note !== TRACK_LABEL[r.status] ? r.note : null, r.place, r.eventAt && dateTime(r.eventAt)].filter(Boolean).join(" · ") || "No scan details yet"}</div>
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-line bg-sunken p-3 text-sm text-muted">
          No live updates yet. The status shows here once the courier scans the box.
        </div>
      )}
      {r && <Progress status={r.status} />}
      <DetailList className={full ? "" : "mx-auto w-fit max-w-full md:gap-x-16"}>
        <F k="Tracking number"><span className="flex flex-wrap items-center gap-2"><b className="font-mono">{info.trackingNo}</b><Copy text={info.trackingNo} /></span></F>
        <F k="Courier">{info.courier}</F>
        <F k="Shipment ID"><span className="font-mono">{info.code}</span></F>
        {info.date && <F k="Shipped on">{dateOnly(info.date)}</F>}
        {info.pieces != null && <F k="Pieces">{info.pieces}</F>}
        <F k="Status">{r ? `${TRACK_LABEL[r.status]}${r.note && r.note !== TRACK_LABEL[r.status] ? ` (${r.note})` : ""}` : "Waiting for the courier"}</F>
        {r?.place && <F k="Current location">{r.place}</F>}
        {r?.eventAt && <F k={r.status === "delivered" ? "Delivered on" : "Last update"}>{dateTime(r.eventAt)}</F>}
        {r?.eta && r.status !== "delivered" && <F k="Expected delivery">{dateOnly(r.eta)}</F>}
        {r?.from && <F k="From">{r.from}</F>}
        {r?.to && <F k="To">{r.to}</F>}
        {r?.service && <F k="Service">{r.service}</F>}
        {r?.weightKg && <F k="Weight">{r.weightKg} kg</F>}
        {r?.attempts && <F k="Delivery attempts">{r.attempts}</F>}
        {r?.receivedBy && <F k="Received by">{r.receivedBy}</F>}
        {r?.deliveredTo && <F k="Delivered to">{r.deliveredTo}</F>}
      </DetailList>
      {full && !!r?.facts?.length && (
        <Sec title="All FedEx details">
          <DetailList>{r.facts.map((f, i) => <F key={i} k={f.k}>{f.v}</F>)}</DetailList>
        </Sec>
      )}
    </div>
  );
}

/**
 * The customer's tracking number as a link (owner 2026-12-01: click it → its tracking page, not a pop-up). Staff open
 * it in the shipment's side panel instead (Shipments.tsx).
 */
export function TrackingNumber({ info, className = "" }: { info: TrackInfo; className?: string }) {
  return (
    <Link href={`/portal/track/${encodeURIComponent(info.code)}`} title="See tracking"
      className={`inline-flex items-center gap-1 font-mono font-semibold text-ink underline decoration-dotted decoration-accent underline-offset-4 hover:text-accent ${className}`}>
      {info.trackingNo}
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden><path d="M7 17 17 7M8 7h9v9" /></svg>
    </Link>
  );
}

/** ← Back to where the tracking number was clicked (or `fallback` when the page was opened directly). */
export function TrackBack({ fallback }: { fallback: string }) {
  const router = useRouter();
  return (
    <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className="inline-flex w-fit cursor-pointer items-center gap-1 text-sm font-semibold text-accent hover:underline">← Back</button>
  );
}

/** The tracking page (owner 2026-12-01): Back, title, then the live status and details. */
export function TrackingPage({ info, d, fallback }: { info: TrackInfo; d: TrackDetail; fallback: string }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <TrackBack fallback={fallback} />
      <h1 className="m-0 text-2xl font-bold">Shipment tracking</h1>
      <TrackingBody info={info} d={d} />
    </div>
  );
}
