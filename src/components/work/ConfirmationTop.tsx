"use client";

import { toBlob } from "html-to-image";
import { Fragment, useEffect, useState } from "react";
import { confirmationPieces, createConfirmationUpload, raiseConfirmationAction } from "@/app/(staff)/app/confirmation-actions";
import type { StaffDetail } from "@/app/(staff)/app/work-actions";
import { dropChatUpload } from "@/app/upload-actions";
import { FileTile } from "@/components/requests/parts";
import { uploadToTarget } from "@/components/requests/uploads";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { CF_MSG, hasQuestion } from "@/lib/domain/confirmation";
import { MAX_FILE_BYTES, MSG, NET_ERROR } from "@/lib/domain/request";
import { sheetColumns } from "@/lib/domain/shortfall";
import type { SentFile } from "@/components/requests/chat";
import { ListSkeleton } from "@/components/ui/Loaders";
import { PartsBar, SelectedPreview, TickAll } from "./PartsBar";
import { SidePanel } from "./StageTop";
import { SendIcon } from "./QuickForward";
import { friendlyError } from "@/lib/domain/errors";

type Pieces = Awaited<ReturnType<typeof confirmationPieces>>;
/**
 * The ticked pieces as a picture of the order sheet (owner 2026-11-20: "jb designer tick kre to wo snapshot bna lo"):
 * its columns, the ticked rows and what is on hold. It goes with the question, up to Admin and on to the customer.
 */
async function sheetSnapshot(code: string, item: NonNullable<Pieces>["items"][number], rows: number[], held: Record<number, string[]>): Promise<File | null> {
  const headers = sheetColumns(item.rows, item.headers);
  const hold = item.parts.length > 0;
  const cell = (tag: "th" | "td", text: string, head = false) => {
    const el = document.createElement(tag);
    el.textContent = text;
    Object.assign(el.style, { border: "1px solid #d4d4d4", padding: "8px 12px", textAlign: "left", whiteSpace: "nowrap",
      fontWeight: head ? "700" : "400", background: head ? "#f4f4f4" : "#fff", fontSize: head ? "12px" : "14px", textTransform: head ? "uppercase" : "none" });
    return el;
  };
  const box = document.createElement("div");
  Object.assign(box.style, { position: "fixed", left: "-10000px", top: "0", background: "#fff", color: "#111", padding: "16px", fontFamily: "Arial, sans-serif" });
  const title = document.createElement("div");
  title.textContent = `${code} · ${item.name} · ${rows.length} piece${rows.length === 1 ? "" : "s"}`;
  Object.assign(title.style, { fontWeight: "700", fontSize: "15px", marginBottom: "10px" });
  const table = document.createElement("table");
  Object.assign(table.style, { borderCollapse: "collapse" });
  const head = document.createElement("tr");
  ["#", ...headers, ...(hold ? ["On hold"] : [])].forEach((h) => head.append(cell("th", h, true)));
  table.append(head);
  for (const n of rows) {
    const r = item.rows[n - 1] ?? {};
    const tr = document.createElement("tr");
    const parts = held[n]?.length && held[n].length < item.parts.length ? held[n].join(", ") : "Whole piece";
    [String(n), ...headers.map((h) => (r[h] && r[h] !== "_" ? r[h] : "–")), ...(hold ? [parts] : [])].forEach((v) => tr.append(cell("td", v)));
    table.append(tr);
  }
  box.append(title, table);
  document.body.append(box);
  try {
    const blob = await toBlob(box, { pixelRatio: 2, backgroundColor: "#ffffff" });
    return blob ? new File([blob], `${code}-pieces.png`, { type: "image/png" }) : null;
  } finally {
    box.remove();
  }
}

type Up = { tmp: string; file: File; preview: string; progress: number; done?: SentFile; error?: string };

/**
 * On the order's side panel only the "⏸ On confirmation" tag (owner 2026-11-19): confirmations are asked on their own
 * page ("+ Create confirmation"), not from here.
 */
export function ConfirmationTop({ d }: { d: StaffDetail }) {
  if (!d.cfLocked) return null;
  return <span className="keep-round inline-flex items-center rounded-full border border-warn bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn" title={CF_MSG.locked}>⏸ On confirmation</span>;
}

