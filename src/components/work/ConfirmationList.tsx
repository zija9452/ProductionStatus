"use client";

import Link from "next/link";
import { cfKey, loadDetail } from "@/lib/offline/details";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import {
  askCustomerAction, confirmationDetailAction, confirmationOrdersAction, confirmationsAction, createCfPictureUpload, moveConfirmationAction, replyConfirmationAction,
} from "@/app/(staff)/app/confirmation-actions";
import { dropChatUpload } from "@/app/upload-actions";
import type { SentFile } from "@/components/requests/chat";
import { uploadToTarget } from "@/components/requests/uploads";
import type { CfDetail, CfRow } from "@/lib/requests/confirmations";
import { FileTile } from "@/components/requests/parts";
import { RushTag } from "@/components/ui/RushTag";
import { Button } from "@/components/ui/Button";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { ErrorBox, Textarea } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/Layout";
import { FilterChips, SearchBox, Toolbar, TopSearch } from "@/components/ui/ListControls";
import { useToast } from "@/components/ui/Toast";
import { CF_MSG, cfStatus, questionText, type CfAction } from "@/lib/domain/confirmation";
import { shortfallDetail, type ShortfallDetail } from "@/app/(staff)/app/shortfall-actions";
import { SfTop } from "./SfTop";
import { MAX_FILE_BYTES, MSG, NET_ERROR } from "@/lib/domain/request";
import { ampm } from "@/lib/domain/time";
import { ConfirmationForm } from "./ConfirmationTop";
import { SidePanel } from "./StageTop";
import { friendlyError } from "@/lib/domain/errors";
import { matchesSearch } from "@/lib/domain/search";

type Flt = "open" | "confirmed" | "all";
const when = (s: string) => ampm(new Date(s).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }));


const COLUMNS: Column<CfRow>[] = [
  // The order's Rush tag too (owner 2026-11-21), as on the order lists.
  { key: "code", header: "Order #", cell: (c) => <span className="font-mono font-semibold text-ok">{c.entry ?? c.code}<RushTag on={c.rush} /></span> },
  { key: "customer", header: "Customer", cell: (c) => c.customer },
  { key: "question", header: "Question", cell: (c) => (
    <span className="flex flex-col gap-0.5 leading-tight">
      {/* One line of the question, so with the Confirmed tag the row stays two lines (owner 2026-11-21). */}
      <span className="max-w-[360px] truncate">{c.question || (c.pics ? "📷 Picture" : "")}</span>
      {/* Answered, pieces still to make (owner 2026-11-19). */}
      {c.status === "confirmed" && c.entryAt === "designer" && <span className="w-fit rounded bg-ok-soft px-1.5 py-px text-[11px] font-semibold text-ok">✓ Confirmed · make the file</span>}
      {c.status === "confirmed" && c.entryAt === "incharge" && <span className="w-fit rounded bg-ok-soft px-1.5 py-px text-[11px] font-semibold text-ok">✓ Confirmed · approve the file</span>}
    </span>
  ) },
  // What happened last (owner 2026-11-21), so Admin and the Incharge see where it stands at a glance.
  { key: "status", header: "Status", cell: (c) => {
    const s = cfStatus(c);
    const tone = s.tone === "ok" ? "bg-ok-soft text-ok" : s.tone === "bad" ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn";
    return (
      <span className="flex flex-col gap-0.5 leading-tight">
        <span className={`keep-round w-fit rounded-full px-2.5 py-px text-[11px] font-semibold whitespace-nowrap ${tone}`}>{s.label}</span>
        {(s.who || s.at) && <span className="text-[11px] whitespace-nowrap text-muted">{[s.who, s.at ? when(s.at) : ""].filter(Boolean).join(" · ")}</span>}
      </span>
    );
  } },
  { key: "scope", header: "What waits", cell: (c) => (c.scope === "whole" ? "Whole order" : `${c.pieces} piece${c.pieces === 1 ? "" : "s"}`) },
  { key: "asked", header: "Asked by", cell: (c) => c.askedBy ?? "" },
  { key: "date", header: "Date", cell: (c) => <span className="font-mono text-xs">{when(c.createdAt)}</span> },
];

/**
 * The Confirmations page (spec 016, owner 2026-11-19): every confirmation this person sees, "+ Create confirmation" for
 * the Filing Designer, and each one's steps and buttons in the side panel. Open / Confirmed / All, like Shortfalls.
 */
