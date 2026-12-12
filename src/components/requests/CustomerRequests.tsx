import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button-class";
import { OldTag, Pill } from "@/components/ui/Pill";
import { customerStages, customerStatus, dateTimeLabel, dayLabel, declineReason, stageIndex, type Holder, type RequestType } from "@/lib/domain/request";
import type { RequestDetail } from "@/lib/requests/queries";
import { CustomerActions, CustomerArticles } from "./CustomerActions";
import { OrderItems } from "./OrderDetails";
import { HoldBanner } from "./HoldBanner";
import { DesignChip, FileTile, LockNote, Panel } from "./parts";
import { ProductCards } from "./ProductCards";
import { Conversation } from "./Conversation";
import type { ItemDocs } from "@/lib/requests/products";
import type { Dispatch } from "@/lib/requests/shipments";
import { Dispatches } from "./Dispatches";
import { kindOf } from "@/lib/domain/history-kind";

/**
 * Horizontal progress (replaces the prototype `.tl` side timeline): done steps ✓ green, the current step highlighted,
 * "waiting for your reply" when J&S asked a question. Orders show 4 customer steps (production is one step).
 */
function ProgressSteps({ type, at, started, testPrint }: { type: RequestType; at: Holder; started: boolean; testPrint: string }) {
  const st = customerStages(type, testPrint);
  const sg = stageIndex(type, at, started, testPrint);
  const q = at === "client_q";
  return (
    <ol aria-label={type === "order" ? "Production stages" : "Progress"} className="m-0 flex list-none overflow-x-auto p-0 pb-1">
      {st.map((s, i) => {
        const done = i < sg || (i === sg && i === st.length - 1);
        const cur = i === sg && !done;
        return (
          <li key={s} aria-current={cur ? "step" : undefined} className="relative flex min-w-[96px] flex-1 flex-col items-center gap-1.5 text-center">
            {i > 0 && <span aria-hidden className={`absolute top-3.5 right-1/2 h-0.5 w-full ${i <= sg ? "bg-ok" : "bg-line"}`} />}
            <span className={`keep-round relative z-[1] grid size-7 place-items-center rounded-full border-2 text-xs font-bold ${
              done ? "border-ok bg-ok text-surface" : cur ? (q ? "border-warn bg-warn text-surface" : "border-brand bg-brand text-brand-ink") : "border-line bg-surface text-muted"}`}>
              {done ? "✓" : i + 1}
            </span>
            <span className={`px-1 text-xs leading-tight ${cur ? "font-bold text-ink" : done ? "text-ink" : "text-muted"}`}>
              {s}{cur && q && <><br /><span className="font-semibold text-warn">Waiting for your reply</span></>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * When the customer gave it (owner 2026-11-13): "Submitted 13 Nov 2026" on a mockup, "Ordered …" on an order. A held
 * order part keeps its order date and adds since when it waits; once its design is approved, when it started.
 */
function RequestDates({ r }: { r: RequestDetail }) {
  const last = (kind: string) => r.history.findLast((h) => kindOf(h) === kind)?.at;
  const held = last("on_hold");
  const started = last("released");
  const parts = [`${r.type === "mockup" ? "Submitted" : "Ordered"} ${dateTimeLabel(r.submittedAt)}`];
  if (r.type === "order" && r.at === "hold") parts.push(`On hold since ${dayLabel(held ?? r.submittedAt)}`);
  else if (r.type === "order" && started) parts.push(`Started ${dayLabel(started)}`);
  return <div className="mt-1 text-sm text-muted">{parts.join(" · ")}</div>;
}

/** Prototype customer `detail()` for a submitted (locked) request. */
export function CustomerRequestPage({ r, docs, dispatches = [], production, status }: { r: RequestDetail; docs: ItemDocs; dispatches?: Dispatch[];
  /** A sample's order and where it is now (spec 020), shown first under the heading. */
  production?: ReactNode;
  /** A sample in production: its order's status for the heading (owner 2026-12-12: the same as on the list). */
  status?: string }) {
  // Article-wise mockup once J&S started on it: each article has its own status (owner 2026-11-03), so the heading shows
  // the most urgent one (waiting for the customer first) and the panel below lists every article.
  const byArticle = r.type === "mockup" && !!r.articleWise;
  const [label, tone] = byArticle
    ? (() => {
      const n = (s: string) => r.items.filter((i) => i.stage === s).length;
      if (r.at === "client_q") return ["Reply needed", "bad"] as const;
      // Spec 020: Admin declined the sample.
      if (r.sample && r.at === "cancelled") return ["Declined", "bad"] as const;
      if (!r.started) return ["Submitted", "new"] as const;
      if (n("client")) return [`${n("client")} waiting for your answer`, "new"] as const;
      if (n("approved") === r.items.length) return ["✓ All approved", "ok"] as const;
      if (r.items.some((i) => i.stage === "admin" && i.stageNoteBy === "customer")) return ["Changes sent", "new"] as const;
      return ["In design", "prog"] as const;
    })()
    : customerStatus(r.type, r.at, r.started, r.testPrint);
  const designFiles = (key: number) => r.files.filter((f) => f.scope === "design" && f.designKey === key);
  return (
    // The chat is a drawer behind a floating button (owner 2026-11-10), so the request uses the full width.
    <div className="chat-push flex flex-col">
        <div className="flex min-w-0 flex-col gap-[18px]">
          {/* 014: a part goes back to its whole order and says which part it is. */}
          {r.groupCode && (r.groupParts > 1 || r.sample)
            ? <Link href={`/portal/${r.sample ? "sample" : "order"}/${encodeURIComponent(r.groupCode)}`} className="w-fit text-[13px] font-semibold text-accent">← {r.groupCode} · article {r.partNo} of {r.groupParts}</Link>
            : <Link href={`/portal/${r.sample ? "sample" : r.type}`} className="w-fit text-[13px] font-semibold text-accent">← All {r.sample ? "sample" : r.type === "mockup" ? "mockup" : "order"} requests</Link>}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <div className="font-mono text-xs uppercase tracking-[.1em] text-muted">{r.sample ? "Sample request" : r.type === "mockup" ? "Mockup request" : "Order request"} · {r.code}{r.parentCodes.length ? ` · from ${r.parentCodes.join(", ")}` : ""}</div>
              {/* A sample is just "Sample request" (owner 2026-12-12: its note is not a heading); the note shows under "What you need". */}
              {/* A sample's number is its heading (owner 2026-12-12: "where did the order id go?"). */}
              <h2>{r.sample && r.type === "mockup" ? r.code : r.title}<OldTag on={r.oldDesign} /></h2>
              <RequestDates r={r} />
            </div>
            {/* "+ Add article" at the top, next to the heading (owner 2026-11-06), on article-wise mockups. */}
            <span className="flex flex-wrap items-center gap-2">
              {/* An article-wise mockup shows each article's steps, so no status pill here (owner 2026-11-13). */}
              {/* A sample before its articles (spec 020): one status pill. */}
              {/* A sample always shows where it is (owner 2026-12-12); in production, its order's status. */}
              {(!(r.type === "mockup" && r.articleWise) || r.sample) && (status ? <Pill tone="prog">{status}</Pill> : <Pill tone={tone}>{label}</Pill>)}
              {/* Admin chooses a sample's articles (spec 020), so no "+ Add article" there. */}
              {r.type === "mockup" && r.articleWise && !r.sample && (
                <Link href={`/portal/mockup/new?to=${encodeURIComponent(r.code)}`} className={buttonClass("primary", true, "!text-[15.5px] !font-normal")}>+ Add article</Link>
              )}
            </span>
          </div>
          {production}
          {/* Article-wise (owner 2026-11-03): each article shows its own steps (from Submitted) on its card, nothing here. */}
          {!byArticle && <Panel><ProgressSteps type={r.type} at={r.at} started={r.started} testPrint={r.testPrint} /></Panel>}
          {/* Each shipment of this order, with its tracking number (owner 2026-11-17). */}
          <Dispatches rows={dispatches} total={r.items.reduce((a, i) => a + Object.values(i.sizes ?? {}).reduce((x, y) => x + (Number(y) || 0), 0), 0)} />
          {r.sample && r.at === "cancelled" && (
            <div role="status" className="border-l-[3px] border-bad bg-bad-soft px-3 py-2.5 text-sm">
              <b>We can&apos;t make this sample.</b>{declineReason(r.history) && <span className="whitespace-pre-wrap"> {declineReason(r.history)}</span>}
              {" "}You can <Link href="/portal/sample/new" className="font-semibold text-accent">send a new sample request</Link>.
            </div>
          )}
          <LockNote>Submitted and locked. Need a change? <a href="#conversation" className="font-semibold text-accent">Message the J&S team</a>.</LockNote>
          <CustomerActions r={r} />
          {r.type === "order" && r.at === "hold" && r.hold && <HoldBanner hold={r.hold} code={r.code} />}
          {r.type === "order" ? <OrderItems r={r} testPrint notes={r.notes} /> : (r.articleWise ? <CustomerArticles r={r} docs={docs} /> : <ProductCards items={r.items} files={r.files} docs={docs} />)}
          {r.type === "mockup" && r.notes && <p className="m-0 text-sm whitespace-pre-wrap"><b>{r.sample ? "What you need:" : "Overall notes:"}</b> {r.notes}</p>}
          {r.type === "mockup" && r.files.some((f) => f.scope === "design") && <Panel>
            <h3>Your files</h3>
            {/* A sample's articles are designs too (spec 020) but have no files of the customer's own: only its reference pictures here. */}
            {r.designs.filter((g) => !r.sample || designFiles(g.key).length).map((g) => (
              <div key={g.id} className="flex flex-col gap-1.5">
                <span><DesignChip k={g.key} />{g.label && <span className="text-xs text-muted"> {g.label}</span>}</span>
                <div className="flex flex-wrap gap-2">
                  {designFiles(g.key).map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url} />)}
                  {designFiles(g.key).length === 0 && <span className="text-xs text-muted">No files</span>}
                </div>
              </div>
            ))}
          </Panel>}

        </div>
        <Conversation r={r} />
    </div>
  );
}
