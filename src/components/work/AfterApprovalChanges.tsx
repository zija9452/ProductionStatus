"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { decideChangeRequest, decideTestPrintChangeAction, loadResolvedChanges, reopenForCustomer } from "@/app/(staff)/app/work-actions";
import { ChangeDecisionBox } from "@/components/requests/ArticleDecide";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Select, Textarea } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/Layout";
import { FilterChips, TopSearch } from "@/components/ui/ListControls";
import { Pill } from "@/components/ui/Pill";
import { NET_ERROR } from "@/lib/domain/request";
import { tookTime } from "@/lib/domain/change-history";
import type { ChangeAsk, ChangeDone, TpAsk, TpDone } from "@/lib/requests/customer-approvals";
import { matchesSearch } from "@/lib/domain/search";

type Kind = "all" | "approve" | "changes" | "ordered" | "tp";
type Done = "all" | "reopened" | "approved" | "declined" | "tp";
type Tab = "review" | "resolved";

/** "3h", "2d": how long a request has waited. */
function waited(at: Date | null): string {
  if (!at) return "";
  const m = Math.max(1, Math.round((Date.now() - new Date(at).getTime()) / 60000));
  return m < 60 ? `${m}m` : m < 60 * 24 ? `${Math.round(m / 60)}h` : `${Math.round(m / 60 / 24)}d`;
}

/** A Rev's main picture with its label (approved one green). */
function Thumb({ url, label, ok = false }: { url: string | null; label: string; ok?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-0.5">
      <span className={`grid size-14 place-items-center overflow-hidden rounded-md border bg-sunken max-sm:size-11 ${ok ? "border-ok" : "border-line"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt={label} className="size-full object-cover" /> : <span className="text-[10px] text-muted">No pic</span>}
      </span>
      <span className={`font-mono text-[10px] font-semibold ${ok ? "text-ok" : "text-muted"}`}>{label}</span>
    </span>
  );
}

/** "6 Nov, 3:40 pm" */
const when = (d: Date | string) => new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/**
 * "After approval" (owner 2026-11-05/06): two tabs. In review = customers' open change requests on approved articles
 * (Decline / ✓ Approve / 🔓 Reopen this MR). Resolved = the decision record, no buttons: what was asked, the result,
 * Admin's reason and name, and when (proof for disputes, orders and charging). Search + Customer are shared.
 */
export function AfterApprovalChanges({ rows, resolved, empty, tp = [], tpDone = [] }: {
  rows: ChangeAsk[]; resolved: { rows: ChangeDone[]; total: number }; empty: string;
  /** Test print change requests (owner 2026-11-12: here too, like mockups). */
  tp?: TpAsk[]; tpDone?: TpDone[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTabState] = useState<Tab>(params.get("tab") === "resolved" ? "resolved" : "review");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [who, setWho] = useState("");
  const setTab = (t: Tab) => {
    setTabState(t);
    setWho("");
    const u = new URL(window.location.href);
    if (t === "resolved") u.searchParams.set("tab", "resolved"); else u.searchParams.delete("tab");
    window.history.replaceState(null, "", u);
  };
  const names = [...(tab === "review" ? rows : resolved.rows), ...(tab === "review" ? tp : tpDone)].map((x) => x.customerName);
  const text = (x: { customerName: string; code: string; requestTitle: string; title?: string; article?: string }) =>
    matchesSearch(q, [x.code], [x.customerName, x.requestTitle, x.title, x.article]);

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label="After approval" className="flex gap-1 border-b border-line">
        {([["review", "In review", rows.length + tp.length], ["resolved", "Resolved", resolved.total + tpDone.length]] as const).map(([k, label, count]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`-mb-px cursor-pointer border-b-2 px-3 py-2 text-sm font-semibold ${tab === k ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            {label} <span className="font-mono text-xs text-muted">({count})</span>
          </button>
        ))}
      </div>
      {/* One row (owner 2026-11-05): search · customer; the chips under it. Search filters as you type. */}
      <div className="flex items-center gap-2 max-sm:flex-wrap">
        <div className="min-w-0 flex-1 max-sm:w-full max-sm:flex-none"><TopSearch value={q} onChange={setQ} placeholder="Search customer, MR or article" /></div>
        <div className="w-[220px] flex-none max-sm:w-full">
          <Select aria-label="Customer" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">All customers ({new Set(names).size})</option>
            {[...new Set(names)].sort((a, b) => a.localeCompare(b)).map((c) => (
              <option key={c} value={c}>{c} ({names.filter((x) => x === c).length})</option>
            ))}
          </Select>
        </div>
      </div>
      {tab === "review"
        ? <InReview rows={rows} tp={tp} empty={empty} match={(x) => (!who || x.customerName === who) && text(x)} refresh={() => router.refresh()} />
        // A signal refresh with new decisions starts the record again from the newest (its rows are kept in state).
        : <Resolved key={`${resolved.total}:${resolved.rows[0]?.key ?? ""}`} first={resolved} tpDone={tpDone} match={(x) => (!who || x.customerName === who) && text(x)} />}
    </div>
  );
}

