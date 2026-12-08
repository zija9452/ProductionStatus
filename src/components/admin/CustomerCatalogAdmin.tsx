"use client";

import { useState } from "react";
import { saveCustomerFabric, saveCustomerStyle } from "@/app/(staff)/app/administration/actions";
import { FileTile } from "@/components/requests/parts";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, FieldGroup, Note } from "@/components/ui/Field";
import { DetailList, F } from "@/components/ui/Detail";
import { Pill } from "@/components/ui/Pill";
import type { CustomerFabricRow, CustomerStyleRow, StyleFile } from "@/lib/admin/queries";
import { DOC_ACCEPT } from "@/lib/domain/admin-rules";
import { fabricLabel } from "@/lib/domain/products";
import { AdminList, serialColumn, useRun } from "./AdminList";
import { FileList, filesKey, filesOut, fromSaved, sendFiles, type Item } from "./StylesAdmin";

const onPill = (on: boolean) => (on ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Disabled</Pill>);

const styleColumns: Column<CustomerStyleRow>[] = [
  { key: "group", header: "Category", cell: (r) => r.groupName ?? <span className="text-muted">–</span> },
  { key: "product", header: "Product", cell: (r) => r.productName },
  { key: "style", header: "Style", cell: (r) => (r.active ? r.name : <>{r.name} <span className="text-muted">(hidden by Admin)</span></>) },
  { key: "sizes", header: "Sizes", className: "max-w-[160px] truncate", cell: (r) => r.sizes.join(", ") || <span className="text-muted">–</span> },
  { key: "specs", header: "Size specs", className: "tabular-nums", cell: (r) => r.specs.length || <span className="text-bad">0</span> },
  { key: "on", header: "Status", cell: (r) => onPill(r.on) },
];

/** Global files shown as they are: no remove, no upload (they are changed in Admin → Catalog). */
function Tiles({ files }: { files: StyleFile[] }) {
  if (!files.length) return <span className="text-muted">None</span>;
  return (
    <div className="flex flex-wrap gap-3">
      {files.map((f) => (
        <div key={f.id} className="flex flex-col items-center gap-1">
          <FileTile name={f.fileName ?? f.name} mime={f.mime ?? ""} url={f.url ?? undefined} href={f.url ?? undefined} />
          {f.isMain && <span className="rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[.06em] text-brand-ink">Main</span>}
        </div>
      ))}
    </div>
  );
}

const list = (x: string[]) => x.join(", ") || <span className="text-muted">None</span>;

/**
 * One global style for one customer (owner 2026-12-08): its details from Admin → Catalog, read only; then this
 * customer's own size specs, last; then Active, which needs a size spec.
 */
function CustomerStyleForm({ row, customerId, close }: { row: CustomerStyleRow; customerId: string; close: () => void }) {
  const { run, error, pending } = useRun();
  const [specs, setSpecs] = useState<Item[]>(() => row.specs.map(fromSaved));
  const [on, setOn] = useState(row.on);
  const [uploading, setUploading] = useState(false);
  const changed = on !== row.on || filesKey(specs) !== filesKey(row.specs.map(fromSaved));
  const noSpec = specs.length === 0;

  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => {
      e.preventDefault();
      run(async () => {
        setUploading(true);
        const c = await sendFiles(specs, setSpecs, "size_chart", customerId);
        setUploading(false);
        if (!c.ok) return c;
        return saveCustomerStyle({ customerId, styleId: row.key, active: on && c.items.length > 0, specs: filesOut(c.items) });
      }, "Saved", close);
    }}>
      {/* Key → value, like every side panel (owner 2026-12-08: readable); all of it from the global catalog. */}
      <DetailList>
        <F k="Category">{row.groupName ?? <span className="text-muted">–</span>}</F>
        <F k="Product">{row.productName}</F>
        <F k="Style">{row.name}</F>
        <F k="Patterns">{list(row.patterns)}</F>
        <F k="Sizes">{list(row.sizes)}</F>
        <F k="Global status">{row.active ? <Pill tone="ok">Shown</Pill> : <Pill tone="bad">Hidden by Admin</Pill>}</F>
      </DetailList>
      {/* Pictures go under their label, not in the key → value list (owner 2026-12-08). */}
      <FieldGroup label="Mockup patterns"><Tiles files={row.mockups} /></FieldGroup>
      <FieldGroup label="Real piece photos"><Tiles files={row.photos} /></FieldGroup>
      {!row.active && <Note>Admin has hidden this style in the global catalog, so this customer does not see it even when Active.</Note>}
      <FileList label="Size specs (this customer only)" hint="One is main. Needed before this style can be active."
        accept={DOC_ACCEPT.size_chart} items={specs} onChange={(x) => { setSpecs(x); if (!x.length) setOn(false); }} busy={uploading} />
      <label className={`flex items-center gap-2 text-sm ${noSpec ? "text-muted" : ""}`}>
        <input type="checkbox" checked={on && !noSpec} disabled={noSpec} onChange={(e) => setOn(e.target.checked)} className="size-4 accent-[var(--brand)]" />
        Active (this customer sees it){noSpec ? " — add a size spec first" : ""}
      </label>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Button type="submit" variant="primary" busy={pending} disabled={!changed}>{pending ? "Saving…" : "Save"}</Button>
    </form>
  );
}

