"use client";

import { useState } from "react";
import { createDocUpload, deleteStyle, saveCategory, saveStyle } from "@/app/(staff)/app/administration/actions";
import { AddFileTile, FileTile } from "@/components/requests/parts";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Field, FieldGroup, Input, Note } from "@/components/ui/Field";
import { uploadPicked, type PickedUpload } from "@/components/ui/FilePicker";
import { Pill } from "@/components/ui/Pill";
import type { NamedRow, ProductRow, StyleFile, StyleRow } from "@/lib/admin/queries";
import { DOC_ACCEPT } from "@/lib/domain/admin-rules";
import { AdminList, serialColumn, useRun } from "./AdminList";
import { CategorySelect } from "./CategoriesAdmin";
import { ActiveBox, DeleteButton, NamesEditor, NewNamedForm, nextOrder, SelectOrCreate } from "./CatalogForms";

const columns: Column<StyleRow>[] = [
  { key: "group", header: "Category", cell: (r) => r.groupName ?? <span className="text-muted">–</span> },
  { key: "product", header: "Product", cell: (r) => r.productName },
  { key: "style", header: "Style", cell: (r) => r.name },
  {
    key: "parts", header: "Patterns", className: "max-w-[220px] truncate",
    cell: (r) => r.patterns.join(", ") || <span className="text-muted">–</span>,
  },
  // Spec 017: the style's sizes (they make the Width & Height grid with the panels).
  {
    key: "sizes", header: "Sizes", className: "max-w-[160px] truncate",
    cell: (r) => r.sizes.join(", ") || <span className="text-muted">–</span>,
  },
  { key: "mockups", header: "Mockups", className: "tabular-nums", cell: (r) => r.mockups.length || <span className="text-bad">0</span> },
  { key: "specs", header: "Size specs", className: "tabular-nums", cell: (r) => r.specs.length || <span className="text-bad">0</span> },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Shown</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

/** A file in a style's list: saved (`id`) or picked in the browser (uploaded on Save). */
/** `url`: the saved file's link; `preview`: a picked picture shown before upload. */
type Item = {
  key: string; id?: string; picked?: File; uploaded?: PickedUpload; name: string; mime: string; url?: string; preview?: string; isMain: boolean; progress?: number;
};
const fromSaved = (f: StyleFile): Item => ({ key: f.id, id: f.id, name: f.fileName ?? f.name, mime: f.mime ?? "", url: f.url ?? undefined, isMain: f.isMain });

/**
 * Mockup patterns or size specs of a style (owner 2026-10-29): several files, one marked Main (shown first to
 * customers). The first file added is main; "Make main" moves it.
 */
function FileList({ label, hint, accept, items, onChange, busy }: {
  label: string; hint: string; accept: string; items: Item[]; onChange: (x: Item[]) => void; busy: boolean;
}) {
  const add = (files: File[]) => onChange([...items, ...files.map((f, i) => ({
    key: crypto.randomUUID(), picked: f, name: f.name, mime: f.type, isMain: !items.length && i === 0,
    preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
  }))]);
  const remove = (key: string) => {
    const gone = items.find((x) => x.key === key);
    if (gone?.preview) URL.revokeObjectURL(gone.preview);
    const rest = items.filter((x) => x.key !== key);
    onChange(rest.length && !rest.some((x) => x.isMain) ? rest.map((x, i) => ({ ...x, isMain: i === 0 })) : rest);
  };
  return (
    <FieldGroup label={label}>
      <div className="flex flex-wrap gap-3">
        {items.map((it) => (
          <div key={it.key} className="flex flex-col items-center gap-1">
            <FileTile name={it.name} mime={it.mime} url={it.url ?? it.preview} href={it.url} progress={it.progress} onRemove={busy ? undefined : () => remove(it.key)} />
            {it.isMain
              ? <span className="rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[.06em] text-brand-ink">Main</span>
              : <button type="button" disabled={busy} onClick={() => onChange(items.map((x) => ({ ...x, isMain: x.key === it.key })))}
                className="cursor-pointer text-[11px] font-semibold text-accent disabled:opacity-50">Make main</button>}
          </div>
        ))}
        {!busy && <AddFileTile label={items.length ? "Add more" : "Add main"} accept={accept} onPick={add} />}
      </div>
      <span className="text-xs font-normal text-muted">{hint}{items.some((x) => x.picked && !x.uploaded) && !busy ? " New files are uploaded when you save." : ""}</span>
    </FieldGroup>
  );
}

const filesKey = (x: Item[]) => x.map((f) => `${f.id ?? f.key}:${f.isMain ? 1 : 0}`).join(",");

/**
 * A style (owner 2026-10-29): category → product (both can be made here with "+ Create"), style name, its parts, its
 * mockup patterns and size specs (one main each), order and status. The product is fixed once saved.
 */
function StyleForm({ row, rows, groups, products, close, customerId }: {
  row: StyleRow | null; rows: StyleRow[]; groups: NamedRow[]; products: ProductRow[]; close: () => void; customerId: string | null;
}) {
  const { run, error, pending } = useRun();
  const [groupId, setGroupId] = useState(row?.groupId ?? "");
  const [v, setV] = useState({ categoryId: row?.categoryId ?? "", name: row?.name ?? "", sortOrder: row?.sortOrder ?? 0, active: row?.active ?? true });
  const [patterns, setPatterns] = useState<string[]>(row?.patterns ?? []);
  const [sizes, setSizes] = useState<string[]>(row?.sizes ?? []);
  const [mockups, setMockups] = useState<Item[]>(() => row?.mockups.map(fromSaved) ?? []);
  const [specs, setSpecs] = useState<Item[]>(() => row?.specs.map(fromSaved) ?? []);
  const [photos, setPhotos] = useState<Item[]>(() => row?.photos.map(fromSaved) ?? []);
  const [uploading, setUploading] = useState(false);

  const changed = !row || v.name.trim() !== row.name || v.sortOrder !== row.sortOrder || v.active !== row.active || patterns.join("|") !== row.patterns.join("|") || sizes.join("|") !== row.sizes.join("|")
    || filesKey(mockups) !== filesKey(row.mockups.map(fromSaved)) || filesKey(specs) !== filesKey(row.specs.map(fromSaved))
    || filesKey(photos) !== filesKey(row.photos.map(fromSaved));

  /** Uploads the picked files of a list (once each; kept if the server then refuses the save). */
  async function send(list: Item[], set: (x: Item[]) => void, kind: "mockup_pattern" | "size_chart" | "piece_photo") {
    let cur = list;
    for (const it of list) {
      if (!it.picked || it.uploaded) continue;
      const put = (patch: Partial<Item>) => { cur = cur.map((x) => (x.key === it.key ? { ...x, ...patch } : x)); set(cur); };
      put({ progress: 0 });
      const u = await uploadPicked(it.picked, (f) => createDocUpload({ customerId, kind, ...f }), (progress) => put({ progress }));
      if (!u.ok) { put({ progress: undefined }); return { ok: false as const, error: u.error }; }
      put({ progress: undefined, uploaded: u.data! });
    }
    return { ok: true as const, items: cur };
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => {
      e.preventDefault();
      run(async () => {
        setUploading(true);
        const m = await send(mockups, setMockups, "mockup_pattern");
        const c = m.ok ? await send(specs, setSpecs, "size_chart") : m;
        const ph = c.ok ? await send(photos, setPhotos, "piece_photo") : c;
        setUploading(false);
        if (!m.ok) return m;
        if (!c.ok) return c;
        if (!ph.ok) return ph;
        const out = (x: Item[]) => x.map((f) => (f.id ? { id: f.id, isMain: f.isMain } : { file: f.uploaded, isMain: f.isMain }));
        return saveStyle({ id: row?.key, ...v, patterns, sizes, mockups: out(m.items), specs: out(c.items), photos: out(ph.items) });
      }, "Style saved", close);
    }}>
      {row ? (
        <Note><b>{row.productLabel}</b></Note>
      ) : (
        <>
          <CategorySelect groups={groups} customerId={customerId} value={groupId} onChange={(id) => { setGroupId(id); setV({ ...v, categoryId: "" }); }} />
          <SelectOrCreate label="Product" value={v.categoryId} disabled={!groupId} createLabel="Create product"
            placeholder={groupId ? "Choose a product" : "Choose the category first"}
            options={products.filter((p) => p.groupId === groupId && p.active).map((p) => ({ id: p.id, name: p.name }))}
            onChange={(id) => setV({ ...v, categoryId: id, sortOrder: nextOrder(rows.filter((r) => r.categoryId === id)) })}
            createForm={(typed, done) => (
              <NewNamedForm typed={typed} next={nextOrder(products.filter((p) => p.groupId === groupId))} what="product" done={done}
                first={<Field label="Category"><Input value={groups.find((g) => g.id === groupId)?.name ?? ""} disabled /></Field>}
                save={(v) => saveCategory({ ...v, groupId })} />
            )} />
        </>
      )}
      <Field label="Style"><Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} required maxLength={40} placeholder="e.g. Round neck" /></Field>
      {/* The style's own patterns (owner 2026-10-29: each style has its own); the first is always open for the customer. */}
      <NamesEditor label="Patterns (panels)" value={patterns} onChange={setPatterns} what="pattern" placeholder="Pattern name, e.g. Front"
        hint="What the customer describes: Front, Back, Neck…" />
      {/* Spec 017: with the panels, the sizes make the Width & Height grid. */}
      <NamesEditor label="Sizes" value={sizes} onChange={setSizes} what="size" placeholder="Size, e.g. M" max={20}
        hint="S, M, L, XL… Their panel widths and heights go on the Width & Height tab." />
      <FileList label="Mockup patterns" hint="One is main: customers see it first." accept={DOC_ACCEPT.mockup_pattern} items={mockups} onChange={setMockups} busy={uploading} />
      <FileList label="Size specs" hint="One is main." accept={DOC_ACCEPT.size_chart} items={specs} onChange={setSpecs} busy={uploading} />
      <FileList label="Real piece photos (optional)" hint="Photos of a real made piece. Customers see them on a Real piece tab; main first."
        accept={DOC_ACCEPT.piece_photo} items={photos} onChange={setPhotos} busy={uploading} />
      <Field label="Order"><Input type="number" min={0} value={v.sortOrder} onChange={(e) => setV({ ...v, sortOrder: Number(e.target.value) })} /></Field>
      <ActiveBox checked={v.active} onChange={(active) => setV({ ...v, active })} label="Active (customers see it)" />
      {/* The form is long: the error also shows by the button, where the click was (owner 2026-10-29). */}
      {error && <ErrorBox>{error}</ErrorBox>}
      <Button type="submit" variant="primary" busy={pending} disabled={!changed}>{pending ? "Saving…" : row ? "Save" : "Add style"}</Button>
      {row && <DeleteButton what={`${row.productLabel} · ${row.name}`} pending={pending} action={() => deleteStyle(row.key)} onDeleted={close} />}
    </form>
  );
}