/** Customer → MR groups, in the order the rows come. */
function groups<T extends { customerName: string; code: string }>(shown: T[]) {
  return [...new Set(shown.map((x) => x.customerName))].map((name) => {
    const mine = shown.filter((x) => x.customerName === name);
    return { name, mine, mrs: [...new Set(mine.map((x) => x.code))].map((code) => ({ code, list: mine.filter((x) => x.code === code) })) };
  });
}

function CustomerBox({ name, note, children }: { name: string; note: string; children: ReactNode }) {
  return (
    <section aria-label={name} className="overflow-hidden rounded-lg border border-line bg-surface">
      <header className="flex flex-wrap items-center gap-2 border-b border-line bg-sunken/60 px-3.5 py-2 max-sm:px-2">
        <span className="text-[10.5px] font-semibold uppercase tracking-[.1em] text-muted">Customer</span>
        <b className="font-display text-base uppercase tracking-[.02em]">{name}</b>
        <span className="text-xs text-muted">{note}</span>
      </header>
      {children}
    </section>
  );
}

function MrHead({ code, title, order = false }: { code: string; title: string; order?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-3.5 pt-2.5 max-sm:px-2">
      <span className="rounded bg-sunken px-2 py-0.5 font-mono text-[11px] font-semibold">{code}</span>
      <span className="min-w-0 truncate text-sm text-muted">{title}</span>
      <Link href={`/app/${order ? "orders" : "mockups"}?open=${encodeURIComponent(code)}`} className="ml-auto text-xs font-semibold text-accent">{order ? "Open order →" : "Open MR →"}</Link>
    </div>
  );
}

/** Every customer once, mockups and test prints together in one box (owner 2026-11-12: the same look). */
const customersOf = (a: { customerName: string }[], b: { customerName: string }[]) => [...new Set([...a, ...b].map((x) => x.customerName))];