/**
 * A customer's Catalog tab (owner 2026-12-08): every global style, off until Admin switches it on with a size spec.
 * Chips are only All / Active / Disabled (no chip per product: there are 100+); find a product with the search.
 */
export function CustomerCatalogAdmin({ rows, customerId }: { rows: CustomerStyleRow[]; customerId: string }) {
  return (
    <AdminList
      rows={rows}
      columns={[serialColumn(rows), ...styleColumns]}
      rowKey={(r) => r.key}
      title={(r) => (r ? `${r.productLabel} · ${r.name}` : "")}
      searchText={(r) => `${r.productLabel} ${r.name}`}
      filters={[
        { key: "all", label: "All", test: () => true },
        { key: "on", label: "Active", test: (r: CustomerStyleRow) => r.on },
        { key: "off", label: "Disabled", test: (r: CustomerStyleRow) => !r.on },
      ]}
      searchLabel="Search styles"
      empty="No styles in the global catalog yet. Add them in Admin → Catalog."
      panel={(r, close) => (r ? <CustomerStyleForm key={r.key} row={r} customerId={customerId} close={close} /> : null)}
    />
  );
}

const fabricColumns: Column<CustomerFabricRow>[] = [
  { key: "name", header: "Fabric", cell: (r) => (r.active ? fabricLabel(r) : <>{fabricLabel(r)} <span className="text-muted">(hidden by Admin)</span></>) },
  { key: "on", header: "Status", cell: (r) => onPill(r.on) },
];

/** One global fabric for one customer: Active or not (owner 2026-12-08). */
function CustomerFabricForm({ row, customerId, close }: { row: CustomerFabricRow; customerId: string; close: () => void }) {
  const { run, error, pending } = useRun();
  const [on, setOn] = useState(row.on);
  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => {
      e.preventDefault();
      run(() => saveCustomerFabric({ customerId, fabricId: row.id, active: on }), "Saved", close);
    }}>
      <DetailList>
        <F k="Fabric">{row.name}</F>
        <F k="GSM">{row.gsm ?? <span className="text-muted">Not set</span>}</F>
        <F k="Global status">{row.active ? <Pill tone="ok">Shown</Pill> : <Pill tone="bad">Hidden by Admin</Pill>}</F>
      </DetailList>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-4 accent-[var(--brand)]" />
        Active (this customer can choose it)
      </label>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Button type="submit" variant="primary" busy={pending} disabled={on === row.on}>{pending ? "Saving…" : "Save"}</Button>
    </form>
  );
}

/** A customer's Fabrics tab (owner 2026-12-08): every global fabric, off until Admin switches it on. */
export function CustomerFabricsAdmin({ rows, customerId }: { rows: CustomerFabricRow[]; customerId: string }) {
  return (
    <AdminList
      rows={rows}
      columns={fabricColumns}
      rowKey={(r) => r.id}
      title={(r) => (r ? fabricLabel(r) : "")}
      searchText={(r) => fabricLabel(r)}
      filters={[
        { key: "all", label: "All", test: () => true },
        { key: "on", label: "Active", test: (r: CustomerFabricRow) => r.on },
        { key: "off", label: "Disabled", test: (r: CustomerFabricRow) => !r.on },
      ]}
      searchLabel="Search fabrics"
      empty="No fabrics in the global list yet. Add them in Admin → Fabrics."
      panel={(r, close) => (r ? <CustomerFabricForm key={r.id} row={r} customerId={customerId} close={close} /> : null)}
    />
  );
}