/**
 * Administration → Styles (owner 2026-10-29): every style of every product with its parts and files. Spec 017: the
 * same list is a customer's Catalog tab (`customerId`), with that customer's own categories, products and styles.
 */
export function StylesAdmin({ rows, groups, products, customerId = null }: {
  rows: StyleRow[]; groups: NamedRow[]; products: ProductRow[]; customerId?: string | null;
}) {
  const used = products.filter((p) => rows.some((r) => r.categoryId === p.id));
  return (
    <AdminList
      rows={rows}
      columns={[serialColumn(rows), ...columns]}
      rowKey={(r) => r.key}
      title={(r) => (r ? `${r.productLabel} · ${r.name}` : "New style")}
      searchText={(r) => r.name}
      filters={[
        { key: "all", label: "All products", test: () => true },
        ...used.map((p) => ({ key: p.id, label: p.label, test: (r: StyleRow) => r.categoryId === p.id })),
      ]}
      filterLabel="Product"
      nameLabel="Style name"
      newLabel="Style"
      empty={customerId ? "No catalog yet. Add a style: choose or create the category and product, then the style. Until then this customer can't send a mockup request."
        : "No styles yet. Add one: choose or create the category and product, then the style."}
      panel={(r, close) => (
        <>
          <StyleForm row={r} rows={rows} groups={groups} products={products} close={close} customerId={customerId} />
        </>
      )}
    />
  );
}
