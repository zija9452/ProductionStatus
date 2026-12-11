"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { confirmDelete, deletedAlert } from "@/components/ui/alerts";
import { useListReload } from "./AdminList";
import { ErrorBox, Field, Input } from "@/components/ui/Field";
import { matchesWords } from "@/lib/domain/search";

/** Active checkbox in the prototype field style. */
export const ActiveBox = ({ checked, onChange, label = "Active (customers can choose it)" }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) => (
  <label className="flex items-center gap-2 text-sm">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--brand)]" />
    {label}
  </label>
);

/**
 * Delete, set apart under an edit form (line above, own row, quiet red button; owner 2026-10-29). Asks in a SweetAlert
 * pop-up that runs `action` with a loader and shows a refusal there; then `onDeleted` (close the panel), "Deleted!"
 * and the list loader until the list reloads.
 */
export function DeleteButton({ what, pending, action, onDeleted }: {
  what: string; pending: boolean; action: () => Promise<{ ok: boolean; error?: string }>; onDeleted: () => void;
}) {
  const list = useListReload();
  return (
  <div className="mt-1 flex items-center justify-end gap-3 border-t border-line pt-3">
    <button type="button" disabled={pending}
      onClick={async () => {
        const before = list.rows;
        if (!(await confirmDelete(what, action))) return;
        list.reloading(before);
        onDeleted();
        void deletedAlert(what);
      }}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-bad hover:bg-bad-soft disabled:cursor-not-allowed disabled:opacity-50">
      <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
      </svg>
      Delete
    </button>
  </div>
  );
}

/**
 * A form's buttons (owner 2026-12-09): Save and Cancel side by side; Cancel closes the panel without saving. Delete is
 * never here: it sits apart, bottom right ({@link DeleteButton}). Outside a list panel there is nothing to close, so no Cancel.
 */
export function FormButtons({ label = "Save", pending, disabled, children }: { label?: string; pending: boolean; disabled?: boolean; children?: ReactNode }) {
  const { close } = useListReload();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="submit" variant="primary" busy={pending} disabled={disabled}>{pending ? "Saving…" : label}</Button>
      {close && <Button onClick={close} disabled={pending}>Cancel</Button>}
      {children}
    </div>
  );
}

/** Order of a new row: one after the highest so far (owner 2026-10-29: no typing it every time). */
export const nextOrder = (rows: { sortOrder: number }[]) => rows.reduce((m, r) => Math.max(m, r.sortOrder), 0) + 1;

/** Name + order + active form used by categories and fabrics; `extra` adds more fields. */
export function NameOrderForm({
  initial, error, pending, onSave, first, afterName, extra, submitLabel, edit = false, extraChanged = false, activeLabel, noOrder = false,
}: {
  /** No Order box (owner 2026-11-14, Departments and Employees): the number comes by itself. */
  noOrder?: boolean;
  initial: { name: string; sortOrder: number; active: boolean };
  error: string;
  pending: boolean;
  onSave: (v: { name: string; sortOrder: number; active: boolean }) => void;
  /** Fields above the name (e.g. an article's Category, chosen first). */
  first?: ReactNode;
  /** Fields between the name and the Order (a fabric's GSM, owner 2026-11-24). */
  afterName?: ReactNode;
  extra?: ReactNode;
  submitLabel: string;
  /** Editing a saved row: Save stays off until something changed (owner 2026-10-29); `extraChanged`: fields in `extra`. */
  edit?: boolean;
  extraChanged?: boolean;
  /** The Active box's words (staff lists: "Active (shown in the lists)"). */
  activeLabel?: string;
}) {
  const [v, setV] = useState(initial);
  const changed = v.name.trim() !== initial.name || v.sortOrder !== initial.sortOrder || v.active !== initial.active || extraChanged;
  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      {error && <ErrorBox>{error}</ErrorBox>}
      {first}
      <Field label="Name"><Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} required /></Field>
      {afterName}
      {!noOrder && <Field label="Order"><Input type="number" min={0} value={v.sortOrder} onChange={(e) => setV({ ...v, sortOrder: Number(e.target.value) })} /></Field>}
      {extra}
      <ActiveBox checked={v.active} onChange={(active) => setV({ ...v, active })} label={activeLabel} />
      <FormButtons label={submitLabel} pending={pending} disabled={edit && !changed} />
    </form>
  );
}