const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? "s" : ""}`;

/** In review: open change requests, oldest first, each with Review → Decline / ✓ Approve / 🔓 Reopen. */
function InReview({ rows, tp, empty, match, refresh }: { rows: ChangeAsk[]; tp: TpAsk[]; empty: string; match: (x: ChangeAsk | TpAsk) => boolean; refresh: () => void }) {
  const [kind, setKind] = useState<Kind>("all");
  const [open, setOpen] = useState<string | null>(rows.length === 1 && !tp.length ? rows[0].itemId : null);
  if (!rows.length && !tp.length) return <EmptyState>{empty}</EmptyState>;
  const shown = kind === "tp" ? [] : rows.filter((x) => match(x) && (kind === "all" || (kind === "ordered" ? x.ordered : x.kind === kind)));
  const tpShown = kind === "ordered" ? [] : tp.filter((x) => match(x) && (kind === "all" || kind === "tp" || x.kind === kind));
  const done = async (res: { ok: boolean; error?: string }) => { if (res.ok) { setOpen(null); refresh(); } return res; };
  return (
    <>
      <FilterChips value={kind} onChange={setKind} options={[
          { key: "all", label: "All" },
          { key: "approve", label: "Approve another Rev" },
          { key: "changes", label: "Changes" },
          { key: "ordered", label: "Order placed" },
          ...(tp.length ? [{ key: "tp" as const, label: "🧪 Test print" }] : []),
        ]} />
      {!shown.length && !tpShown.length && <EmptyState>No match.</EmptyState>}
      {customersOf(shown, tpShown).map((name) => {
        const mrs = groups(shown).find((g) => g.name === name)?.mrs ?? [];
        const tps = tpShown.filter((x) => x.customerName === name);
        const n = mrs.reduce((a, m) => a + m.list.length, 0) + tps.length;
        return (
        <CustomerBox key={name} name={name} note={[plural(n, "request"), mrs.length ? plural(mrs.length, "MR") : "", tps.length ? plural(tps.length, "order") : ""].filter(Boolean).join(" · ")}>
          {mrs.map(({ code, list }) => (
                <div key={code} className="flex flex-col border-b border-line last:border-0">
                  <MrHead code={code} title={list[0].requestTitle} />
                  <ul className="m-0 flex list-none flex-col p-0">
                    {list.map((x) => (
                      <li key={x.itemId} className="flex flex-col gap-2 px-3.5 py-2.5 max-sm:px-2">
                        <div className="flex flex-wrap items-center gap-3 max-sm:gap-2">
                          {/* The approved Rev and the Rev asked about, side by side; one picture when it is the same Rev (owner 2026-11-05). */}
                          <span className="flex items-center gap-1.5">
                            <Thumb url={x.approvedPic} label={`✓ Rev ${x.approved ?? "–"}`} ok />
                            {x.rev !== x.approved && <Thumb url={x.askedPic} label={`Rev ${x.rev ?? "–"}`} />}
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="text-sm"><b>Article {x.n}</b> · {x.title}</span>
                            <span className="flex flex-wrap items-center gap-1.5">
                              <Pill tone={x.kind === "approve" ? "info" : "bad"}>{x.kind === "approve" ? `Approve Rev ${x.rev} instead` : `Changes on Rev ${x.rev}`}</Pill>
                              {x.ordered && <Pill tone="prog">⚠ Order placed</Pill>}
                              {x.at && <span className="text-[11px] text-muted">waiting {waited(x.at)}</span>}
                            </span>
                            {x.note && open !== x.itemId && <span className="line-clamp-1 text-xs text-muted">“{x.note}”</span>}
                          </span>
                          <button type="button" aria-expanded={open === x.itemId} onClick={() => setOpen(open === x.itemId ? null : x.itemId)}
                            className="cursor-pointer rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold hover:border-brand max-sm:w-full">
                            {open === x.itemId ? "Close" : "Review"}
                          </button>
                        </div>
                        {open === x.itemId && (
                          <ChangeDecisionBox kind={x.kind} rev={x.rev} approved={x.approved} note={x.note} ordered={x.ordered}
                            run={async (accept, note) => done(await decideChangeRequest({ code: x.code, itemId: x.itemId, accept, note }).catch(() => ({ ok: false as const, error: NET_ERROR })))}
                            reopen={async (note) => done(await reopenForCustomer({ code: x.code, itemId: x.itemId, note }).catch(() => ({ ok: false as const, error: NET_ERROR })))} />
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
          ))}
          {tps.map((x) => (
            <div key={x.code} className="flex flex-col border-b border-line last:border-0">
              <MrHead code={x.code} title={x.requestTitle} order />
              <ul className="m-0 flex list-none flex-col p-0">
                <li className="flex flex-col gap-2 px-3.5 py-2.5 max-sm:px-2">
                  <div className="flex flex-wrap items-center gap-3 max-sm:gap-2">
                    <span className="flex items-center gap-1.5">
                      <Thumb url={x.approvedPic} label={`✓ TP Rev ${x.approvedN ?? "–"}`} ok />
                      {x.n !== x.approvedN && <Thumb url={x.askedPic} label={`TP Rev ${x.n ?? "–"}`} />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-sm"><b>🧪 Test print</b> · {x.article || x.requestTitle}</span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <Pill tone={x.kind === "approve" ? "info" : "bad"}>{x.kind === "approve" ? `Approve TP Rev ${x.n} instead` : `Changes on TP Rev ${x.n ?? ""}`.trim()}</Pill>
                        {x.at && <span className="text-[11px] text-muted">waiting {waited(x.at)}</span>}
                      </span>
                      {x.note && open !== `tp:${x.code}` && <span className="line-clamp-1 text-xs text-muted">“{x.note}”</span>}
                    </span>
                    <button type="button" aria-expanded={open === `tp:${x.code}`} onClick={() => setOpen(open === `tp:${x.code}` ? null : `tp:${x.code}`)}
                      className="cursor-pointer rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold hover:border-brand max-sm:w-full">
                      {open === `tp:${x.code}` ? "Close" : "Review"}
                    </button>
                  </div>
                  {open === `tp:${x.code}` && <TpDecide x={x} done={(ok) => { if (ok) { setOpen(null); refresh(); } }} />}
                </li>
              </ul>
            </div>
          ))}
        </CustomerBox>
        );
      })}
    </>
  );
}

/**
 * Admin's answer on a test print change request (owner 2026-11-12), the same look as a mockup's (ChangeDecisionBox):
 * red box with what was asked and the note; Decline asks why (the customer sees it); Accept starts a new test print,
 * or approves the other TP Rev.
 */
function TpDecide({ x, done }: { x: TpAsk; done: (ok: boolean) => void }) {
  const [mode, setMode] = useState<"accept" | "decline" | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const switching = x.kind === "approve";
  async function go(accept: boolean) {
    setBusy(true); setError("");
    const res = await decideTestPrintChangeAction({ code: x.code, accept, note: text }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) { setError(res.error); return; }
    done(true);
  }
  return (
    <div className="flex flex-col gap-2 rounded-md border border-bad bg-bad-soft px-2.5 py-2 text-sm max-sm:px-2">
      <b className="text-xs">↩ Approved TP Rev {x.approvedN ?? "–"} · customer asks: {switching ? `approve TP Rev ${x.n} instead` : `changes on TP Rev ${x.n ?? ""}`.trim()}</b>
      {x.note ? <p className="m-0 whitespace-pre-wrap">{x.note}</p> : <p className="m-0 text-xs text-muted">No note. Call the customer if anything is unclear.</p>}
      {error && <ErrorBox>{error}</ErrorBox>}
      {mode ? (
        <>
          <span className="text-xs">
            {mode === "decline" ? <b>Decline · why not? The customer sees this.</b>
              : switching ? <><b>✓ Accept:</b> TP Rev {x.n} is approved and the Filing Incharge makes all sizes from it.</>
                : <><b>✓ Accept:</b> a new test print starts; it comes back to you to assign.</>}
          </span>
          <Textarea autoFocus rows={2} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)}
            placeholder={mode === "decline" ? "e.g. printing has started" : "Message for the customer (optional)"} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button small busy={busy} onClick={() => { setMode(null); setText(""); }}>Cancel</Button>
            <Button small variant="primary" busy={busy} disabled={(mode === "decline" && !text.trim())} onClick={() => void go(mode === "accept")}>{mode === "decline" ? "Decline" : "✓ Accept"}</Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          <Button small busy={busy} onClick={() => setMode("decline")}>Decline</Button>
          <Button small variant="ok" busy={busy} onClick={() => setMode("accept")}>{switching ? `✓ Approve TP Rev ${x.n}` : "✓ Accept · new test print"}</Button>
        </div>
      )}
    </div>
  );
}

const RESULT: Record<ChangeDone["result"], { tone: "ok" | "bad" | "info" | "new"; label: (x: ChangeDone) => string }> = {
  approved: { tone: "ok", label: (x) => `✓ Rev ${x.decidedRev ?? x.rev ?? "–"} approved` },
  reopened: { tone: "info", label: () => "🔓 Reopened" },
  declined: { tone: "bad", label: () => "✕ Declined" },
  replaced: { tone: "new", label: () => "Replaced by newer request" },
};

/** A test print decision's result (owner 2026-11-12). */
const TP_RESULT: Record<TpDone["result"], { tone: "ok" | "bad" | "info" | "new"; label: (x: TpDone) => string }> = {
  approved: { tone: "ok", label: (x) => `✓ TP Rev ${x.decidedN ?? x.n ?? "–"} approved` },
  reopened: { tone: "info", label: () => "🧪 New test print" },
  declined: { tone: "bad", label: () => "✕ Declined" },
  replaced: { tone: "new", label: () => "Replaced by newer request" },
};

/** Resolved: the decision record, newest first, no buttons; 200 at a time with "Load more". */
function Resolved({ first, tpDone, match }: { first: { rows: ChangeDone[]; total: number }; tpDone: TpDone[]; match: (x: ChangeDone | TpDone) => boolean }) {
  const [done, setDone] = useState<Done>("all");
  const [list, setList] = useState(first.rows);
  const [total, setTotal] = useState(first.total);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!total && !tpDone.length) return <EmptyState>Nothing resolved yet.</EmptyState>;
  const shown = done === "tp" ? [] : list.filter((x) => match(x) && (done === "all" || x.result === done));
  const tpShown = tpDone.filter((x) => match(x) && (done === "all" || done === "tp" || x.result === done));
  const more = async () => {
    setBusy(true); setErr("");
    const res = await loadResolvedChanges(list.length).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) { setErr(res.error); return; }
    setList([...list, ...res.rows]); setTotal(res.total);
  };
  return (
    <>
      <FilterChips value={done} onChange={setDone} options={[
          { key: "all", label: "All" },
          { key: "reopened", label: "Reopened" },
          { key: "approved", label: "Approved" },
          { key: "declined", label: "Declined" },
          ...(tpDone.length ? [{ key: "tp" as const, label: "🧪 Test print" }] : []),
        ]} />
      {!shown.length && !tpShown.length && <EmptyState>No match.</EmptyState>}
      {customersOf(shown, tpShown).map((name) => {
        const mrs = groups(shown).find((g) => g.name === name)?.mrs ?? [];
        const tps = tpShown.filter((x) => x.customerName === name);
        const n = mrs.reduce((a, m) => a + m.list.length, 0) + tps.length;
        return (
        <CustomerBox key={name} name={name} note={[plural(n, "decision"), mrs.length ? plural(mrs.length, "MR") : "", tps.length ? plural(new Set(tps.map((x) => x.code)).size, "order") : ""].filter(Boolean).join(" · ")}>
          {mrs.map(({ code, list: rowsOf }) => (
            <div key={code} className="flex flex-col border-b border-line last:border-0">
              <MrHead code={code} title={rowsOf[0].requestTitle} />
              <ul className="m-0 flex list-none flex-col p-0">
                {rowsOf.map((x) => (
                  <li key={x.key} className="flex flex-wrap items-start gap-3 px-3.5 py-2.5 max-sm:gap-2 max-sm:px-2">
                    <span className="flex items-center gap-1.5">
                      <Thumb url={x.approvedPic} label={`✓ Rev ${x.approved ?? "–"}`} ok />
                      {x.kind && x.rev !== x.approved && <Thumb url={x.askedPic} label={`Rev ${x.rev ?? "–"}`} />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-sm"><b>Article {x.n || "–"}</b> · {x.title}</span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        {x.kind
                          ? <span className="text-xs text-muted">Asked: {x.kind === "approve" ? `approve Rev ${x.rev} instead` : `changes on Rev ${x.rev}`}</span>
                          : <span className="text-xs text-muted">Reopened by Admin · no request</span>}
                        <Pill tone={RESULT[x.result].tone}>{RESULT[x.result].label(x)}</Pill>
                      </span>
                      {x.note && <span className="text-xs"><span className="text-muted">Customer:</span> “{x.note}”</span>}
                      {x.result !== "replaced" && (
                        <span className="text-xs"><span className="text-muted">{x.decidedBy ?? "Admin"}:</span> {x.reason ? `“${x.reason}”` : <i className="text-muted">no reason written</i>}</span>
                      )}
                      <span className="text-[11px] text-muted">
                        {x.askedAt
                          ? <>asked {when(x.askedAt)} → {x.result === "replaced" ? "replaced" : "decided"} {when(x.decidedAt)} ({tookTime(new Date(x.askedAt), new Date(x.decidedAt))})</>
                          : <>decided {when(x.decidedAt)}</>}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {[...new Set(tps.map((x) => x.code))].map((code) => (
            <div key={code} className="flex flex-col border-b border-line last:border-0">
              <MrHead code={code} title={tps.find((x) => x.code === code)!.requestTitle} order />
              <ul className="m-0 flex list-none flex-col p-0">
                {tps.filter((x) => x.code === code).map((x) => (
                    <li key={x.key} className="flex flex-wrap items-start gap-3 px-3.5 py-2.5 max-sm:gap-2 max-sm:px-2">
                      <span className="flex items-center gap-1.5">
                        <Thumb url={x.approvedPic} label={`✓ TP Rev ${x.approvedN ?? "–"}`} ok />
                        {x.n !== x.approvedN && <Thumb url={x.askedPic} label={`TP Rev ${x.n ?? "–"}`} />}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-sm"><b>🧪 Test print</b> · {x.article || x.requestTitle}</span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-muted">Asked: {x.kind === "approve" ? `approve TP Rev ${x.n} instead` : `changes on TP Rev ${x.n ?? ""}`.trim()}</span>
                          <Pill tone={TP_RESULT[x.result].tone}>{TP_RESULT[x.result].label(x)}</Pill>
                        </span>
                        {x.note && <span className="text-xs"><span className="text-muted">Customer:</span> “{x.note}”</span>}
                        {x.result !== "replaced" && (
                          <span className="text-xs"><span className="text-muted">{x.decidedBy ?? "Admin"}:</span> {x.reason ? `“${x.reason}”` : <i className="text-muted">no reason written</i>}</span>
                        )}
                        <span className="text-[11px] text-muted">asked {when(x.askedAt)} → {x.result === "replaced" ? "replaced" : "decided"} {when(x.decidedAt)} ({tookTime(new Date(x.askedAt), new Date(x.decidedAt))})</span>
                      </span>
                    </li>
                ))}
              </ul>
            </div>
          ))}
        </CustomerBox>
        );
      })}
      {list.length < total && (
        <div className="flex flex-col items-center gap-1">
          <button type="button" disabled={busy} onClick={more}
            className="cursor-pointer rounded-md border border-line bg-surface px-4 py-1.5 text-xs font-semibold hover:border-brand disabled:opacity-60">
            {busy ? "Loading…" : `Load more (${total - list.length} older)`}
          </button>
          {err && <span className="text-xs text-bad">{err}</span>}
        </div>
      )}
    </>
  );
}