/**
 * The Filing Designer's question (spec 016): a side bar like Create shortfall. Whole order stops the part until the
 * answer comes back; it goes to the Filing Incharge (or Admin), step by step.
 */
export function ConfirmationForm({ code, adminOnly, incharge, onClose, onDone, onBack }: {
  code: string; adminOnly: boolean; incharge: string | null; onClose: () => void; onDone: () => void;
  /** Back to picking the order ("+ Create confirmation"). */
  onBack?: () => void;
}) {
  const toast = useToast();
  const [question, setQuestion] = useState("");
  // "Send to" (owner 2026-11-19): the Filing Incharge by default, or Admin; an Incharge who designs: Admin only.
  const [to, setTo] = useState<"incharge" | "admin">(adminOnly ? "admin" : "incharge");
  const toName = to === "admin" ? "Admin" : "Incharge";
  const [ups, setUps] = useState<Up[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Some pieces (spec 016 US2): the sheet rows ticked, of one article.
  // None picked at first (owner 2026-11-21): the rest of the form shows once Whole order or Some pieces is chosen.
  const [scope, setScope] = useState<"whole" | "pieces" | "">("");
  const [sheet, setSheet] = useState<Pieces | null | undefined>(undefined);
  const [itemId, setItemId] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  // The held parts of each ticked piece: none until chosen (owner 2026-11-21: ticking a piece picks no part); every
  // part = the whole piece.
  const [held, setHeld] = useState<Record<number, string[]>>({});
  // The sheet loads as the form opens (owner 2026-11-21: no wait on "Some pieces").
  useEffect(() => {
    let live = true;
    confirmationPieces(code).then((p) => { if (!live) return; setSheet(p); setItemId(p?.items[0]?.id ?? ""); }).catch(() => { if (live) setSheet(null); });
    return () => { live = false; };
  }, [code]);
  const uploading = ups.some((u) => !u.done && !u.error);
  const sheetItem = sheet?.items.find((i) => i.id === itemId) ?? sheet?.items[0];
  const partList = sheetItem?.parts ?? [];
  // Send stays off until there is a question or an uploaded picture (owner 2026-11-19), and nothing is uploading;
  // Some pieces also needs ticked pieces, each with a part chosen (no note, owner 2026-11-21).
  const piecesReady = picked.length > 0 && (!partList.length || picked.every((n) => held[n]?.length));
  const ready = !uploading && hasQuestion(question, ups.filter((u) => u.done).length) && (scope === "whole" || (scope === "pieces" && piecesReady));

  async function attach(file: File, tmp = crypto.randomUUID()) {
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const mime = file.type || "application/octet-stream";
    setUps((u) => [...u.filter((x) => x.tmp !== tmp), { tmp, file, preview: URL.createObjectURL(file), progress: 0 }]);
    const set = (patch: Partial<Up>) => setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, ...patch } : x)));
    try {
      const t = await createConfirmationUpload({ code: code, fileName: file.name, mime, size: file.size });
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data, file, (progress) => set({ progress }));
      set({ progress: 100, done: { id: tmp, provider: t.data.provider, key: t.data.key, name: file.name, mime, size: file.size } });
    } catch (e) {
      set({ error: friendlyError(e) });
    }
  }

  function remove(u: Up) {
    URL.revokeObjectURL(u.preview);
    setUps((x) => x.filter((y) => y.tmp !== u.tmp));
    if (u.done) void dropChatUpload({ provider: u.done.provider, key: u.done.key }).catch(() => undefined);
  }

  async function send() {
    const files = ups.flatMap((u) => (u.done ? [u.done] : []));
    if (!scope) return;
    if (!hasQuestion(question, files.length)) return setError(CF_MSG.question);
    setBusy(true); setError("");
    // Some pieces: the sheet snapshot goes first with the question (owner 2026-11-20).
    const item = sheet?.items.find((i) => i.id === itemId) ?? sheet?.items[0];
    if (scope === "pieces" && item) {
      try {
        const png = await sheetSnapshot(code, item, picked, held);
        if (!png) throw new Error("empty");
        const t = await createConfirmationUpload({ code, fileName: png.name, mime: png.type, size: png.size });
        if (!t.ok) throw new Error(t.error);
        await uploadToTarget(t.data, png, () => undefined);
        files.unshift({ id: crypto.randomUUID(), provider: t.data.provider, key: t.data.key, name: png.name, mime: png.type, size: png.size });
      } catch {
        setBusy(false);
        return setError("The picture of the order sheet could not be made. Try again.");
      }
    }
    // Every part chosen is the whole piece (sent without parts).
    const pieceParts = Object.fromEntries(picked.filter((n) => held[n]?.length && held[n].length < partList.length).map((n) => [String(n), held[n]]));
    const res = await raiseConfirmationAction({ code, scope, question, files, to, ...(scope === "pieces" ? { itemId, rows: picked, pieceParts } : {}) })
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${res.entry ?? code} · confirmation sent to ${toName}`);
    onDone();
  }

  return (
    <SidePanel label="Confirmation" title={`❓ Confirmation · ${code}`} onClose={() => !busy && onClose()} actions={<>
      <Button small className="!py-2 w-20 justify-center" disabled={busy} onClick={onClose}>Cancel</Button>
      <Button variant="primary" small className="!py-2" busy={busy} disabled={!ready} onClick={send}><SendIcon /> Send to {toName}</Button>
    </>}>
      <div className="flex flex-col gap-4 p-4">
        {/* The order picked and the code this confirmation gets (owner 2026-11-21). Some pieces gets its own -C entry;
            a Whole order one goes by the order's code. The server gives the next free number when it is sent. */}
        {onBack && <button type="button" onClick={onBack} disabled={busy} className="cursor-pointer self-start text-sm font-semibold text-accent hover:underline">‹ Another order</button>}
        {/* One box a line (owner 2026-11-21). */}
        <div className="flex flex-col gap-3">
          <Field label="Order">
            <Input readOnly disabled value={code} aria-label="Order" className="cursor-default !text-muted" />
          </Field>
          <Field label="New confirmation">
            <Input readOnly disabled aria-label="New confirmation" className="cursor-default !text-muted"
              value={scope !== "pieces" ? code : sheet ? sheet.nextCode : sheet === null ? "–" : "…"} />
          </Field>
        </div>
        <Field label="What waits">
          {/* Two boxed choices with room (owner 2026-11-21), the theme's chosen look as the Print / Next stage choices
              (QuickForward): brand border and soft tint when chosen, a plain line otherwise. */}
          <div className="flex flex-col gap-2" role="radiogroup" aria-label="What waits">
            {([
              { key: "whole", title: "Whole order", note: "The order stops here until the answer comes back. Upload & submit waits." },
              { key: "pieces", title: "Some pieces", note: "Tick the pieces with a doubt. The rest goes on to production now." },
            ] as const).map((o) => (
              <label key={o.key} className={`flex cursor-pointer items-start gap-3 border px-4 py-3.5 ${scope === o.key ? "border-brand bg-accent-soft" : "border-line hover:border-muted"}`}>
                <input type="radio" name="cf-scope" checked={scope === o.key} onChange={() => setScope(o.key)} className="mt-1 size-4 shrink-0 accent-[var(--brand)]" />
                <span className="flex flex-col gap-1">
                  <b className="text-[15px] font-semibold">{o.title}</b>
                  <span className="text-[13px] leading-snug text-muted">{o.note}</span>
                </span>
              </label>
            ))}
          </div>
        </Field>
        {scope === "pieces" && <PiecePick sheet={sheet} itemId={itemId} picked={picked} held={held} onHeld={setHeld}
          onItem={(id) => { setItemId(id); setPicked([]); setHeld({}); }} onPicked={setPicked} />}
        {/* The ticked pieces as they will go (owner 2026-11-21: a preview before sending). */}
        {scope === "pieces" && sheetItem && (
          <SelectedPreview headers={sheetColumns(sheetItem.rows, sheetItem.headers)} rows={sheetItem.rows} parts={sheetItem.parts}
            picks={picked.map((n) => ({ rowNo: n, parts: held[n] ?? [] }))} />
        )}
        {/* The question, pictures and Send to come after the choice (owner 2026-11-21); Some pieces has its sheet first. */}
        {scope && <>
        <Field label="Question">
          <Textarea rows={4} maxLength={2000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Collar navy or black?" />
        </Field>
        <Field label="Pictures">
          <div className="flex flex-wrap gap-2">
            {ups.map((u) => (
              <div key={u.tmp} className="flex flex-col items-center gap-1">
                <FileTile name={u.file.name} mime={u.file.type} url={u.preview} href={u.preview} progress={u.done || u.error ? undefined : u.progress} error={u.error} onRemove={() => remove(u)} />
                {u.error && <button type="button" className="cursor-pointer text-[11px] font-semibold text-accent" onClick={() => attach(u.file, u.tmp)}>Retry</button>}
              </div>
            ))}
            <label className="grid size-16 cursor-pointer place-items-center rounded-md border border-dashed border-line text-xl text-muted hover:border-brand" title="Add pictures">
              +
              <input type="file" multiple accept="image/*,application/pdf" className="sr-only"
                onChange={(e) => { [...(e.target.files ?? [])].forEach((f) => attach(f)); e.target.value = ""; }} />
            </label>
          </div>
        </Field>
        {/* "Send to" and its box on one line, the box to the end (owner 2026-11-19); the Incharge first, as in Submit. */}
        <label className="flex items-center gap-4 text-xs font-semibold text-muted">
          <span className="shrink-0">Send to</span>
          <Select aria-label="Send to" value={to} disabled={busy || adminOnly} onChange={(e) => setTo(e.target.value as "incharge" | "admin")} className="min-w-0 flex-1">
            {!adminOnly && <option value="incharge">{incharge ? `${incharge} · ` : "Filing "}Incharge</option>}
            <option value="admin">Admin</option>
          </Select>
        </label>
        </>}
        {error && <ErrorBox>{error}</ErrorBox>}
      </div>
    </SidePanel>
  );
}

/**
 * The order sheet, one line per piece (like the shortfall form): tick the pieces to confirm. Pieces already held (in a
 * C entry or a shortfall) cannot be ticked again.
 */
function PiecePick({ sheet, itemId, picked, held: heldParts, onHeld, onItem, onPicked }: {
  sheet: Pieces | null | undefined; itemId: string; picked: number[]; onItem: (id: string) => void; onPicked: (rows: number[]) => void;
  /** The held parts of each ticked piece (owner 2026-11-20): All, or some, like the shortfall form. */
  held: Record<number, string[]>; onHeld: (h: Record<number, string[]>) => void;
}) {
  // A few grey sheet lines while it loads (owner 2026-11-21: not a "Loading…" line).
  if (sheet === undefined) return <ListSkeleton rows={5} toolbar={false} />;
  if (!sheet || !sheet.items.length) return <ErrorBox>The order sheet could not be loaded. Refresh and try again.</ErrorBox>;
  const item = sheet.items.find((i) => i.id === itemId) ?? sheet.items[0];
  const out = new Map(sheet.held.filter((h) => h.itemId === item.id).map((h) => [h.rowNo, h.code.replace(/^.*-([SC]\d+)$/, "$1")]));
  const headers = sheetColumns(item.rows, item.headers);
  const anyHeld = out.size > 0;
  const free = item.rows.map((_, k) => k + 1).filter((n) => !out.has(n));
  const toggle = (n: number) => {
    const on = picked.includes(n);
    onPicked(on ? picked.filter((x) => x !== n) : [...picked, n].sort((a, b) => a - b));
    if (on) { const h = { ...heldParts }; delete h[n]; onHeld(h); }
  };
  const tickAll = (on: boolean) => { onPicked(on ? free : []); if (!on) onHeld({}); };
  return (
    <div className="flex flex-col gap-2">
      <b className="text-xs font-semibold text-muted">Which pieces? <span className="font-normal">· {item.rows.length} pieces · {picked.length} ticked</span></b>
      {sheet.items.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {sheet.items.map((i) => (
            <button key={i.id} type="button" aria-pressed={i.id === item.id} onClick={() => onItem(i.id)}
              className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold ${i.id === item.id ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`}>{i.name}</button>
          ))}
        </div>
      )}
      {/* The same parts on all ticked pieces, behind a small link (owner 2026-11-21). */}
      <PartsBar parts={item.parts} chosen={picked.map((n) => heldParts[n] ?? [])}
        onSet={(change) => onHeld(Object.fromEntries(picked.map((n) => [n, change(heldParts[n] ?? [])])))} />
      <div className="max-h-[45vh] overflow-auto border border-line">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-surface"><tr>
            <th className="w-8 border-b border-line px-2 py-2 text-left">
              <TickAll all={free.length > 0 && picked.length === free.length} some={picked.length > 0} disabled={!free.length} onChange={tickAll} />
            </th>
            <th className="border-b border-line px-2 py-3 text-left text-xs font-bold text-muted">#</th>
            {headers.map((h) => <th key={h} className="border-b border-line px-3 py-3 text-left text-xs font-bold whitespace-nowrap uppercase">{h}</th>)}
            {/* Its own column (owner 2026-11-20: it was stuck to the last Excel column). */}
            {anyHeld && <th className="border-b border-line px-3 py-3" />}
          </tr></thead>
          <tbody>{item.rows.map((r, k) => {
            const n = k + 1;
            const held = out.get(n);
            const on = picked.includes(n);
            const mine = heldParts[n] ?? [];
            // None until chosen (owner 2026-11-21); All ticks every part, again clears them.
            const has = (p: string) => mine.includes(p);
            const pick = (p: string | null) => {
              if (p === null) return onHeld({ ...heldParts, [n]: mine.length === item.parts.length ? [] : [...item.parts] });
              onHeld({ ...heldParts, [n]: item.parts.filter((x) => (x === p ? !has(p) : has(x))) });
            };
            const chip = (label: string, active: boolean, p: string | null) => (
              <button key={label} type="button" aria-pressed={active} onClick={() => pick(p)}
                className={`cursor-pointer border px-2.5 py-1 text-xs font-semibold ${active ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`}>{label}</button>
            );
            return (
              <Fragment key={n}>
              <tr className={`${on ? "bg-accent-soft" : ""} ${held ? "opacity-50" : "cursor-pointer hover:bg-sunken/50"}`}
                onClick={(e) => { if (!held && !(e.target as HTMLElement).closest("input")) toggle(n); }}>
                <td className="border-b border-line px-2 py-1.5">
                  <input type="checkbox" aria-label={`Piece ${n}`} className="size-4 accent-[var(--brand)]" disabled={!!held} checked={on} onChange={() => toggle(n)} />
                </td>
                <td className="border-b border-line px-2 py-3 font-mono text-muted">{n}</td>
                {headers.map((h) => (
                  <td key={h} className="border-b border-line px-3 py-3 whitespace-nowrap">{r[h] ?? ""}</td>
                ))}
                {anyHeld && <td className="border-b border-line px-3 py-3 font-semibold whitespace-nowrap text-bad">{held ? `in ${held}` : ""}</td>}
              </tr>
              {/* Which parts wait, right under the piece (owner 2026-11-20); the others go on to production. */}
              {on && item.parts.length > 0 && (
                <tr className="bg-accent-soft">
                  {/* From the very left (owner 2026-11-21: no gap before "On hold"), as on the shortfall form. */}
                  <td colSpan={headers.length + 2 + (anyHeld ? 1 : 0)} className="border-b border-line px-2 pb-2.5">
                    <span className="flex flex-wrap items-center gap-2" role="group" aria-label={`Parts on hold of piece ${n}`}>
                      <span className="text-xs font-semibold text-muted">On hold:</span>
                      {item.parts.length > 1 && chip("All", mine.length === item.parts.length, null)}
                      {item.parts.map((p) => chip(p, has(p), p))}
                    </span>
                  </td>
                </tr>
              )}
              </Fragment>
            );
          })}</tbody>
        </table>
      </div>
    </div>
  );
}