export function ConfirmationList({ rows, canCreate, empty, inbox = false }: { rows: CfRow[]; canCreate: boolean; empty: string;
  /** Under the Inbox's orders (owner 2026-11-20): only the ones with me now, no chips or search, as tall as its rows. */
  inbox?: boolean;
}) {
  const router = useRouter();
  const [flt, setFlt] = useState<Flt>("open");
  const [q, setQ] = useState("");
  const [data, setData] = useState<CfRow[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [detail, setDetail] = useState<CfDetail | null | undefined>(undefined);
  const [version, setVersion] = useState(0);
  // Open before any step is what the page sent; other chips (and after a step) come from the server.
  const sent = inbox || (flt === "open" && version === 0);
  const list = sent ? rows : data ?? rows;

  // The chip's list from the server (Open is what the page sent); reloaded after a step.
  useEffect(() => {
    if (sent) return;
    let live = true;
    confirmationsAction(flt).then((r) => live && setData(r)).catch(() => {});
    return () => { live = false; };
  }, [flt, version, sent]);
  // The Open count stays on its chip whichever chip is chosen (owner 2026-11-21); after a step it is fetched again.
  const [openFetched, setOpenFetched] = useState<number | null>(null);
  useEffect(() => {
    if (flt === "open" || version === 0) return;
    let live = true;
    confirmationsAction("open").then((r) => live && setOpenFetched(r.length)).catch(() => {});
    return () => { live = false; };
  }, [flt, version]);
  const openN = flt === "open" ? list.length : version === 0 ? rows.length : openFetched ?? rows.length;
  useEffect(() => {
    if (!sel) return;
    let live = true;
    // Spec 019: the saved copy when there is no internet (saved in the background).
    loadDetail(cfKey(sel), () => confirmationDetailAction(sel)).then(({ data }) => live && setDetail(data)).catch(() => live && setDetail(null));
    return () => { live = false; };
  }, [sel, version]);

  const shown = list.filter((c) => matchesSearch(q, [c.code, c.entry], [c.customer, c.title, c.question, c.askedBy]));
  const i = shown.findIndex((c) => c.id === sel);
  const go = (n: number) => (shown[n] ? () => { setDetail(undefined); setSel(shown[n].id); } : undefined);
  const close = () => { setSel(null); setFull(false); setDetail(undefined); };
  // On the Inbox the page reloads its list (a moved one leaves it).
  const done = () => { setVersion((v) => v + 1); if (inbox) router.refresh(); };
  const current = shown[i];

  const chips = <FilterChips value={flt} onChange={(k) => { setFlt(k); setSel(null); }} options={[
    { key: "open", label: "Open", count: openN },
    { key: "confirmed", label: "Closed" },
    { key: "all", label: "All" },
  ]} />;
  const searchBox = <TopSearch value={q} onChange={setQ} placeholder="Search confirmation" />;
  // Like Shortfalls (owner 2026-11-19): "+ Create" on the left, the chips under it.
  const bar = canCreate
    ? <div className="flex flex-col gap-2.5"><Toolbar><ConfirmationCreate onDone={done} />{searchBox}</Toolbar>{chips}</div>
    : <Toolbar>{chips}{searchBox}</Toolbar>;

  const panel = current ? (
    <DetailPanel title={`${current.entry ?? current.code} · ${current.title}`} full={full} onToggleFull={() => setFull(!full)} onClose={close} onPrev={go(i - 1)} onNext={go(i + 1)}
      // The entry's steps (Upload & submit, Send To Production…) next to the title, as on every panel (owner 2026-11-21).
      titleExtra={detail?.id === current.id && detail.entry && detail.status === "confirmed" && detail.entryStatus === "open"
        ? <EntryWork code={detail.entry} onDone={done} /> : null}>
      {detail?.id === current.id ? <Detail d={detail} onDone={done} />
        : <p className="m-0 text-xs text-muted">{detail === undefined ? "Loading…" : "This confirmation is no longer here. Refresh the list."}</p>}
    </DetailPanel>
  ) : null;

  return (
    <>
      {!inbox && bar}
      {full && panel ? panel : shown.length === 0
        ? <EmptyState>{rows.length || data?.length ? "Nothing here." : empty}</EmptyState>
        // Rows as tall as the orders above them (owner 2026-11-21), not the big Shortfall rows.
        : <DataTable even fit={inbox} rows={shown} columns={COLUMNS} redRow={(c) => c.rush && c.status === "open"} rowKey={(c) => c.id} selected={sel} onSelect={(k) => { setDetail(undefined); setSel(k); }} panel={panel} />}
    </>
  );
}

type Msg = CfDetail["chats"][number]["messages"][number];

/** The held pieces in words for the customer: "#4 · S · Ali · 7" (the sheet's own values, blanks left out). */
const piecesText = (d: CfDetail) => d.sheet
  ? d.sheet.rows.map((r) => [`#${r.rowNo}`, ...r.cells.map((c) => c.trim()).filter((c) => c && c !== "_")].join(" · "))
  : d.pieceList;

/** The held pieces as the order sheet shows them, under the question. */
function PiecesTable({ d }: { d: CfDetail }) {
  if (!d.sheet) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs">
        <thead><tr>
          <th className="border-b border-line px-2 py-2 text-left font-bold text-muted">#</th>
          {d.sheet.headers.map((h) => <th key={h} className="border-b border-line px-3 py-2 text-left font-bold whitespace-nowrap uppercase">{h}</th>)}
        </tr></thead>
        <tbody>{d.sheet.rows.map((r) => (
          <tr key={r.rowNo}>
            <td className="border-b border-line px-2 py-2 font-mono text-muted">{r.rowNo}</td>
            {r.cells.map((c, i) => <td key={i} className="border-b border-line px-3 py-2 whitespace-nowrap">{c === "_" || !c ? "–" : c}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

const Files = ({ m }: { m: Msg }) => (m.files.length ? <div className="flex flex-wrap gap-2">{m.files.map((x) => <FileTile key={x.id} large name={x.name} mime={x.mime} url={x.url} href={x.url} />)}</div> : null);

/** "Filing Incharge" → "FI", "Hifza" → "HI"; mine is "You". */
const initials = (who: string) => {
  const w = who.replace(/[^\p{L}\p{N} ]/gu, "").trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? "?").slice(0, 2)).toUpperCase();
};
const Avatar = ({ mine, who }: { mine: boolean; who: string }) => (
  <span aria-hidden className={`keep-round absolute top-0 left-0 grid size-8 place-items-center rounded-full text-[11px] font-bold ${
    mine ? "bg-brand text-brand-ink" : "bg-sunken text-ink ring-1 ring-line"}`}>{mine ? "You" : initials(who)}</span>
);

/**
 * One step of the talk on the timeline (owner 2026-11-21: like a support ticket): the avatar, who · when · what it is,
 * the words and pictures. A thin line joins the avatars down to the next step; no box around a step.
 */
function Step({ m, tag, tagTone = "muted", line, children }: { m: Msg; tag: string; tagTone?: "muted" | "warn" | "ok"; line: boolean; children?: React.ReactNode }) {
  const who = m.mine ? "You" : m.who ?? "";
  return (
    <li className="relative pb-5 pl-11">
      {line && <span aria-hidden className="absolute top-9 bottom-0 left-4 w-px bg-line" />}
      <Avatar mine={m.mine} who={who} />
      <div className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-0.5">
        <b className="text-[13px] font-semibold">{who}</b>
        <span className="text-xs text-muted">{when(m.at)}</span>
        {/* Only the "will go to Admin" draft keeps its tag; QUESTION / REPLY were noise (owner 2026-11-21). */}
        {tagTone === "warn" && tag === "WILL GO TO ADMIN" && <span className="ml-auto font-mono text-[10px] font-bold tracking-[.08em] text-warn">{tag}</span>}
      </div>
      <div className="mt-1 flex flex-col gap-2.5">
        {m.text && <p className="m-0 whitespace-pre-wrap text-[15px] leading-relaxed">{m.text}</p>}
        <Files m={m} />
        {children}
      </div>
    </li>
  );
}
const StatePill = ({ open, answered = false }: { open: boolean; answered?: boolean }) => (
  <span className={`keep-round rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tracking-[.08em] ${open ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}>
    {open ? "OPEN" : answered ? "ANSWERED" : "CLOSED"}
  </span>
);

/** `direct`: sends the prefill as it is, no box (owner 2026-11-20: "bs wo admin ko sent kr de, ya edit kr k"). */
/** `forward`: Admin passes the customer's reply on, each message with its pictures (an answer, owner 2026-11-21). */
type Btn = { key: "reply" | CfAction | "ask" | "forward"; label: string; prefill: string; primary: boolean; direct?: boolean;
  /** `forward`: the step it is (Admin's answer, or the Incharge passing Admin's answer down). */
  action?: "answer" | "pass_down" };

type Up = { tmp: string; file: File; preview: string; progress: number; done?: SentFile; error?: string };

/**
 * The pictures that go with "✎ Edit & send" / "↪ Ask customer" (owner 2026-11-21): the ones received, all on at first —
 * a click takes one out (or puts it back) — and "+" to add new ones.
 */
function PicPicker({ pics, removed, onToggle, ups, onAdd, onDrop, onRetry, disabled, addOnly = false, noAdd = false }: {
  pics: Msg["files"]; removed: string[]; onToggle: (id: string) => void;
  ups: Up[]; onAdd: (files: File[]) => void; onDrop: (u: Up) => void; onRetry: (u: Up) => void; disabled: boolean;
  /** Only the "+" (and new uploads): "Add pictures". `noAdd`: only the received ones, no "+". */
  addOnly?: boolean; noAdd?: boolean;
}) {
  const going = pics.filter((p) => !removed.includes(p.id)).length + ups.filter((u) => u.done).length;
  if (noAdd && !pics.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-muted">
        {addOnly ? "Add pictures" : <>Pictures · {going} going <span className="font-normal">· click one to leave it out</span></>}
      </span>
      <div className="flex flex-wrap gap-2">
        {pics.map((p) => {
          const off = removed.includes(p.id);
          return (
            <button key={p.id} type="button" disabled={disabled} onClick={() => onToggle(p.id)} aria-pressed={!off}
              title={off ? "Left out · click to send it" : "Going · click to leave it out"} className="relative cursor-pointer rounded-md p-0">
              <span className={off ? "block opacity-35 grayscale" : "block"}><FileTile large name={p.name} mime={p.mime} url={p.url} /></span>
              <span aria-hidden className={`keep-round absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full text-xs font-bold ${
                off ? "border border-line bg-surface text-muted" : "bg-brand text-brand-ink"}`}>{off ? "+" : "✓"}</span>
            </button>
          );
        })}
        {ups.map((u) => (
          <div key={u.tmp} className="flex flex-col items-center gap-1">
            <FileTile large name={u.file.name} mime={u.file.type} url={u.preview} progress={u.done || u.error ? undefined : u.progress} error={u.error} onRemove={() => onDrop(u)} />
            {u.error && <button type="button" className="cursor-pointer text-[11px] font-semibold text-accent" onClick={() => onRetry(u)}>Retry</button>}
          </div>
        ))}
        {!noAdd && <label className={`grid size-[120px] place-items-center rounded-md border border-dashed border-line text-2xl text-muted ${disabled ? "opacity-50" : "cursor-pointer hover:border-brand"}`} title="Add pictures">
          +
          <input type="file" multiple accept="image/*,application/pdf" className="sr-only" disabled={disabled}
            onChange={(e) => { onAdd([...(e.target.files ?? [])]); e.target.value = ""; }} />
        </label>}
      </div>
    </div>
  );
}

/**
 * One confirmation between two people (owner 2026-11-19): the question (pictures, pieces), then what the two said,
 * then their buttons. The Incharge has two of these (Hifza | Admin), Admin two (Filing Incharge | Customer), as tabs.
 */
function Party({ d, channel, messages, pill, buttons, intro, onDone, draft, peer, pics, forward }: {
  d: CfDetail; channel: string; messages: Msg[]; pill: React.ReactNode; buttons: Btn[];
  /** Above the question: who asked whom. */
  intro: string; onDone: () => void;
  /** Nothing asked here yet: what would go (the designer's question, its pictures and pieces), shown before sending. */
  draft?: Msg;
  /** The other person, for "Waiting for … to reply". */
  peer?: string;
  /**
   * The pictures received, per button, to keep or leave out when sending on (owner 2026-11-21): Edit & send to Admin,
   * Ask customer, and Forward the customer's reply.
   */
  pics?: Partial<Record<Btn["key"], Msg["files"]>>;
  /** The customer's reply messages, forwarded each with its own pictures (owner 2026-11-21), by the "answer" button. */
  forward?: Msg[];
}) {
  const toast = useToast();
  // Big buttons at the end; one opens the box (owner 2026-11-21), with its text ready (Admin's answer to pass on, the
  // question to edit, the customer's question), and Send / Cancel under it.
  const [doing, setDoing] = useState<Btn | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // The button whose send is in flight spins.
  const [sending, setSending] = useState<Btn | null>(null);
  // Sending pictures on (owner 2026-11-21): the received ones left out, and new uploads.
  const [removed, setRemoved] = useState<string[]>([]);
  const [ups, setUps] = useState<Up[]>([]);
  // Forwarding the customer's reply: one block per message, its words (editable) and its own pictures.
  const fwd = !!doing && doing.key === "forward" && !!forward?.length;
  const [partText, setPartText] = useState<string[]>([]);
  const withPics = !!doing && !fwd && !!pics?.[doing.key];
  const uploading = ups.some((u) => !u.done && !u.error);
  const [question, ...rest] = messages;
  const iAsked = !!question?.mine;

  async function attach(file: File, tmp = crypto.randomUUID()) {
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const mime = file.type || "application/octet-stream";
    setUps((u) => [...u.filter((x) => x.tmp !== tmp), { tmp, file, preview: URL.createObjectURL(file), progress: 0 }]);
    const set = (patch: Partial<Up>) => setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, ...patch } : x)));
    try {
      const t = await createCfPictureUpload({ id: d.id, fileName: file.name, mime, size: file.size });
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data, file, (progress) => set({ progress }));
      set({ progress: 100, done: { id: tmp, provider: t.data.provider, key: t.data.key, name: file.name, mime, size: file.size } });
    } catch (e) {
      set({ error: friendlyError(e) });
    }
  }
  function drop(u: Up) {
    URL.revokeObjectURL(u.preview);
    setUps((x) => x.filter((y) => y.tmp !== u.tmp));
    if (u.done) void dropChatUpload({ provider: u.done.provider, key: u.done.key }).catch(() => undefined);
  }
  function close() {
    ups.forEach(drop);
    setDoing(null); setNote(""); setError(""); setRemoved([]); setPartText([]);
  }

  async function run(btn: Btn, text: string) {
    const doing = btn, note = text;
    if ((doing.key === "answer" || doing.key === "reply") && !note.trim()) return setError(doing.key === "answer" ? CF_MSG.answer : "Write it first.");
    const forwarding = btn.key === "forward" && !!forward?.length;
    const parts = forwarding ? forward!.map((m, k) => ({ text: partText[k] ?? m.text, keepFileIds: m.files.map((f) => f.id).filter((x) => !removed.includes(x)) })) : undefined;
    if (forwarding && !parts!.some((p) => p.text.trim() || p.keepFileIds.length) && !ups.some((u) => u.done)) return setError(CF_MSG.answer);
    const picked = !btn.direct && !forwarding && !!pics?.[btn.key];
    const keepFileIds = (pics?.[btn.key] ?? []).map((p) => p.id).filter((x) => !removed.includes(x));
    const add = ups.flatMap((u) => (u.done ? [u.done] : []));
    setBusy(true); setError(""); setSending(btn);
    const res = doing.key === "ask"
      ? await askCustomerAction({ id: d.id, text: note, keepFileIds, add }).catch(() => ({ ok: false as const, error: NET_ERROR }))
      : doing.key === "reply"
        ? await replyConfirmationAction({ id: d.id, text: note, channel: channel === "customer" ? null : channel as "incharge_designer" }).catch(() => ({ ok: false as const, error: NET_ERROR }))
        : await moveConfirmationAction({ id: d.id, action: doing.key === "forward" ? doing.action ?? "answer" : doing.key, note, ...(picked ? { keepFileIds, add } : {}), ...(forwarding ? { parts, add } : {}) })
          .catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    setSending(null);
    if (!res.ok) return setError(res.error ?? NET_ERROR);
    toast(doing.key === "pass_down" || doing.key === "answer" || doing.key === "forward" ? "Replied and closed" : "Sent");
    setDoing(null); setNote(""); setRemoved([]); setUps([]); setPartText([]);
    onDone();
  }

  // Whose turn it is: the last word is mine (or nothing came back yet) → waiting for them.
  const last = messages[messages.length - 1];
  const waiting = d.open && !!last && last.mine && !!peer;
  const scope = d.scope === "whole" ? "Whole order" : `${d.pieces} piece${d.pieces === 1 ? "" : "s"}`;
  return (
    <div className="flex flex-col gap-5">
      {/* Status, who → whom, and what waits (owner 2026-11-21). */}
      <div className="flex flex-wrap items-center gap-2">
        {pill}
        <span className="keep-round rounded-full bg-sunken px-2.5 py-0.5 text-[11px] font-semibold text-ink">{scope}</span>
        <span className="text-xs text-muted">{intro}</span>
      </div>

      {question || draft ? (
        <ol className="m-0 list-none p-0">
          {question ? (
            <Step m={question} tag="QUESTION" line={rest.length > 0 || waiting}>
              {channel !== "customer" && <PiecesTable d={d} />}
            </Step>
          ) : (
            <Step m={{ ...draft!, mine: true }} tag="WILL GO TO ADMIN" tagTone="warn" line={false}><PiecesTable d={d} /></Step>
          )}
          {rest.map((m, k) => (
            <Step key={m.id} m={m} line={k < rest.length - 1 || waiting}
              tag={m.mine === iAsked ? "ASKED AGAIN" : "REPLY"} tagTone={m.mine === iAsked ? "warn" : "ok"} />
          ))}
          {waiting && (
            <li className="relative flex min-h-8 items-center pl-11 text-[13px] text-muted">
              <span aria-hidden className="keep-round absolute top-0 left-0 grid size-8 place-items-center rounded-full border border-dashed border-line">
                <span className="keep-round size-2 animate-pulse rounded-full bg-warn" />
              </span>
              Waiting for {peer} to reply…
            </li>
          )}
        </ol>
      ) : <span className="text-xs text-muted">Nothing asked here yet.</span>}
      {question && !rest.length && !waiting && d.open && <span className="text-xs text-muted">No reply yet.</span>}

      {/* Big buttons across the end (owner 2026-11-21); "Ask again", "Reply"… open the box, a direct one sends at once. */}
      {buttons.length > 0 && !doing && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          {buttons.map((x) => (
            <Button key={`${x.key}${x.direct ? "-direct" : ""}`} variant={x.primary ? "primary" : "default"} busy={sending === x}
              className="min-w-[140px] flex-1 justify-center !py-2.5" disabled={busy}
              onClick={() => { if (x.direct) { void run(x, x.prefill); return; } setDoing(x); setNote(x.prefill); setError(""); }}>{x.label}</Button>
          ))}
        </div>
      )}
      {doing && (
        <div className="flex flex-col gap-2.5 border-t border-line pt-4">
          <b className="text-xs font-semibold text-muted">{doing.label.replace(/^[^\p{L}]+/u, "")}</b>
          {fwd ? (
            // Each customer message as it came, its words editable and its own pictures with it (owner 2026-11-21).
            <div className="flex flex-col gap-4">
              {forward!.map((m, k) => (
                <div key={m.id} className="flex flex-col gap-2 border-l-2 border-brand pl-3">
                  <span className="text-[11px] font-semibold text-muted">{m.who} · {when(m.at)}</span>
                  <Textarea rows={2} maxLength={4000} value={partText[k] ?? m.text} disabled={busy} autoFocus={k === 0} placeholder="(no words, pictures only)"
                    onChange={(e) => { const t = e.target.value; setPartText((x) => { const c = forward!.map((y, j) => x[j] ?? y.text); c[k] = t; return c; }); setError(""); }} />
                  <PicPicker noAdd pics={m.files} removed={removed} disabled={busy} ups={[]} onAdd={() => undefined} onDrop={() => undefined} onRetry={() => undefined}
                    onToggle={(id) => setRemoved((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]))} />
                </div>
              ))}
              <PicPicker addOnly pics={[]} removed={[]} onToggle={() => undefined} disabled={busy}
                ups={ups} onAdd={(fs) => fs.forEach((f) => void attach(f))} onDrop={drop} onRetry={(u) => void attach(u.file, u.tmp)} />
            </div>
          ) : (
          <Textarea rows={doing.key === "ask" ? 5 : 3} maxLength={2000} value={note} disabled={busy} autoFocus
            onChange={(e) => { setNote(e.target.value); setError(""); }}
            placeholder={doing.key === "ask" ? "Write to the customer…" : "Write here…"} />
          )}
          {withPics && (
            <PicPicker pics={pics?.[doing.key] ?? []} removed={removed} disabled={busy}
              onToggle={(id) => setRemoved((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]))}
              ups={ups} onAdd={(fs) => fs.forEach((f) => void attach(f))} onDrop={drop} onRetry={(u) => void attach(u.file, u.tmp)} />
          )}
          <div className="flex gap-2">
            <Button className="w-28 justify-center !py-2.5" disabled={busy} onClick={close}>Cancel</Button>
            <Button variant="primary" className="flex-1 justify-center !py-2.5" busy={busy} disabled={uploading} onClick={() => void run(doing, note)}>
              {doing.key === "ask" ? "↪ Send to customer" : doing.key === "pass_up" ? "↑ Send to Admin" : doing.key === "answer" || doing.key === "pass_down" || doing.key === "forward" ? "✓ Send & close" : "Send"}
            </Button>
          </div>
        </div>
      )}
      {error && <ErrorBox>{error}</ErrorBox>}
    </div>
  );
}

/**
 * The side panel (owner 2026-11-19): each two-person confirmation on its own tab. The designer has one (with the
 * Incharge, or Admin when sent straight); the Incharge "Hifza | Admin"; Admin "Filing Incharge | Customer".
 */
function Detail({ d, onDone }: { d: CfDetail; onDone: () => void }) {
  const chat = (c: string | null) => d.chats.find((x) => x.channel === c);
  const main = chat(d.main);
  const sub = chat(d.sub);
  const askCustomer = d.open && d.holder === "admin" && d.dir === "ask" && d.actions.includes("answer");
  const close = d.actions.includes("pass_down") ? { key: "pass_down" as const, prefill: d.answer }
    : d.actions.includes("answer") ? { key: "answer" as const, prefill: "" } : null;
  const iAsked = !!main?.messages[0]?.mine;
  const mainTitle = main?.title ?? "";
  // Admin: the customer's reply, what they wrote after the last word to them (owner 2026-11-21: forward it, edited,
  // each message with its own pictures), from the Customer tab or straight from the talk below (Incharge / designer).
  const cust = d.sub === "customer" ? sub?.messages ?? [] : [];
  const lastOurs = cust.reduce((k, m, j) => (m.who !== d.customer ? j : k), -1);
  const reply = cust.slice(lastOurs + 1).filter((m) => m.who === d.customer);
  const forward: Btn | null = d.customerReplied && close?.key === "answer" && reply.length
    ? { key: "forward", action: "answer", label: `↪ Forward to ${mainTitle}`, prefill: "", primary: true }
    : null;
  // The Incharge, just like Admin (owner 2026-11-21): Admin's answer on to the designer, each message with its pictures.
  const adminTalk = d.sub === "admin_incharge" ? sub?.messages ?? [] : [];
  const lastMine = adminTalk.reduce((k, m, j) => (m.mine ? j : k), -1);
  const adminAnswer = adminTalk.slice(lastMine + 1).filter((m) => !m.mine);
  // On the Admin tab, under Admin's messages (owner 2026-11-21), not on the designer's tab.
  const passOn: Btn | null = close?.key === "pass_down" && adminAnswer.length
    ? { key: "forward", action: "pass_down", label: `↪ Forward to ${mainTitle}`, prefill: "", primary: true }
    : null;
  const mainForward = forward ? { btn: { ...forward, primary: false }, msgs: reply } : null;
  type Tab = { key: string; title: string; dot: boolean; body: React.ReactNode };
  const tabs: Tab[] = [];
  if (main) {
    const buttons: Btn[] = [
      ...(d.canReply ? [{ key: "reply" as const, label: iAsked ? "＋ Ask again" : "Reply", prefill: "", primary: false }] : []),
      // Admin: the customer's reply can go on from here too, as on the Customer tab; the Incharge: Admin's answer.
      ...(mainForward ? [mainForward.btn] : []),
      ...(close ? [{ key: close.key, label: "✓ Reply & close", prefill: close.prefill, primary: true }] : []),
    ];
    tabs.push({ key: "main", title: mainTitle, dot: !!close, body: (
      <Party d={d} channel={main.channel} messages={main.messages} buttons={buttons} onDone={onDone} peer={mainTitle} forward={mainForward?.msgs}
        pill={<StatePill open={d.open} />} intro={`${iAsked ? `You → ${mainTitle}` : `${mainTitle} → You`} · ${d.customer}`} />
    ) });
  }
  // The Incharge's own confirmation to Admin.
  if (d.sub === "admin_incharge" && (sub?.messages.length || d.actions.includes("pass_up"))) {
    const asked = !!sub?.messages.length;
    const buttons: Btn[] = [
      // As it is, like a snapshot (question, pictures, pieces), or edited first (owner 2026-11-20).
      ...(!asked && d.actions.includes("pass_up") ? [
        { key: "pass_up" as const, label: "↑ Send to Admin", prefill: main?.messages[0]?.text ?? d.question, primary: true, direct: true },
        { key: "pass_up" as const, label: "✎ Edit & send", prefill: main?.messages[0]?.text ?? d.question, primary: false },
      ] : []),
      ...(asked && d.holder === "admin" && d.dir === "ask" ? [{ key: "reply" as const, label: "＋ Ask again", prefill: "", primary: false }] : []),
      // Admin answered, not passed down yet: ask Admin again, and it opens with Admin again (owner 2026-11-21).
      ...(asked && d.actions.includes("reask") ? [{ key: "reask" as const, label: "＋ Ask Admin again", prefill: "", primary: false }] : []),
      ...(passOn ? [passOn] : []),
    ];
    // A dot (and the panel opens here) when there is something to send up, or Admin's answer to forward.
    tabs.push({ key: "admin", title: "Admin", dot: (!asked && d.actions.includes("pass_up")) || !!passOn, body: (
      <Party d={d} channel="admin_incharge" messages={sub?.messages ?? []} buttons={buttons} onDone={onDone} draft={asked ? undefined : main?.messages[0]} peer="Admin" pics={{ pass_up: main?.messages[0]?.files ?? [] }} forward={passOn ? adminAnswer : undefined}
        pill={asked ? <StatePill open={d.holder === "admin"} answered /> : null} intro={asked ? "You → Admin" : "Ask Admin if you do not know the answer."} />
    ) });
  }
  // Admin's talk with the customer while Admin holds it.
  if (d.sub === "customer" && (sub?.messages.length || askCustomer)) {
    // A dot when the customer has answered (owner 2026-11-21); the panel opens on it.
    tabs.push({ key: "customer", title: "Customer", dot: d.customerReplied, body: (
      <Party d={d} channel="customer" messages={cust} onDone={onDone} pill={null} intro={`You → ${d.customer}`} peer={d.customer}
        pics={{ ask: d.chats.flatMap((c) => c.messages.flatMap((m) => m.files)).filter((f, k, a) => d.askFileIds.includes(f.id) && a.findIndex((x) => x.id === f.id) === k) }}
        forward={forward ? reply : undefined}
        buttons={[
          ...(askCustomer ? [{ key: "ask" as const, label: forward ? "↪ Ask again" : "↪ Ask customer", prefill: forward ? "" : questionText(d.question, piecesText(d)), primary: false }] : []),
          ...(forward ? [forward] : []),
        ]} />
    ) });
  }
  // The talks this person is not in, read only (owner 2026-11-20: Admin reads the designer's talk with the Incharge,
  // the Incharge a designer's question sent straight to Admin).
  for (const c of d.chats) {
    if (c.channel === d.main || c.channel === d.sub || c.channel === "customer" || !c.messages.length) continue;
    tabs.push({ key: c.channel, title: c.title, dot: false, body: (
      <Party d={d} channel={c.channel} messages={c.messages} buttons={[]} onDone={onDone} pill={<StatePill open={d.status === "open"} />} intro="Read only" />
    ) });
  }
  const [tab, setTab] = useState(() => (tabs.find((t) => (t.key === "customer" || t.key === "admin") && t.dot) ?? tabs.find((t) => t.dot) ?? tabs[0])?.key ?? "main");
  const active = tabs.find((t) => t.key === tab) ?? tabs[0];
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <b className="font-mono text-[13px]">CONFIRMATION · {d.entry ?? d.code}</b>
        <Link href={`/app/${d.orderPage}?open=${encodeURIComponent(d.code)}`} className="ml-auto text-xs font-semibold text-accent hover:underline">Open order →</Link>
      </div>
      {tabs.length > 1 && (
        <div role="tablist" aria-label="Confirmation" className="keep-round flex gap-1 overflow-x-auto border-b border-line">
          {tabs.map((t) => (
            <button key={t.key} role="tab" type="button" aria-selected={t.key === active?.key} onClick={() => setTab(t.key)}
              className={`-mb-px flex cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-3 pb-2 pt-1.5 text-[13px] font-semibold ${
                t.key === active?.key ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}>
              {t.title}{t.dot && <span aria-label="Your next step is here" className="size-2 rounded-full bg-brand" />}
            </button>
          ))}
        </div>
      )}
      {/* Keyed by tab: each tab's reply box keeps its own text. */}
      <Fragment key={active?.key}>{active?.body}</Fragment>
    </div>
  );
}

