"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { findWaitingRequests, reviewArticles, waitingArticlesOf } from "@/app/(staff)/app/work-actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, inputClass, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR, WAITING_LIMIT } from "@/lib/domain/request";
import type { WaitingArticle, WaitingRequest } from "@/lib/requests/customer-approvals";

/**
 * Admin records what a customer said by phone or WhatsApp (owner 2026-11-03: on "With customers", above the list; not
 * in the side panel). Built for many customers (100+) and many waiting articles (1000+): search by customer, MR number
 * or order name (on the server, oldest first, at most 20 shown), choose the request, and only its waiting articles
 * load. Then "✓ Customer approved" or "Customer wants changes" (with what they asked).
 */
export function CustomerApprovals({ count }: { count: number }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<WaitingRequest[] | null>(null);
  const [req, setReq] = useState<WaitingRequest | null>(null);
  const [articles, setArticles] = useState<WaitingArticle[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [changes, setChanges] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [reload, setReload] = useState(0);

  // Search as Admin types (a short pause first so every key is not a request).
  useEffect(() => {
    if (req) return;
    let live = true;
    const t = setTimeout(() => {
      findWaitingRequests(q).then((rows) => { if (live) setFound(rows); }).catch(() => { if (live) setError(NET_ERROR); });
    }, q ? 250 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [q, req, reload]);

  useEffect(() => {
    if (!req) return;
    let live = true;
    waitingArticlesOf(req.code).then((a) => { if (live) setArticles(a); }).catch(() => { if (live) setError(NET_ERROR); });
    return () => { live = false; };
  }, [req]);

  if (!count) return null;

  const choose = (r: WaitingRequest | null) => {
    setReq(r); setArticles(null); setPicked([]); setChanges(false); setNote(""); setError("");
  };
  const ids = picked.filter((id) => articles?.some((a) => a.id === id));
  const allPicked = !!articles?.length && ids.length === articles.length;

  function send(decision: "ok" | "changes") {
    if (!req || !ids.length) return;
    if (decision === "changes" && !note.trim()) return setError("Write what the customer wants changed.");
    start(async () => {
      setError("");
      const res = await reviewArticles({ code: req.code, itemIds: ids, decision, note, forCustomer: true }).catch(() => ({ ok: false as const, error: NET_ERROR }));
      if (!res.ok) return setError(res.error);
      toast(`${req.code} · ${ids.length} article${ids.length > 1 ? "s" : ""} ${decision === "ok" ? "approved by the customer" : "sent back with the customer's changes"}`);
      choose(null);
      setReload((n) => n + 1);
      router.refresh();
    });
  }

  return (
    <section aria-label="Record a customer's answer" className="overflow-hidden rounded-lg border border-line bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex min-w-0 flex-col">
          <h3 className="m-0 text-sm font-bold">Record a customer&apos;s answer</h3>
          <span className="text-xs text-muted">Approved or changes asked by phone or WhatsApp</span>
        </div>
        <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-semibold text-info">{count} article{count === 1 ? "" : "s"} waiting</span>
      </header>

      <div className="flex flex-col gap-4 p-4">
        {/* Always here (owner 2026-11-03): typing again leaves the chosen request and searches. */}
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); if (req && !pending) choose(null); }}
          aria-label="Search customer, MR number or order name" placeholder="Search customer, MR number or order name…" className={inputClass} />
        {!req ? (
          <>
            <div className="overflow-hidden rounded-md border border-line">
              <div className="flex items-center gap-3 border-b border-line bg-sunken px-3 py-2 text-xs font-semibold text-muted">
                <span className="w-20">Request</span><span className="flex-1">Customer · order</span><span className="w-20 text-right">Waiting</span>
              </div>
              {found === null ? <p className="m-0 px-3 py-3 text-xs text-muted">Loading…</p>
                : !found.length ? <p className="m-0 px-3 py-3 text-xs text-muted">Nothing matches “{q}”.</p>
                  : (
                    <ul className="m-0 max-h-80 list-none overflow-auto p-0">
                      {found.map((r) => (
                        <li key={r.code} className="border-b border-line last:border-b-0">
                          <button type="button" onClick={() => choose(r)}
                            className="flex w-full cursor-pointer items-center gap-3 bg-transparent px-3 py-2.5 text-left text-sm hover:bg-sunken/60">
                            <span className="w-20 font-mono text-xs font-semibold text-ok">{r.code}</span>
                            <span className="min-w-0 flex-1 truncate"><b>{r.customerName}</b> <span className="text-muted">· {r.title}</span></span>
                            <span className="w-20 text-right text-xs text-muted">{r.waiting} article{r.waiting === 1 ? "" : "s"}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
            </div>
            {found && found.length >= WAITING_LIMIT && (
              <span className="text-xs text-muted">Showing the {WAITING_LIMIT} oldest. Type a customer name or MR number to find others.</span>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2.5 rounded-md bg-sunken px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 truncate"><span className="font-mono text-xs font-semibold text-ok">{req.code}</span> · <b>{req.customerName}</b> <span className="text-muted">· {req.title}</span></span>
            </div>
            <div className="overflow-hidden rounded-md border border-line">
              <div className="flex items-center gap-3 border-b border-line bg-sunken px-3 py-2 text-xs font-semibold text-muted">
                {!!articles && articles.length > 1 && (
                  <input type="checkbox" aria-label="Select all articles" checked={allPicked} className="size-4 accent-[var(--brand)]"
                    onChange={() => setPicked(allPicked ? [] : articles.map((a) => a.id))} />
                )}
                <span className="flex-1">Article</span>
                <span className="w-28 text-right">Style</span>
                <span className="w-14 text-right">Rev</span>
              </div>
              {articles === null ? <p className="m-0 px-3 py-3 text-xs text-muted">Loading…</p>
                : !articles.length ? <p className="m-0 px-3 py-3 text-xs text-muted">Nothing is waiting on this request any more.</p>
                  : (
                    <ul className="m-0 list-none p-0">
                      {articles.map((a) => (
                        <li key={a.id} className="border-b border-line last:border-b-0">
                          <label className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm ${ids.includes(a.id) ? "bg-accent-soft" : "hover:bg-sunken/60"}`}>
                            <input type="checkbox" checked={ids.includes(a.id)} className="size-4 accent-[var(--brand)]"
                              onChange={() => setPicked((x) => (x.includes(a.id) ? x.filter((y) => y !== a.id) : [...x, a.id]))} />
                            <span className="flex min-w-0 flex-1 items-center gap-2">
                              <span className="grid h-6 min-w-6 flex-none place-items-center rounded-md bg-sunken px-1.5 font-mono text-[11px] font-bold">{a.n}</span>
                              <b className="min-w-0 truncate">{a.title}</b>
                            </span>
                            <span className="w-28 truncate text-right text-xs text-muted">{a.style ?? "–"}</span>
                            <span className="w-14 text-right font-mono text-xs text-muted">{a.rev ?? "–"}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
            </div>
            {changes && (
              <Field label="What does the customer want changed?">
                <Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Make the logo bigger, change the collar to white" />
              </Field>
            )}
          </>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
      </div>

      {req && !!articles?.length && (
        <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line bg-sunken/50 px-4 py-3">
          <span className="text-xs text-muted">{ids.length ? `${ids.length} of ${articles.length} selected` : "Tick the articles the customer answered"}</span>
          <div className="flex flex-wrap gap-2">
            {!changes ? (
              <>
                <Button busy={pending} disabled={!ids.length} onClick={() => setChanges(true)}>Customer wants changes</Button>
                <Button variant="ok" busy={pending} disabled={!ids.length} onClick={() => send("ok")}>✓ Customer approved</Button>
              </>
            ) : (
              <>
                <Button busy={pending} onClick={() => { setChanges(false); setNote(""); }}>Cancel</Button>
                <Button variant="primary" busy={pending} disabled={!ids.length || !note.trim()} onClick={() => send("changes")}>Save the customer&apos;s changes</Button>
              </>
            )}
          </div>
        </footer>
      )}
    </section>
  );
}