/**
 * AppSheet-style picker (owner 2026-10-29; square list box, no rounding): the field itself is the search box (placeholder until chosen, ▼ on the
 * right); typing opens and narrows the list below, whose top row is a square "+ Create …" (`Create "typed text"` once
 * typed). "+ Create …" opens the full create form in a pop-up (typed text as the name, owner 2026-11-03) and
 * chooses what it saves. ↑ ↓ Enter work; Esc or clicking away closes and shows the choice again.
 */
export function SelectOrCreate({ label, value, options, placeholder, createLabel = "", disabled, onChange, createForm, inputClassName = "", note, createWide = false }: {
  label: string; value: string; options: { id: string; name: string }[]; placeholder: string; createLabel?: string;
  disabled?: boolean; onChange: (id: string) => void;
  /** The create form shown in the pop-up: `done(id, name)` chooses the new entry. None: search and pick only. */
  createForm?: (typed: string, done: (id: string, name: string) => void) => ReactNode;
  /** More classes for the field (e.g. a taller one). */
  inputClassName?: string;
  /** A line under the field. */
  note?: ReactNode;
  /** The create sidebar from the screen's right edge, wider (a long form; owner 2026-11-17: Create order). */
  createWide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(-1);
  // A just-created entry, shown by name until the refreshed list has it.
  const [made, setMade] = useState<{ id: string; name: string } | null>(null);
  // Typed text the create pop-up opened with (null: closed).
  const [dialog, setDialog] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  });

  const chosen = options.find((o) => o.id === value) ?? (made?.id === value ? made : null);
  const shown = options.filter((o) => matchesWords(q, o.name));
  function close() { setOpen(false); setQ(""); setAt(-1); }
  const pick = (id: string) => { onChange(id); close(); };
  function create() { if (createForm) setDialog(q.trim()); close(); }

  return (
    <Field label={label}>
      <div ref={box} className="relative">
        <input
          role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" disabled={disabled} required={!chosen}
          value={open ? q : chosen?.name ?? ""}
          placeholder={open && chosen ? chosen.name : placeholder}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(-1); }}
          onKeyDown={(e) => {
            if (e.key === "Escape") { e.preventDefault(); close(); }
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt(Math.min(at + 1, shown.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setAt(Math.max(at - 1, -1)); }
            if (e.key === "Enter" && open) { e.preventDefault(); if (at >= 0 && shown[at]) pick(shown[at].id); else if (shown.length === 1 && q.trim()) pick(shown[0].id); else create(); }
          }}
          className={`w-full rounded-[2px] border bg-surface py-2 pr-8 pl-3 text-sm font-normal text-ink placeholder:text-muted/60 disabled:cursor-not-allowed disabled:opacity-50 ${
            // One border only: yellow while open, no extra ring or focus outline (owner 2026-10-29).
            open ? "border-brand" : "border-line"} outline-none focus-visible:outline-none ${inputClassName}`} />
        <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-muted">▼</span>
        {open && (
          <div id={listId} role="listbox" aria-label={label}
            className="absolute top-[calc(100%+2px)] right-0 left-0 z-40 flex max-h-80 flex-col overflow-auto rounded-none bg-surface py-1 shadow-[0_5px_5px_-3px_rgba(0,0,0,0.2),0_8px_10px_1px_rgba(0,0,0,0.14),0_3px_14px_2px_rgba(0,0,0,0.12)]">
            {createForm && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={create}
              className="mx-3 flex cursor-pointer items-center gap-3 border-b border-ink/70 px-1 py-3 text-left text-[15px] font-medium text-brand hover:bg-accent-soft disabled:opacity-60">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg>
              {q.trim() ? `Create "${q.trim()}"` : createLabel}
            </button>}
            {shown.map((o, i) => (
              <button key={o.id} type="button" role="option" aria-selected={o.id === value}
                onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o.id)} onMouseEnter={() => setAt(i)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 px-6 py-3 text-left text-sm ${
                  i === at ? "bg-sunken" : ""} font-normal`}>
                <span className="min-w-0 truncate">{o.name}</span>
                {o.id === value && <span aria-hidden className="text-ok">✓</span>}
              </button>
            ))}
            {!shown.length && <span className="px-3 py-2 text-sm text-muted">{createForm ? (q.trim() ? "No match. Use Create above." : "Nothing yet. Use Create above.") : (q.trim() ? "No match." : "Nothing to choose.")}</span>}
          </div>
        )}
      </div>
      {note}
      {dialog !== null && createForm && (
        <CreateDialog title={createLabel} wide={createWide} onClose={() => setDialog(null)}>
          {createForm(dialog, (id, name) => { setMade({ id, name }); setDialog(null); onChange(id); })}
        </CreateDialog>
      )}
    </Field>
  );
}

/**
 * Side panel holding a create form (owner 2026-11-03), beside the first side panel. Its events stop here so the form behind it
 * (React events bubble through the portal) is not sent and the panel does not close.
 */
export function CreateDialog({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  // A second side panel (owner 2026-11-03: no pop-up), same size as the first, opening just to its left on wide
  // screens; on narrow screens it covers the first. The rest of the page dims; clicking it closes this one.
  return createPortal(
    <div onClick={(e) => e.stopPropagation()} onSubmit={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <div aria-hidden className="fixed inset-x-0 top-12 bottom-0 z-[89] bg-black/25" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title}
        className={`panel-in fixed top-12 right-0 bottom-0 z-[90] flex w-full flex-col border-l border-line bg-surface shadow-[-6px_0_18px_rgba(0,0,0,0.12)] ${wide
          ? "max-w-[min(100vw,max(560px,50vw))]"
          : "max-w-[440px] min-[1001px]:right-[var(--panel-w,max(360px,40vw))] min-[1001px]:w-[max(360px,40vw)] min-[1001px]:max-w-none"}`}>
        <div className="flex shrink-0 items-center gap-2 border-b border-line py-3 pr-2.5 pl-4">
          <b className="min-w-0 flex-1 truncate text-base">{title}</b>
          <button type="button" aria-label="Close" title="Close" onClick={onClose} className="grid size-8 cursor-pointer place-items-center rounded-md text-muted hover:bg-sunken hover:text-ink">✕</button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto px-5 pt-6 pb-10">{children}</div>
      </aside>
    </div>,
    document.body,
  );
}

/** Name + Order + Active create form for the pop-up; `save` returns the new id. */
export function NewNamedForm({ typed, next, what, first, save, done }: {
  typed: string; next: number; what: string; first?: ReactNode;
  save: (v: { name: string; sortOrder: number; active: boolean }) => Promise<{ ok: true; data?: string } | { ok: false; error: string }>;
  done: (id: string, name: string) => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <NameOrderForm initial={{ name: typed, sortOrder: next, active: true }} error={error} pending={pending} first={first}
      submitLabel={pending ? "Creating…" : `Create ${what}`}
      onSave={async (v) => {
        setPending(true); setError("");
        const r = await save(v).catch(() => ({ ok: false as const, error: "Could not save. Check the internet and try again." }));
        setPending(false);
        if (!r.ok) return setError(r.error);
        if (r.data) done(r.data, v.name.trim());
      }} />
  );
}

/**
 * A list of names typed one by one, shown in order with ✕ to remove (owner 2026-10-29, a style's patterns; 2026-11-17
 * also a paper size's GSM: the same "add" everywhere). Enter or "+ Add" adds; a name already there is refused.
 */
export function NamesEditor({ label, value, onChange, what, placeholder, hint, max = 60 }: {
  label: string; value: string[]; onChange: (x: string[]) => void;
  /** One of them, for the messages ("pattern", "GSM"). */
  what: string; placeholder: string;
  /** Shown on the right while the list is empty. */
  hint: string; max?: number;
}) {
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  function add() {
    const n = name.trim();
    if (!n) return setErr(`Type a ${what} name.`);
    if (value.some((x) => x.toLowerCase() === n.toLowerCase())) return setErr(`"${n}" is already there.`);
    onChange([...value, n]);
    setName("");
    setErr("");
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <span className="text-xs text-muted">{value.length ? `${value.length} added` : hint}</span>
      </div>
      {value.length > 0 && (
        <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
          {value.map((x, i) => (
            <li key={x} className="flex items-center gap-2.5 rounded-md border border-line bg-surface px-3 py-2 text-[13px]">
              <span className="grid size-5 flex-none place-items-center rounded-full bg-accent-soft font-mono text-[11px] font-bold text-ink">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{x}</span>
              <button type="button" aria-label={`Remove ${x}`} onClick={() => onChange(value.filter((y) => y !== x))}
                className="grid size-6 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-bad">✕</button>
            </li>
          ))}
        </ol>
      )}
      <div className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} maxLength={max}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <Button className="shrink-0 whitespace-nowrap" onClick={add}>+ Add</Button>
      </div>
      {err && <span className="text-xs font-semibold text-bad">{err}</span>}
    </div>
  );
}