/** "+ Create confirmation" (owner 2026-11-19): pick one of your orders, then the question (like Create shortfall). */
function ConfirmationCreate({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Awaited<ReturnType<typeof confirmationOrdersAction>> | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => {
    if (!open || pick) return;
    let live = true;
    const t = setTimeout(() => confirmationOrdersAction(q).then((r) => live && setRes(r)).catch(() => {}), 250);
    return () => { live = false; clearTimeout(t); };
  }, [open, pick, q]);
  const close = () => { setOpen(false); setPick(null); setQ(""); setRes(null); };
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>+ Create confirmation</Button>
      {open && pick && res && (
        <ConfirmationForm code={pick} adminOnly={res.adminOnly} incharge={res.incharge} onBack={() => setPick(null)} onClose={close} onDone={() => { close(); onDone(); }} />
      )}
      {open && !pick && (
        <SidePanel label="Create confirmation" title="Create confirmation · choose the order" onClose={close}>
          <div className="flex flex-col gap-3 p-4">
            <SearchBox value={q} onChange={setQ} placeholder="Search order #, customer" />
            <p className="m-0 text-xs text-muted">Your orders with you now (not during a test print).</p>
            {res === null ? <p className="m-0 text-sm text-muted">Loading…</p>
              : res.orders.length === 0 ? <p className="m-0 text-sm text-muted">No order found.</p> : (
                <ul className="m-0 flex list-none flex-col p-0">
                  {res.orders.map((o) => (
                    <li key={o.code}>
                      <button type="button" onClick={() => setPick(o.code)}
                        className="flex w-full cursor-pointer items-center gap-3 border-b border-line px-2 py-3 text-left hover:bg-sunken">
                        <span className="font-mono font-semibold text-ok">{o.code}</span>
                        <span className="min-w-0 flex-1 truncate">{o.customer}</span>
                        <span className="truncate text-xs text-muted">{o.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </SidePanel>
      )}
    </>
  );
}

/**
 * Once answered, the held pieces are made like any order piece (owner 2026-11-19): the designer's Upload & submit for
 * them, then the Filing Incharge's Approve / Back, the same buttons as a designing shortfall. Here, never on a
 * shortfall list.
 */
function EntryWork({ code, onDone }: { code: string; onDone: () => void }) {
  const [sd, setSd] = useState<ShortfallDetail | null | undefined>(undefined);
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    shortfallDetail("confirmations", code).then((x) => live && setSd(x)).catch(() => live && setSd(null));
    return () => { live = false; };
  }, [code, n]);
  if (!sd || !sd.actions.length) return null;
  return <span className="flex flex-wrap items-center gap-2"><SfTop d={sd} onDone={() => { setN((x) => x + 1); onDone(); }} /></span>;
}
