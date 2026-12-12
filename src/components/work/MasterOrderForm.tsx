"use client";

import { useState, type ReactNode } from "react";
import { createMasterOrderAction } from "@/app/(staff)/app/shipment-actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note, Select, Textarea } from "@/components/ui/Field";
import { brandSizes, sizeGsm, SIZE_UNITS } from "@/lib/domain/printing";
import { masterChoices, MASTER_STEPS, STEP_LABEL, type MasterLists, type MasterStep } from "@/lib/domain/master-order";

const BIG = "h-12 text-[15px]";
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const Section = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <section className="flex flex-col gap-4 border-t border-line pt-5 first:border-t-0 first:pt-0">
    <div>
      <h3 className="m-0 text-base">{title}</h3>
      {hint && <Note>{hint}</Note>}
    </div>
    {children}
  </section>
);

/** A list picker; `options` are names. */
function Pick({ label, value, options, onChange, optional }: { label: string; value: string; options: string[]; onChange: (v: string) => void; optional?: boolean }) {
  return (
    <Field label={label} optional={optional}>
      <Select className={BIG} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </Select>
    </Field>
  );
}

/** N / Y as a select ("" = not chosen). */
const yn = (v: string) => (v === "" ? null : v === "Y");

/**
 * "Create order" from Shipment (owner 2026-11-17): an order made before, entered with every step up to Packed and each
 * step's date (cutting date, stitching date …). Order and article are required; the Designing, Printing and Transfer
 * details are optional but, once begun, complete. It is saved at Packed and chosen in the shipment.
 */
