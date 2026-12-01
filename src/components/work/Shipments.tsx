"use client";

import { Fragment, useCallback, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { addCourier, createShipmentPhotoUpload, saveShipment, saveShipmentPhotos, shipmentOrder, shipmentTracking, type ShipmentOrderInfo } from "@/app/(staff)/app/shipment-actions";
import { uploadPicked } from "@/components/ui/FilePicker";
import { CameraPick, FileTile } from "@/components/requests/parts";
import { TrackingBody } from "@/components/requests/TrackingBox";
import type { ShipmentFile } from "@/lib/db/schema/shipment";
import { AdminList, useRun } from "@/components/admin/AdminList";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Field, FieldGroup, Input, Note } from "@/components/ui/Field";
import { DetailList, F, Sec, TD, TH } from "@/components/ui/Detail";
import { NewNamedForm, SelectOrCreate } from "@/components/admin/CatalogForms";
import { MasterOrderForm } from "./MasterOrderForm";
import type { MasterLists } from "@/lib/domain/master-order";
import { useToast } from "@/components/ui/Toast";
import { PanelSlot } from "@/components/ui/panel-slot";
import type { ShipmentRow, ShippableCustomer, ShippablePart } from "@/lib/requests/shipments";

type Line = { requestId: string; qty: number; partial: boolean };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** Taller inputs and bigger buttons on the Shipment forms (owner 2026-11-17, like s1–s3). */
const BIG = "h-12 text-[15px]";
// The search lists set their own size; these win over it.
const BIG_SEARCH = "h-12! text-[15px]!";
const showDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/** Y / N buttons, side by side (the "Is Partial?" choice). */
function YesNo({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div role="radiogroup" aria-label="Is partial?" className="grid grid-cols-2 gap-2">
      {([[false, "N"], [true, "Y"]] as const).map(([v, label]) => (
        <button key={label} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`h-12 rounded-sm border-[1.5px] text-[15px] font-semibold ${value === v ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-ink hover:border-muted"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * One order line of a shipment (owner 2026-11-17): the client's packed order, Is Partial? N sends every ready piece
 * (Qty shown, not editable); Y lets Qty be typed, up to the ready pieces. Opens as its own sidebar over the Shipment
 * form (owner 2026-11-17, s3), which stays dimmed behind it.
 */
function LineForm({ shipmentId, customerId, master, parts, left, onAdd, onCancel, initial, onDelete }: {
  shipmentId: string; customerId: string; master: MasterLists | null;
  parts: ShippablePart[]; left: (p: ShippablePart) => number; onAdd: (l: Line) => void; onCancel: () => void;
  /** A line already in the shipment, opened from its row (owner 2026-11-17): Delete and Done instead of Cancel and Save. */
  initial?: Line; onDelete?: () => void;
}) {
  // Esc closes this sidebar only, not the Shipment form under it (that one listens on window too).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Esc in an open search list closes the list only.
      if ((e.target as HTMLElement | null)?.getAttribute?.("aria-expanded") === "true") return;
      // The Create order sidebar over this one closes first.
      if (document.querySelectorAll('[aria-modal="true"]').length > 1) return;
      e.stopImmediatePropagation(); onCancel();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onCancel]);
  const open = parts.filter((p) => left(p) > 0);
  const [id, setId] = useState(initial?.requestId ?? (open.length === 1 ? open[0].id : ""));
  const [partial, setPartial] = useState(initial?.partial ?? false);
  const [qty, setQty] = useState(initial?.partial ? String(initial.qty) : "");
  const p = open.find((x) => x.id === id);
  const max = p ? left(p) : 0;
  const n = partial ? Number(qty) : max;
  const err = p && partial && qty !== "" && (!Number.isInteger(n) || n < 1 || n > max)
    ? (n > max ? `${p.code} has only ${max} pieces ready. Enter ${max} or less.` : "Qty must be 1 or more.") : "";
  const can = !!p && !err && !(partial && qty === "");
  // On the body (owner 2026-11-17): inside the Shipment panel the top bar covered its Cancel / Save.
  return createPortal(
    <div className="fixed inset-x-0 top-12 bottom-0 z-[80] flex justify-end bg-black/30" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <aside role="dialog" aria-modal="true" aria-label="Shipment items" className="panel-in flex h-full w-[min(100vw,max(480px,44vw))] flex-col bg-surface shadow-[-4px_0_14px_rgba(0,0,0,0.12)]">
        <div className="flex shrink-0 items-center gap-2 border-b border-line py-3 pr-3 pl-4">
          <button type="button" aria-label="Close" title="Close" className="grid size-8 place-items-center rounded-md text-muted hover:bg-sunken" onClick={onCancel}>✕</button>
          {/* An opened line is named by its qty (owner 2026-11-17, like the old app). */}
          <b className="min-w-0 flex-1 truncate text-[17px]">{initial ? (p ? n || initial.qty : initial.qty) : "Shipment items"}</b>
          {initial ? <Button onClick={onDelete}>Delete</Button> : <Button onClick={onCancel}>Cancel</Button>}
          <Button variant="primary" disabled={!can} onClick={() => p && onAdd({ requestId: p.id, qty: n, partial })}>{initial ? "Done" : "Save"}</Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-auto px-7 pt-7 pb-10 text-[15px]">
      <FieldGroup label="Shipment ID">
        <span className="w-fit rounded-full border border-line px-5 py-2 font-mono text-[15px] font-normal text-ink">{shipmentId}</span>
      </FieldGroup>
      {/* Search list (owner 2026-11-17): the client's packed orders; Admin can also "+ Create order" (one made before,
          entered with its steps to Packed). */}
      <SelectOrCreate label="Order ref" value={id} placeholder="Search an order…" inputClassName={BIG_SEARCH} createLabel="Create order" createWide
        options={open.map((x) => ({ id: x.id, name: `${x.code} · ${x.title} · ${left(x)} ready` }))}
        onChange={(v) => { setId(v); setPartial(false); setQty(""); }}
        createForm={master ? (typed, done) => <MasterOrderForm customerId={customerId} lists={master} typed={typed} done={done} /> : undefined} />
      {p && p.shortfall > 0 && <Note>{p.shortfall} {p.shortfall === 1 ? "piece is" : "pieces are"} in a shortfall. They go in a later shipment.</Note>}
      {p && p.shipped > 0 && <Note>{p.shipped} of {p.total} pieces already shipped.</Note>}
      {/* Qty sent on top, Is partial? under it (owner 2026-11-17); shown once an order is chosen. */}
      {p && <Field label="Qty sent">
        <Input type="number" min={1} max={max || undefined} disabled={!p || !partial} value={partial ? qty : p ? String(max) : ""}
          placeholder={partial ? `1 – ${max}` : ""} onChange={(e) => setQty(e.target.value)}
          // Grey while N (owner 2026-11-17), so it shows it can't be typed in.
          className={`${BIG} disabled:cursor-not-allowed disabled:bg-sunken disabled:text-muted`} />
        {err && <span className="mt-1 block text-xs font-normal text-bad">{err}</span>}
      </Field>}
      <FieldGroup label="Is partial?">
        <YesNo value={partial} onChange={(v) => { setPartial(v); setQty(v && p ? String(max) : ""); }} />
      </FieldGroup>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

/** The Shipment form (owner 2026-11-17, s1–s3): saved = dispatched, as the courier is already booked. */
function ShipmentForm({ customers, couriers, next, master, close }: {
  customers: ShippableCustomer[]; couriers: string[]; next: string; master: MasterLists | null; close: () => void;
}) {
  const { run, error, pending } = useRun();
  const toast = useToast();
  const [customerId, setCustomerId] = useState("");
  const [date, setDate] = useState(today());
  const [courier, setCourier] = useState("");
  const [trackingNo, setTrackingNo] = useState("");
  const [boxNo, setBoxNo] = useState("");
  const [weight, setWeight] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [adding, setAdding] = useState(false);
  const stopAdding = useCallback(() => setAdding(false), []);
  // A line opened from its row to change or delete it (owner 2026-11-17).
  const [editing, setEditing] = useState<Line | null>(null);
  const stopEditing = useCallback(() => setEditing(null), []);
  // Admin may pick any client (a "Create order" for one with nothing packed yet); Shipment only clients with packed orders.
  const clients = master ? master.clients : customers.map((x) => ({ id: x.id, name: x.name }));
  const c = customerId ? { id: customerId, parts: customers.find((x) => x.id === customerId)?.parts ?? [] } : null;
  const inDraft = (id: string) => lines.filter((l) => l.requestId === id).reduce((a, l) => a + l.qty, 0);
  // The same order added again in this shipment joins its line (owner 2026-11-17).
  const merge = (xs: Line[], l: Line) => (xs.some((x) => x.requestId === l.requestId)
    ? xs.map((x) => (x.requestId === l.requestId ? { ...x, qty: x.qty + l.qty, partial: x.partial || l.partial } : x)) : [...xs, l]);
  const add = (l: Line) => { setLines((xs) => merge(xs, l)); setAdding(false); };
  // An opened line changed: it takes its old line's place (another order chosen joins that order's line).
  const change = (l: Line) => {
    setLines((xs) => {
      const at = xs.findIndex((x) => x.requestId === editing?.requestId);
      const rest = xs.filter((_, k) => k !== at);
      return rest.some((x) => x.requestId === l.requestId) ? merge(rest, l) : [...rest.slice(0, at), l, ...rest.slice(at)];
    });
    setEditing(null);
  };
  // Box # and weight are required (owner 2026-11-17).
  const ready = !!customerId && !!date && !!courier && !!trackingNo.trim() && Number(boxNo) >= 1 && Number(weight) > 0 && lines.length > 0 && !adding && !editing;
  return (
    <div className="flex flex-col gap-5">
      {/* The client is fixed once an order is in the shipment (owner 2026-11-17). */}
      {/* Search list (owner 2026-11-17); only clients with packed orders, no Create (a client is an account). */}
      <SelectOrCreate label="Client name" value={customerId} placeholder="Search a client…" inputClassName={BIG_SEARCH} disabled={lines.length > 0}
        options={clients}
        onChange={(v) => { setCustomerId(v); setAdding(false); }}
        note={<>
          {!clients.length && <span className="mt-1 block text-xs font-normal text-muted">No packed orders to ship.</span>}
          {lines.length > 0 && <span className="mt-1 block text-xs font-normal text-muted">Locked: this shipment has the client&apos;s orders. Remove them to change the client.</span>}
        </>} />
      <Field label="Shipment ID">
        {/* The next free number; taken already when saved (someone else saved first) → the one after it. */}
        <Input className={BIG} value={next} disabled readOnly />
      </Field>
      <Field label="Date"><Input className={BIG} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      {/* Search list with "+ Create" (owner 2026-11-17): a new courier is added to Admin's Couriers too. */}
      <SelectOrCreate label="Courier company" value={courier} placeholder="Search a courier…" inputClassName={BIG_SEARCH} createLabel="Create courier" createWide
        options={couriers.map((x) => ({ id: x, name: x }))}
        onChange={setCourier}
        createForm={(typed, done) => <NewNamedForm typed={typed} next={couriers.length + 1} what="courier" done={done} save={addCourier} />} />
      <Field label="Tracking number"><Input className={BIG} value={trackingNo} maxLength={80} onChange={(e) => setTrackingNo(e.target.value)} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Box #"><Input className={BIG} type="number" min={1} value={boxNo} onChange={(e) => setBoxNo(e.target.value)} /></Field>
        <Field label="Box weight (kg)"><Input className={BIG} type="number" min={0} step="0.01" value={weight} onChange={(e) => setWeight(e.target.value)} /></Field>
      </div>

      <FieldGroup label="Orders in this shipment">
        {/* The lines as a table (owner 2026-11-17, like the old app); a row opens the line again. */}
        {lines.length > 0 && (
          <LinesTable onOpen={(id) => setEditing(lines.find((l) => l.requestId === id) ?? null)}
            rows={lines.map((l) => {
              const p = c?.parts.find((x) => x.id === l.requestId);
              return { key: l.requestId, qty: l.qty, shipment: next, partial: l.partial, order: <><Code>{p?.code}</Code> · {p?.title}</> };
            })} />
        )}
        {editing && c && <LineForm key={editing.requestId} initial={editing} shipmentId={next} customerId={c.id} master={master} parts={c.parts}
          left={(p) => p.ready - inDraft(p.id) + (p.id === editing.requestId ? editing.qty : 0)} onAdd={change} onCancel={stopEditing}
          onDelete={() => { setLines((xs) => xs.filter((x) => x.requestId !== editing.requestId)); setEditing(null); }} />}
        {adding && c && <LineForm shipmentId={next} customerId={c.id} master={master} parts={c.parts} left={(p) => p.ready - inDraft(p.id)} onAdd={add} onCancel={stopAdding} />}
        {/* "New" only once the client is chosen (owner 2026-11-17). */}
        <Button className="h-12 w-full" disabled={!c || (!master && !c.parts.some((p) => p.ready - inDraft(p.id) > 0))} onClick={() => setAdding(true)}>+ New</Button>
      </FieldGroup>

      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex justify-end gap-2">
        <Button className="h-11 px-6" onClick={close}>Cancel</Button>
        <Button className="h-11 px-6" variant="primary" busy={pending} disabled={!ready} onClick={() => run(() => saveShipment({
          customerId, date, courier, trackingNo: trackingNo.trim(),
          boxNo: Number(boxNo), weight: Number(weight), items: lines,
        }), undefined, (code) => { toast(`${code} saved · dispatched`); close(); })}>Save</Button>
      </div>
    </div>
  );
}

/** A saved shipment (dispatched, so it is not edited). */
/** ⊙› after a value that opens what it names (owner 2026-11-17, like the old app). */
const OpenBtn = ({ label, onOpen }: { label: string; onOpen: () => void }) => (
  <button type="button" aria-label={label} title={label} onClick={onOpen} className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-ink hover:bg-sunken">
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2}><circle cx="12" cy="12" r="9" /><path d="m10.5 8.5 3.5 3.5-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);
const Chevron = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
);
const AT_NAME: Record<string, string> = { done: "Dispatched", packing: "Packed", shipment: "Shipment" };
const Code = ({ children }: { children: ReactNode }) => <span className="font-mono font-semibold text-ok">{children}</span>;

/** Columns as wide as their words; Order ref takes the rest as the panel is resized (owner 2026-11-17). */
// The side panel table style with a little less padding, so all five columns fit a 40% panel (owner 2026-11-17).
const LTH = "border-b border-line px-3 py-2 text-left font-bold whitespace-nowrap uppercase";
const LTD = "border-b border-line px-3 py-2 align-top";
const FIT = "w-px whitespace-nowrap";
/** Is partial? a little roomier (owner 2026-11-17). */
const PARTIAL = "w-24 whitespace-nowrap";

/** A shipment's lines as a table (the form and an opened shipment), in the side panels' table style; a row opens it. */
function LinesTable({ rows, onOpen }: { rows: { key: string; qty: number; shipment: string; order: ReactNode; partial: boolean }[]; onOpen: (key: string) => void }) {
  return (
    <div className="overflow-x-auto pb-2">
      <table className="w-full border-collapse text-xs">
        <thead><tr>
          <th className={`${LTH} ${FIT}`}>Qty sent</th><th className={`${LTH} ${FIT}`}>Shipment ID</th><th className={`${LTH} w-full`}>Order ref</th><th className={`${LTH} ${PARTIAL}`}>Is partial?</th><th className={`${LTH} ${FIT}`}><span className="sr-only">Open</span></th>
        </tr></thead>
        <tbody>
          {rows.map((x) => (
            <tr key={x.key} tabIndex={0} className="cursor-pointer hover:bg-sunken" onClick={() => onOpen(x.key)} onKeyDown={(e) => { if (e.key === "Enter") onOpen(x.key); }}>
              <td className={`${LTD} ${FIT} tabular-nums`}>{x.qty}</td>
              <td className={`${LTD} ${FIT} font-mono`}>{x.shipment}</td>
              {/* Only this column grows and shrinks with the panel, wrapping when narrow (owner 2026-11-17). */}
              <td className={`${LTD} w-full min-w-24`}>{x.order}</td>
              <td className={`${LTD} ${PARTIAL}`}>{x.partial ? "Y" : "N"}</td>
              <td className={`${LTD} ${FIT} text-ink`}><Chevron /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** An order's details from a shipment (owner 2026-11-17: Order ref clicked). */
/** A tracking number that opens its live tracking in the side panel (owner 2026-12-01). */
const TrackLink = ({ no, onOpen }: { no: string; onOpen: () => void }) => (
  <button type="button" onClick={onOpen} title="See tracking"
    className="cursor-pointer font-mono font-semibold underline decoration-dotted decoration-accent underline-offset-4 hover:text-accent">{no}</button>
);

/** A shipment's live tracking in the side panel: what the customer sees, plus every FedEx detail and the scans. */
function ShipmentTracking({ code }: { code: string }) {
  const [t, setT] = useState<{ code: string; data?: Extract<Awaited<ReturnType<typeof shipmentTracking>>, { ok: true }>["data"]; err?: string } | null>(null);
  useEffect(() => {
    let live = true;
    shipmentTracking(code).then((r) => { if (live) setT(r.ok ? { code, data: r.data } : { code, err: r.error }); })
      .catch(() => { if (live) setT({ code, err: "Couldn't load tracking. Check the internet and try again." }); });
    return () => { live = false; };
  }, [code]);
  if (!t || t.code !== code) return <Note>Getting the latest from the courier…</Note>;
  if (t.err || !t.data) return <ErrorBox>{t.err}</ErrorBox>;
  return <TrackingBody info={t.data.info} d={t.data.detail} full />;
}

function OrderInfo({ code, onTrack }: { code: string; onTrack: (shipment: string) => void }) {
  const [o, setO] = useState<ShipmentOrderInfo | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    let live = true;
    shipmentOrder(code).then((r) => { if (!live) return; if (r.ok && r.data) setO(r.data); else setErr(r.ok ? "Order not found." : r.error); })
      .catch(() => { if (live) setErr("Couldn't load the order. Check the internet and try again."); });
    return () => { live = false; };
  }, [code]);
  if (err) return <ErrorBox>{err}</ErrorBox>;
  if (!o) return <Note>Loading…</Note>;
  return (
    <>
      <DetailList>
        <F k="Order #"><Code>{o.code}</Code></F>
        <F k="Order name">{o.title}</F>
        <F k="Customer">{o.customer}</F>
        <F k="Status">{AT_NAME[o.at] ?? o.at}</F>
        <F k="Priority">{o.rush ? "Rush" : "Normal"}</F>
        <F k="Quantity">{o.total}</F>
        <F k="Shipped">{o.shipments.reduce((a, x) => a + x.qty, 0)}</F>
        {o.notes && <F k="Notes"><span className="whitespace-pre-wrap">{o.notes}</span></F>}
      </DetailList>
      {o.items.map((it, k) => (
        <Sec key={k} title={`${it.product}${it.itemName ? ` · ${it.itemName}` : ""}`}>
          <DetailList>
            <F k="Fabric">{it.fabric ? `${it.fabric}${it.colorType === "neon" ? " · Neon colors" : ""}` : "–"}</F>
            <F k="Sizes">{Object.entries(it.sizes).map(([sz, q]) => `${sz} ${q}`).join(" · ")}</F>
          </DetailList>
        </Sec>
      ))}
      <Sec title={`Shipments · ${o.shipments.length}`}>
        {o.shipments.length ? (
          <div className="overflow-x-auto pb-2">
            <table className="w-full border-collapse text-xs">
              <thead><tr><th className={TH}>Shipment ID</th><th className={TH}>Date</th><th className={TH}>Qty</th><th className={TH}>Courier</th><th className={TH}>Tracking #</th></tr></thead>
              <tbody>{o.shipments.map((x) => (
                <tr key={x.code}>
                  <td className={`${TD} font-mono whitespace-nowrap`}>{x.code}</td><td className={`${TD} whitespace-nowrap`}>{showDate(x.date)}</td>
                  <td className={`${TD} tabular-nums`}>{x.qty}</td><td className={TD}>{x.courier}</td><td className={TD}><TrackLink no={x.trackingNo} onOpen={() => onTrack(x.code)} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Note>None yet.</Note>}
      </Sec>
    </>
  );
}

/**
 * A saved shipment (dispatched, so it is not edited), owner 2026-11-17: its details, pictures and "Related shipment
 * items" table; a row opens that item (Shipment ID → back to the shipment, Order ref → the order's details).
 */
/** A picture in the form: saved (with its link) or picked on this device, uploaded on Save. */
type Pic = { id: string; saved?: ShipmentFile; url?: string | null; picked?: File; preview?: string; progress?: number };
const PIC_MAX = 20 * 1024 * 1024;
const savedPics = (fs: ShipmentRow["photos"]): Pic[] => fs.map(({ url, ...f }) => ({ id: f.key, saved: f, url }));
const pickedPic = (f: File): Pic => ({ id: crypto.randomUUID(), picked: f, preview: URL.createObjectURL(f) });

/**
 * The shipment's pictures (owner 2026-11-23): one or more shipment pictures and box images, each in its own box, both
 * needed. Shipment Pictures saves them once; Admin can change them later.
 */
function PicturesForm({ r, onDone, head, files = false }: { r: ShipmentRow; onDone?: () => void; head?: ReactNode; files?: boolean }) {
  const { run, error, pending, setError } = useRun();
  const [photos, setPhotos] = useState<Pic[]>(() => savedPics(r.photos));
  const [boxes, setBoxes] = useState<Pic[]>(() => savedPics(r.boxImages));
  const [uploading, setUploading] = useState(false);
  const busy = pending || uploading;
  const slot = useContext(PanelSlot);
  const formId = useId();

  /** Uploads the picked pictures of one box (showing their progress); saved ones are kept as they are. */
  async function send(list: Pic[], set: (f: (x: Pic[]) => Pic[]) => void): Promise<{ ok: true; files: ShipmentFile[] } | { ok: false; error: string }> {
    const out: ShipmentFile[] = [];
    for (const it of list) {
      if (it.saved) { out.push(it.saved); continue; }
      const f = it.picked!;
      if (f.size > PIC_MAX) return { ok: false, error: `${f.name}: pictures must be 20 MB or smaller.` };
      const put = (x: Partial<Pic>) => set((xs) => xs.map((y) => (y.id === it.id ? { ...y, ...x } : y)));
      put({ progress: 0 });
      const u = await uploadPicked(f, (t) => createShipmentPhotoUpload({ shipmentId: r.id, ...t }), (progress) => put({ progress }));
      if (!u.ok) { put({ progress: undefined }); return { ok: false, error: u.error }; }
      const file = { ...u.data!, mime: u.data!.mime || "image/jpeg" };
      put({ progress: undefined, saved: file });
      out.push(file);
    }
    return { ok: true, files: out };
  }

  function save() {
    if (!photos.length) return setError("Add the shipment picture.");
    if (!boxes.length) return setError("Add the box image.");
    run(async () => {
      setUploading(true);
      const a = await send(photos, setPhotos);
      const b = a.ok ? await send(boxes, setBoxes) : a;
      setUploading(false);
      if (!a.ok) return a;
      if (!b.ok) return b;
      return saveShipmentPhotos({ id: r.id, photos: a.files, boxImages: b.files });
    }, "Pictures saved", onDone);
  }

  // Owner 2026-11-24 (screenshot): a full-width box with a camera icon (no hint text); the pictures above it.
  const box = (label: string, list: Pic[], set: (f: (x: Pic[]) => Pic[]) => void) => (
    <FieldGroup label={label}>
      {list.length > 0 && (
        <div className="mb-1 flex flex-wrap gap-2">
          {list.map((it) => (
            <FileTile key={it.id} large name={it.saved?.name ?? it.picked!.name} mime={it.saved?.mime ?? it.picked!.type}
              url={it.preview ?? it.url ?? undefined} href={it.url ?? undefined} progress={it.progress}
              onRemove={busy ? undefined : () => set((xs) => xs.filter((x) => x.id !== it.id))} />
          ))}
        </div>
      )}
      <CameraPick disabled={busy} label={label} files={files} onPick={(fs) => set((xs) => [...xs, ...fs.map(pickedPic)])} />
    </FieldGroup>
  );
  // Cancel and Save in the panel's head bar (owner 2026-11-24, like every other user's panels); in place without one.
  const buttons = (
    <>
      {onDone && <Button type="button" small className="!py-2 min-w-20 justify-center" disabled={busy} onClick={onDone}>Cancel</Button>}
      <Button type="submit" form={formId} small variant="primary" className="!py-2 min-w-20 justify-center" disabled={busy || !photos.length || !boxes.length}
        title={!photos.length || !boxes.length ? "Add the shipment picture and the box image first" : undefined}>{uploading ? "Uploading…" : pending ? "Saving…" : "Save"}</Button>
    </>
  );
  return (
    <form id={formId} className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); setError(""); save(); }}>
      {slot ? createPortal(buttons, slot) : <div className="flex justify-end gap-2">{buttons}</div>}
      {error && <ErrorBox>{error}</ErrorBox>}
      {head}
      {box("Shipment picture", photos, setPhotos)}
      {box("Box image", boxes, setBoxes)}
    </form>
  );
}

/** The saved pictures, each kind in its own row; "Not added yet" until Shipment Pictures saves them. */
function Pictures({ r }: { r: ShipmentRow }) {
  return (
    <div className="flex flex-col gap-3">
      {([["Shipment picture", r.photos], ["Box image", r.boxImages]] as const).map(([label, list]) => (
        <div key={label} className="flex flex-col gap-1.5">
          <span className="text-sm text-muted">{label}</span>
          {list.length
            ? <div className="flex flex-wrap gap-2">{list.map((f) => <FileTile key={f.key} large name={f.name} mime={f.mime} url={f.url ?? undefined} href={f.url ?? undefined} />)}</div>
            : <span className="grid h-[120px] w-full max-w-[240px] place-items-center border border-dashed border-line text-xs text-muted">Not added yet</span>}
        </div>
      ))}
    </div>
  );
}

/** `edit`: Admin can change the pictures (owner 2026-11-23: only Admin, once they are saved). */
function ShipmentView({ r, edit = false }: { r: ShipmentRow; edit?: boolean }) {
  const [editing, setEditing] = useState(false);
  // What is open inside the panel, like the old app's tabs: the shipment, one of its items, or an item's order.
  // track: a shipment's live tracking (owner 2026-12-01: in this panel with a way back, not a pop-up or a page).
  const [path, setPath] = useState<{ item?: string; order?: boolean; track?: string }>({});
  const item = r.items.find((i) => i.code === path.item);
  const crumbs: { label: string; go: () => void }[] = [
    { label: r.code, go: () => setPath({}) },
    ...(item ? [{ label: `${item.qty}`, go: () => setPath({ item: item.code }) }] : []),
    ...(item && path.order ? [{ label: item.code, go: () => setPath({ item: item.code, order: true }) }] : []),
    ...(path.track ? [{ label: `Tracking ${path.track === r.code ? "" : path.track}`.trim(), go: () => {} }] : []),
  ];
  const bar = crumbs.length > 1 && (
    <nav aria-label="Open in this panel" className="flex flex-wrap items-center gap-1.5 text-[15px]">
      {crumbs.map((c, k) => (
        <Fragment key={k}>
          {k > 0 && <span aria-hidden className="text-muted">›</span>}
          {k < crumbs.length - 1
            ? <button type="button" className="cursor-pointer font-semibold text-accent hover:underline" onClick={c.go}>{c.label}</button>
            : <b className="font-mono">{c.label}</b>}
        </Fragment>
      ))}
    </nav>
  );
  if (path.track) return <>{bar}<ShipmentTracking code={path.track} /></>;
  if (item && path.order) return <>{bar}<OrderInfo code={item.code} onTrack={(s) => setPath({ ...path, track: s })} /></>;
  if (item) {
    return (
      <>
        {bar}
        <DetailList className="items-center">
          <F k="Shipment ID"><span className="flex items-center justify-between gap-3"><span className="font-mono">{r.code}</span><OpenBtn label="Open the shipment" onOpen={() => setPath({})} /></span></F>
          <F k="Order ref"><span className="flex items-center justify-between gap-3"><span className="min-w-0"><Code>{item.code}</Code> · {item.title} (Qty: {item.qty})</span>
            <OpenBtn label="Open the order" onOpen={() => setPath({ item: item.code, order: true })} /></span></F>
          <F k="Qty sent">{item.qty}</F>
          <F k="Is partial?">{item.partial ? "Y" : "N"}</F>
        </DetailList>
      </>
    );
  }
  return (
    <>
      <DetailList>
        <F k="Shipment ID"><Code>{r.code}</Code></F>
        <F k="Customer">{r.customerName}</F>
        <F k="Date">{showDate(r.date)}</F>
        <F k="Courier">{r.courier}</F>
        <F k="Tracking #"><span className="flex items-center justify-between gap-3"><TrackLink no={r.trackingNo} onOpen={() => setPath({ track: r.code })} /><OpenBtn label="Open the tracking" onOpen={() => setPath({ track: r.code })} /></span></F>
        <F k="Box #">{r.boxNo}</F>
        <F k="Box weight">{r.weight} kg</F>
        <F k="Total qty">{r.qty}</F>
      </DetailList>
      {/* Shipment pictures and box images (owner 2026-11-17): added by Shipment Pictures, seen here. */}
      <Sec title="Pictures">
        {/* Admin edits on a PC (owner 2026-12-01): files allowed; Shipment Pictures gets the camera only. */}
        {editing ? <PicturesForm r={r} files onDone={() => setEditing(false)} /> : <Pictures r={r} />}
        {edit && !editing && <Button type="button" className="self-start" onClick={() => setEditing(true)}>{r.photos.length ? "Edit pictures" : "Add pictures"}</Button>}
      </Sec>
      <Sec title={`Related shipment items · ${r.items.length}`}>
        <LinesTable onOpen={(code) => setPath({ item: code })}
          rows={r.items.map((i) => ({ key: i.code, qty: i.qty, shipment: r.code, partial: i.partial, order: <><Code>{i.code}</Code> · {i.title} (Qty: {i.qty})</> }))} />
      </Sec>
    </>
  );
}

/** Shipment's page (owner 2026-11-17): every shipment, and "+ Shipment" to add one. */
export function Shipments({ rows, customers, couriers, next, master = null, admin = false }: {
  rows: ShipmentRow[]; customers: ShippableCustomer[]; couriers: string[]; next: string;
  /** Admin can change a shipment's pictures (owner 2026-11-23). */
  admin?: boolean;
  /** Admin only: the lists for "Create order" (owner 2026-11-17). */
  master?: MasterLists | null;
}) {
  const columns: Column<ShipmentRow>[] = [
    // No S.No; the Shipment ID stays put while the table scrolls sideways (owner 2026-11-17).
    { key: "code", header: "Shipment ID", cell: (r) => <b className="font-mono">{r.code}</b>, sticky: true },
    { key: "client", header: "Client", cell: (r) => r.customerName },
    { key: "date", header: "Date", cell: (r) => showDate(r.date) },
    { key: "courier", header: "Courier", cell: (r) => r.courier },
    { key: "tracking", header: "Tracking #", cell: (r) => r.trackingNo },
    { key: "box", header: "Box #", cell: (r) => r.boxNo, className: "tabular-nums" },
    // After Box # (owner 2026-11-17).
    { key: "weight", header: "Box weight", cell: (r) => `${r.weight} kg`, className: "tabular-nums whitespace-nowrap" },
    // After Box weight (owner 2026-11-17): the box's total pieces, then its orders (how many, each with its qty).
    { key: "qty", header: "Total qty", cell: (r) => r.qty, className: "tabular-nums" },
    // Like the old app (owner 2026-11-17): "Related shipment items (2)" and a bold ›; the orders show when it is opened.
    { key: "orders", header: "Related shipment items", cell: (r) => (
      <span className="flex items-center justify-between gap-6" title={r.items.map((i) => `${i.code} (${i.qty})`).join(", ")}>
        Related shipment items ({r.items.length})
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
      </span>
    ) },
  ];
  return (
    <AdminList headSlot
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      title={(r) => (r ? `${r.code} · ${r.customerName}` : "Shipment form")}
      searchText={(r) => `${r.code} ${r.customerName} ${r.trackingNo} ${r.courier} ${r.items.map((i) => i.code).join(" ")}`}
      newLabel="Shipment"
      // The add form is wide; an opened shipment has the usual width (owner 2026-11-17).
      wide={(r) => r === null}
      empty="No shipments yet."
      panel={(r, close) => (r ? <ShipmentView key={r.id} r={r} edit={admin} /> : <ShipmentForm customers={customers} couriers={couriers} next={next} master={master} close={close} />)}
    />
  );
}

/**
 * Shipment Pictures' lists (owner 2026-11-23): To photograph (saved shipments without pictures; opening one adds them)
 * and Saved pictures (seen only; Admin changes them).
 */
export function ShipmentPhotos({ rows, saved, empty }: { rows: ShipmentRow[]; saved: boolean; empty: string }) {
  const columns: Column<ShipmentRow>[] = [
    { key: "code", header: "Shipment ID", cell: (r) => <b className="font-mono">{r.code}</b>, sticky: true },
    { key: "client", header: "Client name", cell: (r) => r.customerName },
    // The date chosen on the shipment form.
    { key: "date", header: "Date", cell: (r) => showDate(r.date), className: "whitespace-nowrap" },
    { key: "courier", header: "Courier company", cell: (r) => r.courier },
    { key: "box", header: "Box #", cell: (r) => r.boxNo, className: "tabular-nums" },
    { key: "weight", header: "Box weight", cell: (r) => `${r.weight} kg`, className: "tabular-nums whitespace-nowrap" },
    { key: "tracking", header: "Tracking number", cell: (r) => r.trackingNo },
    { key: "qty", header: "Box total qty", cell: (r) => r.qty, className: "tabular-nums" },
  ];
  return (
    <AdminList headSlot
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      title={(r) => (r ? `${r.code} · ${r.customerName}` : "")}
      searchText={(r) => `${r.code} ${r.customerName} ${r.trackingNo} ${r.courier}`}
      searchLabel="Search shipments"
      empty={empty}
      panel={(r, close) => (!r ? null : saved ? <ShipmentView key={r.id} r={r} /> : (
        <PicturesForm key={r.id} r={r} onDone={close} head={(
          <DetailList>
            <F k="Shipment ID"><Code>{r.code}</Code></F>
            <F k="Customer">{r.customerName}</F>
          </DetailList>
        )} />
      ))}
    />
  );
}
