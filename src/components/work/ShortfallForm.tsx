"use client";

import { Fragment, useEffect, useState, useTransition } from "react";
import { shortfallFormData, type ShortfallFormData } from "@/app/(staff)/app/shortfall-actions";
import { reportOrQueue } from "@/lib/offline/actions";
import { formKey, loadDetail } from "@/lib/offline/details";

/** Spec 019: no internet and no saved copy of the form. */
const OFFLINE = "offline" as const;
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import type { Stage } from "@/lib/domain/roles";
import {
  deptsUpTo, groupsOf, heldName, holderName, NOLABEL, redoAt, sheetColumns, splitPieceLabel, startHolder, type Dept, type SendTo,
} from "@/lib/domain/shortfall";
import { PartsBar, SelectedPreview, TickAll } from "./PartsBar";

/** Prototype `.fbar` chips; pressing the chosen one again clears it when `toggle`. */
function Chips<T extends string>({ value, options, onChange, toggle, large, stack }: {
  value: T | ""; options: { key: T; label: React.ReactNode }[]; onChange: (v: T | "") => void; toggle?: boolean;
  /** Bigger buttons (owner 2026-11-18: Mistake department and Person). */
  large?: boolean;
  /** Two a line, filling the width (owner 2026-11-18: the reasons); one a line on a phone. */
  stack?: boolean;
}) {
  return (
    <div className={`${stack ? "grid w-full grid-cols-1 sm:grid-cols-2" : "flex flex-wrap"} ${large ? "gap-2" : "gap-1.5"}`}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button key={o.key} type="button" aria-pressed={on} onClick={() => onChange(on && toggle ? "" : o.key)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border font-medium ${large ? "px-5 py-2.5 text-[15px]" : "px-3.5 py-1.5 text-[13px]"} ${
              stack ? "w-full text-left" : ""} ${
              // The theme's orange when chosen (owner 2026-11-18), as the part chips.
              on ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-ink hover:border-muted"}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** The reason picked: a ready one (`id`), "other" with the user's words, or none yet. */
type Reason = { id: string; text: string };
const NO_REASON: Reason = { id: "", text: "" };
const reasonOk = (r: Reason) => (r.id === "other" ? !!r.text.trim() : !!r.id);
const reasonArgs = (r: Reason) => (r.id === "other" ? { reasonId: null, reason: r.text.trim() } : { reasonId: r.id, reason: "" });

/**
 * Reason (owner 2026-11-18, in place of the note): the mistake department's ready reasons from Administration →
 * Shortfall reasons, and Other to write one.
 */
function ReasonPick({ list, value, onChange }: { list: { id: string; text: string }[]; value: Reason; onChange: (r: Reason) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Chips large stack value={value.id} options={[...list.map((x) => ({ key: x.id, label: x.text })), { key: "other", label: "Other" }]}
        onChange={(k) => onChange(k === "other" ? { id: "other", text: value.id === "other" ? value.text : "" } : { id: k, text: "" })} />
      {value.id === "other" && (
        <Input autoFocus value={value.text} maxLength={300} placeholder="Write the reason" aria-label="Reason" onChange={(e) => onChange({ id: "other", text: e.target.value })} />
      )}
    </div>
  );
}

/** The order and the code the new shortfall gets (owner 2026-11-21); the server gives the next free one on save. */
function CodeBoxes({ order, next }: { order: string; next: string }) {
  return (
    // One box a line (owner 2026-11-21), as on the confirmation form.
    <div className="flex max-w-[520px] flex-col gap-3">
      {/* Headings bold as "1 · Mistake department" below (owner 2026-11-23). */}
      <section className="flex flex-col gap-2">
        <b className="text-sm">Order</b>
        <Input readOnly disabled value={order} aria-label="Order" className="cursor-default !text-muted" />
      </section>
      <section className="flex flex-col gap-2">
        <b className="text-sm">New shortfall</b>
        <Input readOnly disabled value={next} aria-label="New shortfall" className="cursor-default !text-muted" />
      </section>
    </div>
  );
}

/** The parts named in a picked piece ("Front, Back"). */
const partsOf = (v: string | undefined) => (v ?? "").split(",").map((x) => x.trim()).filter(Boolean);

/**
 * Report shortfall form (prototype `sfForm`). On an order: piece by piece (PieceForm). With `parentCode` it reports on a
 * shortfall: the same look as the order's (owner 2026-11-18), its pieces as the table's lines.
 */
export function ShortfallForm({ code, current, parentCode, onClose, inPanel = false }: { code: string; current: Stage; parentCode?: string; onClose: () => void;
  /** In a titled side panel: its head bar has the title, so no heading here (owner 2026-11-12). */
  inPanel?: boolean }) {
  const [data, setData] = useState<ShortfallFormData | null | undefined | typeof OFFLINE>(undefined);

  useEffect(() => {
    let live = true;
    // Spec 019: the saved copy when there is no internet (saved in the background for the stage's orders).
    loadDetail(formKey(code, parentCode), () => shortfallFormData(code, parentCode))
      .then(({ data: d }) => { if (live) setData(d); }).catch(() => { if (live) setData(OFFLINE); });
    return () => { live = false; };
  }, [code, parentCode]);

  if (data === undefined) return <Note>Loading…</Note>;
  if (data === OFFLINE) return <Note>No internet connection. This order&apos;s shortfall form is not saved on this device yet; it opens when the internet is back.</Note>;
  if (data === null) return <ErrorBox>This order is not at your stage any more.</ErrorBox>;
  // On the order (not a shortfall): piece by piece (owner 2026-11-06).
  if (!data.parent) return <PieceForm data={data} code={code} onClose={onClose} inPanel={inPanel} />;
  return <ChildForm data={data} parent={data.parent} code={code} current={current} onClose={onClose} inPanel={inPanel} />;
}

/**
 * A shortfall on a shortfall (owner 2026-11-18: the order's form): whose mistake, the parent's pieces to tick (a
 * quantity when one line is more than one piece), the reason. The article · size · part stay the parent's.
 */
function ChildForm({ data, parent, code, current, onClose, inPanel }: { data: ShortfallFormData; parent: NonNullable<ShortfallFormData["parent"]>;
  code: string; current: Stage; onClose: () => void; inPanel: boolean }) {
  const toast = useToast();
  const [dept, setDept] = useState<Dept | "">("");
  const [person, setPerson] = useState("");
  // Ticked pieces (their labels) and how many of each.
  const [sel, setSel] = useState<Record<string, number>>({});
  // The bad parts of each ticked piece (owner 2026-11-18: All / its parts, as on the order); "" until chosen.
  const [bad, setBad] = useState<Record<string, string>>({});
  const [plainQty, setPlainQty] = useState("");
  const [reason, setReason] = useState<Reason>(NO_REASON);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const groups = groupsOf(parent.pieces);
  const plainOnly = groups.length === 1 && groups[0][0] === NOLABEL;
  const picked = plainOnly ? Math.max(0, Math.floor(Number(plainQty) || 0)) : Object.values(sel).reduce((a, v) => a + (v || 1), 0);
  const tooMany = plainOnly && picked > groups[0][1];
  // A piece without parts in its label (an old one) goes whole.
  const missingPart = !plainOnly && Object.keys(sel).some((lab) => !!splitPieceLabel(lab).parts && !bad[lab]);
  const piecesOk = !!dept && !!person && picked > 0 && !tooMany && !missingPart;
  const ready = piecesOk && reasonOk(reason);
  const sendTo: SendTo | null = dept ? redoAt(dept) : null;
  const toggle = (lab: string, on: boolean) => {
    setSel((x) => { const c = { ...x }; if (on) delete c[lab]; else c[lab] = 1; return c; });
    setBad((x) => { const c = { ...x }; if (on) delete c[lab]; else c[lab] = ""; return c; });
  };

  function create() {
    start(async () => {
      setError("");
      // Spec 019: with no internet it waits in the pending list and gets its code when it is sent.
      const res = await reportOrQueue({
        // The server takes the size and part from the parent ("Front, Back" is not one part).
        code, parentCode: parent.code, itemId: "", size: "", part: "", dept, mistakeEmployeeId: person || null, sendTo: sendTo ?? "",
        pieces: plainOnly ? {} : sel, plainQty: plainOnly ? picked : 0, ...reasonArgs(reason),
        pieceParts: plainOnly ? undefined : Object.fromEntries(Object.keys(sel).filter((lab) => bad[lab]).map((lab) => [lab, bad[lab]])),
      }, current);
      if (!res.ok) return setError(res.error);
      toast(res.queued ? `New shortfall · ${picked} pcs · code after sync · will send when online` : `${res.code} created · ${picked} pcs sent to ${holderName(startHolder(sendTo!))}`);
      onClose();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col">
        {!inPanel && <h3 className="m-0 text-[17px]">Report shortfall</h3>}
        <span className="text-xs text-muted">from {parent.code} · {data.customer}</span>
      </div>
      <CodeBoxes order={code} next={data.nextCode} />
      {error && <ErrorBox>{error}</ErrorBox>}

      <section className="flex flex-col gap-2">
        <b className="text-sm">1 · Mistake department</b>
        <Chips large value={dept} options={deptsUpTo(current).map((x) => ({ key: x, label: x }))} onChange={(v) => { setDept(v); setPerson(""); setReason(NO_REASON); }} />
        {dept && (
          <>
            <span className="text-xs text-muted">Person</span>
            {data.staff[dept].length
              ? <Chips large value={person} options={data.staff[dept].map((u) => ({ key: u.id, label: u.name }))} onChange={setPerson} />
              : <span className="text-xs text-bad">{`No ${dept === "Designing" ? "Designing (Filing team)" : dept} employees yet (Administration → Departments).`}</span>}
          </>
        )}
      </section>

      {dept && (
        <section className="flex flex-col gap-2">
          <b className="text-sm">2 · Which pieces? <span className="font-normal text-muted">· {groups.reduce((a, g) => a + g[1], 0)} pieces in {parent.code} · {parent.article} {parent.size} {parent.part}</span></b>
          {plainOnly ? (
            <div className="max-w-[180px]">
              <Field label={`How many? (of ${groups[0][1]})`}><Input type="number" min={1} max={groups[0][1]} value={plainQty} aria-invalid={tooMany} onChange={(e) => setPlainQty(e.target.value)} /></Field>
            </div>
          ) : (
            // The parent's pieces as the order's sheet lines (owner 2026-11-18: one look).
            <div className="max-h-[55vh] overflow-auto border border-line">
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 bg-surface"><tr>
                  <th className="w-8 border-b border-line px-2 py-2" />
                  {["#", "Size", "Piece", "Parts", "Qty"].map((h) => <th key={h} className="border-b border-line px-3 py-3 text-left text-xs font-bold whitespace-nowrap uppercase first:px-2 first:text-muted">{h}</th>)}
                </tr></thead>
                <tbody>{groups.map(([lab, n]) => {
                  const on = sel[lab] !== undefined;
                  const { row, size, piece, parts } = splitPieceLabel(lab);
                  const partList = partsOf(parts);
                  // As the order's form: a ticked line has no line under it, its parts row follows in the same colour.
                  const cell = on ? "" : "border-b border-line";
                  return (
                    <Fragment key={lab}>
                    <tr className={`${on ? "bg-accent-soft" : "cursor-pointer hover:bg-sunken/50"}`}
                      onClick={(e) => { if (!(e.target as HTMLElement).closest("button,input")) toggle(lab, on); }}>
                      <td className={`px-2 py-1.5 ${cell}`}>
                        <input type="checkbox" aria-label={`Piece ${lab}`} className="size-4 accent-[var(--brand)]" checked={on} onChange={() => toggle(lab, on)} />
                      </td>
                      <td className={`px-2 py-4 font-mono text-muted ${cell}`}>{row}</td>
                      <td className={`px-3 py-4 whitespace-nowrap ${cell}`}>{size}</td>
                      <td className={`px-3 py-4 whitespace-pre ${cell}`}>{piece}</td>
                      <td className={`px-3 py-4 whitespace-nowrap ${cell}`}>{parts}</td>
                      <td className={`px-3 py-2 tabular-nums ${cell}`}>
                        {on && n > 1 ? (
                          <input type="number" min={1} max={n} aria-label="Quantity" value={sel[lab]}
                            onChange={(e) => setSel((x) => ({ ...x, [lab]: Math.min(n, Math.max(1, Math.floor(Number(e.target.value) || 1))) }))}
                            className="w-16 border border-line bg-surface px-1.5 py-1 text-center" />
                        ) : n}
                      </td>
                    </tr>
                    {/* The bad parts of the ticked piece, right under it (owner 2026-11-18: as on the order): All, or
                        some; the parts not chosen stay in the parent shortfall. */}
                    {on && partList.length > 0 && (
                      <tr className="bg-accent-soft">
                        <td colSpan={6} className="border-b-2 border-brand/40 px-2 pt-1 pb-4">
                          <span className="sticky left-0 flex max-w-[600px] flex-wrap items-center gap-2" role="group" aria-label={`Bad parts of ${lab}`}>
                            {partList.length > 1 && (() => {
                              const all = partList.every((p) => partsOf(bad[lab]).includes(p));
                              return (
                                <button type="button" aria-pressed={all} onClick={() => setBad((x) => ({ ...x, [lab]: all ? "" : partList.join(", ") }))}
                                  className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold ${all ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`}>All</button>
                              );
                            })()}
                            {partList.map((p) => {
                              const pOn = partsOf(bad[lab]).includes(p);
                              return (
                                <button key={p} type="button" aria-pressed={pOn}
                                  onClick={() => setBad((x) => {
                                    const cur = partsOf(x[lab]);
                                    const next = pOn ? cur.filter((y) => y !== p) : [...cur, p];
                                    return { ...x, [lab]: partList.filter((y) => next.includes(y)).join(", ") };
                                  })}
                                  className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold ${pOn ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`}>
                                  <span aria-hidden className={`mr-1 ${pOn ? "" : "invisible"}`}>✓</span>{p}</button>
                              );
                            })}
                          </span>
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })}</tbody>
              </table>
            </div>
          )}
          {tooMany && <span className="text-xs text-bad">Only {groups[0][1]} pieces are in {parent.code}.</span>}
        </section>
      )}

      {piecesOk && dept && (
        <section className="flex flex-col gap-2">
          <b className="text-sm">3 · Reason</b>
          <ReasonPick list={data.reasons[dept]} value={reason} onChange={setReason} />
        </section>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="primary" disabled={!ready || pending} onClick={create}>Create shortfall</Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
}

/**
 * Report on an order, piece by piece (owner 2026-11-06): whose mistake (Designing or a stage up to this one), the
 * size, then every piece of that size as a line to tick, with the bad part of each. It is redone at the mistake
 * department; the rest of the order goes on.
 */
function PieceForm({ data, code, onClose, inPanel = false }: { data: ShortfallFormData; code: string; onClose: () => void; inPanel?: boolean }) {
  const toast = useToast();
  const [itemId, setItemId] = useState(data.items[0]?.id ?? "");
  const [dept, setDept] = useState<Dept | "">("");
  const [person, setPerson] = useState("");
  // Ticked rows (1-based row numbers of the article's pieces) and the bad part of each.
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [reason, setReason] = useState<Reason>(NO_REASON);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const current = data.current;
  const item = data.items.find((i) => i.id === itemId);
  const rows = (item?.rows ?? []).map((r, i) => ({ r, rowNo: i + 1 }));
  const outRows = new Map(data.open.filter((o) => o.itemId === itemId && o.rowNo).map((o) => [o.rowNo!, o.code]));
  // Pieces already held get their own column (owner 2026-11-20).
  const anyHeld = outRows.size > 0;
  // The sheet's columns as the customer wrote them (Size first).
  const headers = sheetColumns(item?.rows ?? [], item?.headers);
  const ticked = Object.entries(picked).map(([k, v]) => ({ rowNo: Number(k), part: v }));
  const missingPart = ticked.some((t) => !t.part);
  // At Packing (Admin, owner 2026-11-18) only as many as are not shipped yet.
  const tooMany = data.readyLeft !== null && ticked.length > data.readyLeft;
  const piecesOk = !!dept && !!person && ticked.length > 0 && !missingPart && !tooMany;
  const ready = piecesOk && reasonOk(reason);
  const sendTo = dept ? redoAt(dept) : null;
  // The article's own parts, as saved for its product (owner 2026-11-06).
  const partList = item?.parts ?? [];
  const toggle = (rowNo: number, on: boolean) => setPicked((x) => {
    const c = { ...x };
    if (on) delete c[rowNo];
    else c[rowNo] = "";
    return c;
  });
  // Every piece not already held (owner 2026-11-21: the head checkbox), its parts still to choose.
  const free = rows.map((x) => x.rowNo).filter((n) => !outRows.has(n));
  const tickAll = (on: boolean) => setPicked((x) => (on ? Object.fromEntries(free.map((n) => [n, x[n] ?? ""])) : {}));

  function create() {
    start(async () => {
      setError("");
      const res = await reportOrQueue({
        code, parentCode: null, itemId, size: "", part: "", dept, mistakeEmployeeId: person || null, sendTo: sendTo ?? "",
        pieces: {}, plainQty: 0, ...reasonArgs(reason), rows: ticked.map((t) => ({ rowNo: t.rowNo, part: t.part })),
      }, current);
      if (!res.ok) return setError(res.error);
      toast(res.queued ? `New shortfall · ${ticked.length} pcs · code after sync · will send when online` : `${res.code} created · ${ticked.length} pcs sent to ${holderName(startHolder(sendTo!))}`);
      onClose();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col">
        {!inPanel && <h3 className="m-0 text-[17px]">Report shortfall</h3>}
        <span className="text-xs text-muted">{data.customer}</span>
      </div>
      <CodeBoxes order={code} next={data.nextCode} />
      {data.readyLeft !== null && (
        <div className="rounded-lg bg-bad-soft px-3 py-2.5 text-sm text-bad">
          At Packing: <b>{data.readyLeft}</b> piece{data.readyLeft === 1 ? "" : "s"} not shipped yet. Select {data.readyLeft} or less.
        </div>
      )}
      {error && <ErrorBox>{error}</ErrorBox>}

      <section className="flex flex-col gap-2">
        <b className="text-sm">1 · Mistake department</b>
        <Chips large value={dept} options={deptsUpTo(current).map((x) => ({ key: x, label: x }))} onChange={(v) => { setDept(v); setPerson(""); setReason(NO_REASON); }} />
        {dept && (
          <>
            <span className="text-xs text-muted">Person</span>
            {data.staff[dept].length
              ? <Chips large value={person} options={data.staff[dept].map((u) => ({ key: u.id, label: u.name }))} onChange={setPerson} />
              : <span className="text-xs text-bad">{`No ${dept === "Designing" ? "Designing (Filing team)" : dept} employees yet (Administration → Departments).`}</span>}
          </>
        )}
      </section>

      {dept && (
        <section className="flex flex-col gap-2">
          <b className="text-sm">2 · Which pieces? <span className="font-normal text-muted">· {rows.length} pieces · tick the bad ones and choose their parts</span></b>
          {data.items.length > 1 && (
            <Chips value={itemId} options={data.items.map((i) => ({ key: i.id, label: i.name }))}
              onChange={(v) => { if (v) { setItemId(v); setPicked({}); } }} />
          )}
          {/* The same parts on all ticked pieces, behind a small link (owner 2026-11-21). */}
          <PartsBar parts={partList} chosen={ticked.map((t) => partsOf(t.part))}
            onSet={(change) => setPicked((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, change(partsOf(v)).join(", ")])))} />
          {/* The whole sheet, one line per piece (owner 2026-11-06). */}
          <div className="max-h-[55vh] overflow-auto border border-line">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 bg-surface"><tr>
                <th className="w-8 border-b border-line px-2 py-2 text-left">
                  <TickAll all={free.length > 0 && ticked.length === free.length} some={ticked.length > 0} disabled={!free.length} onChange={tickAll} />
                </th>
                <th className="border-b border-line px-2 py-3 text-left text-xs font-bold text-muted">#</th>
                {headers.map((h) => <th key={h} className="border-b border-line px-3 py-3 text-left text-xs font-bold whitespace-nowrap uppercase">{h}</th>)}
                {/* Its own column (owner 2026-11-20: it was stuck to the last Excel column). */}
                {anyHeld && <th className="border-b border-line px-3 py-3" />}
              </tr></thead>
              <tbody>{rows.map(({ r, rowNo }) => {
                const out = outRows.get(rowNo);
                const on = picked[rowNo] !== undefined;
                return (
                  <Fragment key={rowNo}>
                  <tr className={`${on ? "bg-accent-soft" : ""} ${out ? "opacity-50" : "cursor-pointer hover:bg-sunken/50"}`}
                    onClick={(e) => { if (!out && !(e.target as HTMLElement).closest("button,input")) toggle(rowNo, on); }}>
                    <td className={`px-2 py-1.5 ${on ? "" : "border-b border-line"}`}>
                      <input type="checkbox" aria-label={`Piece ${rowNo}`} className="size-4 accent-[var(--brand)]" disabled={!!out} checked={on} onChange={() => toggle(rowNo, on)} />
                    </td>
                    <td className={`px-2 py-4 font-mono text-muted ${on ? "" : "border-b border-line"}`}>{rowNo}</td>
                    {headers.map((h) => (
                      <td key={h} className={`px-3 py-4 whitespace-nowrap ${on ? "" : "border-b border-line"}`}>{r[h] ?? ""}</td>
                    ))}
                    {anyHeld && <td className={`px-3 py-4 font-semibold whitespace-nowrap text-bad ${on ? "" : "border-b border-line"}`}>{out ? `in ${heldName(out)}` : ""}</td>}
                  </tr>
                  {/* The ticked piece: which part is bad, right under it (owner 2026-11-06). */}
                  {on && (
                    <tr className="bg-accent-soft">
                      {/* From the very left (owner 2026-11-12: no gap before "Bad parts"). */}
                      <td colSpan={headers.length + 2 + (anyHeld ? 1 : 0)} className="border-b-2 border-brand/40 px-2 pt-1 pb-4">
                        {/* Several parts can be bad at once, or All (owner 2026-11-12). Stays in view and wraps when the
                            sheet is wider than the panel; one block with its piece (no line between). */}
                        <span className="sticky left-0 flex max-w-[600px] flex-wrap items-center gap-2" role="group" aria-label={`Bad parts of piece ${rowNo}`}>
                          {/* No label (owner 2026-11-12): the chips under the ticked piece say it. */}
                          {partList.length === 0 && <span className="text-xs text-muted">No parts saved for this product.</span>}
                          {partList.length > 1 && (() => {
                            const all = partList.every((p) => partsOf(picked[rowNo]).includes(p));
                            return (
                              <button type="button" aria-pressed={all} onClick={() => setPicked((x) => ({ ...x, [rowNo]: all ? "" : partList.join(", ") }))}
                                className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold ${all ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`}>All</button>
                            );
                          })()}
                          {partList.map((p) => {
                            const on = partsOf(picked[rowNo]).includes(p);
                            return (
                              <button key={p} type="button" aria-pressed={on}
                                onClick={() => setPicked((x) => {
                                  const cur = partsOf(x[rowNo]);
                                  const next = on ? cur.filter((y) => y !== p) : [...cur, p];
                                  return { ...x, [rowNo]: partList.filter((y) => next.includes(y)).join(", ") };
                                })}
                                className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold ${on ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-muted"}`}>
                                {/* The ✓ keeps its room when off (owner 2026-11-12): the box does not change width. */}
                                <span aria-hidden className={`mr-1 ${on ? "" : "invisible"}`}>✓</span>{p}</button>
                            );
                          })}
                        </span>
                      </td>
                    </tr>
                  )}
                  </Fragment>
                );
              })}</tbody>
            </table>
          </div>
          {/* The ticked pieces as they will go (owner 2026-11-21: a preview before creating). */}
          <SelectedPreview headers={headers} rows={item?.rows ?? []} parts={partList} picks={ticked.map((t) => ({ rowNo: t.rowNo, parts: partsOf(t.part) }))} />
          {tooMany && <span className="text-xs text-bad">Only {data.readyLeft} pieces are not shipped yet. Untick {ticked.length - data.readyLeft!}.</span>}
        </section>
      )}

      {piecesOk && dept && (
        <section className="flex flex-col gap-2">
          <b className="text-sm">3 · Reason</b>
          <ReasonPick list={data.reasons[dept]} value={reason} onChange={setReason} />
        </section>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="primary" disabled={!ready || pending} onClick={create}>Create shortfall</Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
}