export function MasterOrderForm({ customerId, lists, typed, done }: {
  customerId: string; lists: MasterLists; typed: string; done: (id: string, name: string) => void;
}) {
  const [o, setO] = useState({ title: typed, rush: false, neededBy: "", compensation: "none", discountType: "percentage", discount: "", notes: "" });
  const [a, setA] = useState({ categoryId: "", itemName: "", fabric: "", colorType: "normal" });
  const [sizes, setSizes] = useState<{ size: string; qty: string }[]>([{ size: "", qty: "" }]);
  const [d, setD] = useState({ designerId: "", machine: "" });
  const [pr, setPr] = useState({ machineNos: [] as number[], operator: "", printSize: "", sizeUnit: "", ink: "", paperBrand: "", paperSize: "", paperGsm: "" });
  const [tr, setTr] = useState({ shrinked: "", tpChecked: "", temperature: "", speed: "", machine: "" });
  const [dates, setDates] = useState<Record<MasterStep, string>>(() => Object.fromEntries(MASTER_STEPS.map((s) => [s, today()])) as Record<MasterStep, string>);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Spec 017: this client's own products and fabrics, then the global ones.
  const choices = masterChoices(lists, customerId);
  const product = choices.products.find((p) => p.id === a.categoryId);
  // Cut straight from fabric: no Printing or Transfer.
  const printed = product?.route !== "cutting";
  const steps = MASTER_STEPS.filter((s) => printed || (s !== "printing" && s !== "transfer"));
  const units = lists.print.machines.find((m) => m.name === d.machine)?.units ?? 0;
  const total = sizes.reduce((x, s) => x + (Number(s.qty) || 0), 0);
  const prBegun = Object.entries(pr).some(([k, v]) => (k === "machineNos" ? (v as number[]).length > 0 : v !== ""));
  const trBegun = Object.values(tr).some((v) => v !== "");

  async function save() {
    setError("");
    const sz: Record<string, number> = {};
    for (const s of sizes) {
      if (!s.size.trim() && !s.qty) continue;
      if (!s.size.trim()) return setError("Write the size for every qty.");
      if (sz[s.size.trim()]) return setError(`Size ${s.size.trim()} is twice.`);
      sz[s.size.trim()] = Number(s.qty);
    }
    setPending(true);
    const r = await createMasterOrderAction({
      customerId, title: o.title, rush: o.rush, neededBy: o.neededBy || null, compensation: o.compensation,
      discountType: o.compensation === "discounted" ? o.discountType : null, discount: o.compensation === "discounted" && o.discount ? Number(o.discount) : null,
      notes: o.notes, categoryId: a.categoryId, itemName: a.itemName, fabric: a.fabric, colorType: a.colorType, sizes: sz,
      designerId: d.designerId || null, machine: d.machine || null,
      print: printed && prBegun ? { ...pr, sizeUnit: pr.sizeUnit || null } : null,
      transfer: printed && trBegun ? { ...tr, shrinked: yn(tr.shrinked), tpChecked: yn(tr.tpChecked) } : null,
      dates,
    }).catch(() => ({ ok: false as const, error: "Could not save. Check the internet and try again." }));
    setPending(false);
    if (!r.ok) return setError(r.error);
    if (r.data) done(r.data, `${o.title} · ${total} ready`);
  }

  return (
    <div className="flex flex-col gap-6">
      <Section title="Order">
        <Field label="Order name"><Input className={BIG} value={o.title} maxLength={120} onChange={(e) => setO({ ...o, title: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority">
            <Select className={BIG} value={o.rush ? "rush" : "normal"} onChange={(e) => setO({ ...o, rush: e.target.value === "rush" })}>
              <option value="normal">Normal</option><option value="rush">Rush</option>
            </Select>
          </Field>
          <Field label="Deadline" optional><Input className={BIG} type="date" value={o.neededBy} onChange={(e) => setO({ ...o, neededBy: e.target.value })} /></Field>
        </div>
        <Field label="Compensation">
          <Select className={BIG} value={o.compensation} onChange={(e) => setO({ ...o, compensation: e.target.value })}>
            <option value="none">None</option><option value="redo">Redo</option><option value="missing">Missing</option><option value="discounted">Discounted</option>
          </Select>
        </Field>
        {o.compensation === "discounted" && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Discount type">
              <Select className={BIG} value={o.discountType} onChange={(e) => setO({ ...o, discountType: e.target.value })}>
                <option value="percentage">Percentage</option><option value="flat">Flat amount</option>
              </Select>
            </Field>
            <Field label={o.discountType === "percentage" ? "Discount (%)" : "Discount"}><Input className={BIG} type="number" min={0} value={o.discount} onChange={(e) => setO({ ...o, discount: e.target.value })} /></Field>
          </div>
        )}
        <Field label="Notes" optional><Textarea value={o.notes} maxLength={2000} onChange={(e) => setO({ ...o, notes: e.target.value })} /></Field>
      </Section>

      <Section title="Article">
        <Pick label="Product" value={product?.name ?? ""} options={choices.products.map((p) => p.name)}
          onChange={(v) => setA({ ...a, categoryId: choices.products.find((p) => p.name === v)?.id ?? "" })} />
        <Field label="Article name" optional><Input className={BIG} value={a.itemName} maxLength={80} placeholder="e.g. Home" onChange={(e) => setA({ ...a, itemName: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Pick label="Fabric" value={a.fabric} options={choices.fabrics} onChange={(v) => setA({ ...a, fabric: v })} />
          <Field label="Colors">
            <Select className={BIG} value={a.colorType} onChange={(e) => setA({ ...a, colorType: e.target.value })}>
              <option value="normal">Normal</option><option value="neon">Neon/Fluorescent</option>
            </Select>
          </Field>
        </div>
        <Field label={`Sizes and qty · ${total} pieces`}>
          <div className="flex flex-col gap-2">
            {sizes.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input className={`${BIG} flex-1`} placeholder="Size, e.g. M" maxLength={30} value={s.size}
                  onChange={(e) => setSizes(sizes.map((x, j) => (j === i ? { ...x, size: e.target.value } : x)))} />
                <Input className={`${BIG} w-28`} type="number" min={1} placeholder="Qty" value={s.qty}
                  onChange={(e) => setSizes(sizes.map((x, j) => (j === i ? { ...x, qty: e.target.value } : x)))} />
                <button type="button" aria-label="Remove size" disabled={sizes.length === 1} className="grid size-10 place-items-center text-muted hover:text-bad disabled:opacity-30"
                  onClick={() => setSizes(sizes.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
            <Button small className="w-fit" onClick={() => setSizes([...sizes, { size: "", qty: "" }])}>+ Add size</Button>
          </div>
        </Field>
      </Section>

      <Section title="Designing" hint="Optional">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Designer" optional>
            <Select className={BIG} value={d.designerId} onChange={(e) => setD({ ...d, designerId: e.target.value })}>
              <option value="">Choose…</option>
              {lists.designers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </Select>
          </Field>
          <Pick label="Print machine" optional value={d.machine} options={lists.print.machines.map((m) => m.name)}
            onChange={(v) => { setD({ ...d, machine: v }); setPr({ ...pr, machineNos: [] }); }} />
        </div>
      </Section>

      {printed && (
        <Section title="Printing" hint="Optional. Once you begin, fill in all of it.">
          {units > 0 && (
            <Field label="Machine #">
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: units }, (_, k) => k + 1).map((n) => {
                  const on = pr.machineNos.includes(n);
                  return (
                    <button key={n} type="button" aria-pressed={on} onClick={() => setPr({ ...pr, machineNos: on ? pr.machineNos.filter((x) => x !== n) : [...pr.machineNos, n].sort((x, y) => x - y) })}
                      className={`h-10 min-w-12 rounded-sm border-[1.5px] px-3 text-sm font-semibold ${on ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-ink"}`}>#{n}</button>
                  );
                })}
              </div>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Pick label="Operator" value={pr.operator} options={lists.print.operators} onChange={(v) => setPr({ ...pr, operator: v })} />
            <Pick label="Ink" value={pr.ink} options={lists.print.ink} onChange={(v) => setPr({ ...pr, ink: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Print size" optional><Input className={BIG} value={pr.printSize} maxLength={20} placeholder="e.g. 12.5" onChange={(e) => setPr({ ...pr, printSize: e.target.value })} /></Field>
            <Field label="Unit" optional>
              <Select className={BIG} value={pr.sizeUnit} onChange={(e) => setPr({ ...pr, sizeUnit: e.target.value })}>
                <option value="">Choose…</option>
                {SIZE_UNITS.map((u) => <option key={u.key} value={u.key}>{u.label}</option>)}
              </Select>
            </Field>
          </div>
          <Pick label="Paper brand" value={pr.paperBrand} options={lists.print.paper_brand} onChange={(v) => setPr({ ...pr, paperBrand: v, paperSize: "", paperGsm: "" })} />
          <div className="grid grid-cols-2 gap-3">
            <Pick label="Paper size" value={pr.paperSize} options={brandSizes(lists.print, pr.paperBrand).map((s) => s.size)} onChange={(v) => setPr({ ...pr, paperSize: v, paperGsm: "" })} />
            <Pick label="Paper GSM" value={pr.paperGsm} options={sizeGsm(lists.print, pr.paperBrand, pr.paperSize)} onChange={(v) => setPr({ ...pr, paperGsm: v })} />
          </div>
        </Section>
      )}

      {printed && (
        <Section title="Transfer" hint="Optional. Once you begin, fill in all of it.">
          <div className="grid grid-cols-2 gap-3">
            <Pick label="Shrinked" value={tr.shrinked} options={["N", "Y"]} onChange={(v) => setTr({ ...tr, shrinked: v })} />
            <Pick label="Test print checked" value={tr.tpChecked} options={["N", "Y"]} onChange={(v) => setTr({ ...tr, tpChecked: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Pick label="Temperature" value={tr.temperature} options={lists.transfer.temperatures} onChange={(v) => setTr({ ...tr, temperature: v })} />
            <Pick label="Speed" value={tr.speed} options={lists.transfer.speeds} onChange={(v) => setTr({ ...tr, speed: v })} />
          </div>
          <Pick label="Transfer machine" value={tr.machine} options={lists.transfer.machines} onChange={(v) => setTr({ ...tr, machine: v })} />
        </Section>
      )}

      {/* Each step's date (owner 2026-11-17: cutting date, stitching date …), in order, none in the future. */}
      <Section title="Dates" hint="When each step was done.">
        <div className="grid grid-cols-2 gap-3">
          {steps.map((s) => (
            <Field key={s} label={`${STEP_LABEL[s]} date`}>
              <Input className={BIG} type="date" max={today()} value={dates[s]} onChange={(e) => setDates({ ...dates, [s]: e.target.value })} />
            </Field>
          ))}
        </div>
      </Section>

      {error && <ErrorBox>{error}</ErrorBox>}
      <Button className="h-11" variant="primary" busy={pending} disabled={!o.title.trim() || !a.categoryId || !a.fabric || total < 1} onClick={save}>
        Create order · goes to Packed
      </Button>
    </div>
  );
}
