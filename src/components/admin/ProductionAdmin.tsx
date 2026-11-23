"use client";

import { useState } from "react";
import { createEmployeeUpload, deleteProductionEntry, saveEmployee, savePaperSize, savePrintOption } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Field, FieldGroup, Input, Note, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { uploadPicked } from "@/components/ui/FilePicker";
import { AddFileTile, FileTile } from "@/components/requests/parts";
import type { EmployeeRow, PaperSizeRow } from "@/lib/admin/queries";
import type { EmployeeFile } from "@/lib/db/schema/catalog";
import { Pill } from "@/components/ui/Pill";
import type { schema } from "@/lib/db/client";
import { DESIGN_TEAM_NAME, DESIGN_TEAMS, type DesignTeam } from "@/lib/domain/roles";

/** The department shown (owner 2026-11-14: Admin adds departments). */
type Dept = { key: string; name: string };
import { AdminList, useRun } from "./AdminList";
import { ActiveBox, DeleteButton, NamesEditor, NameOrderForm, NewNamedForm, nextOrder, SelectOrCreate } from "./CatalogForms";

const status = (active: boolean) => (active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>);
const ACTIVE = "Active (shown in the lists)";

type Opt = typeof schema.printOption.$inferSelect;

/**
 * Administration → Departments → <department> (owner 2026-11-12): every worker, a login or not, by department (e.g.
 * Printing's operators in its "Send to Transfer" form; the shortfall form's "Person"). One department at a time, picked
 * in the sidebar (owner 2026-11-14); Designing also has a Team column (Mockup or Filing). Each worker's details,
 * picture and files (owner 2026-11-14).
 */
export function EmployeesAdmin({ rows, dept }: { rows: EmployeeRow[]; dept: Dept }) {
  const columns: Column<EmployeeRow>[] = [
    // S.No counts the rows (owner 2026-11-14), no Order box in the form.
    { key: "sno", header: "S.No", cell: () => null, className: "tabular-nums" },
    { key: "name", header: "Name", cell: (r) => r.name },
    ...(dept.key === "designing" ? [{ key: "team", header: "Team", cell: (r: EmployeeRow) => DESIGN_TEAM_NAME[r.team as DesignTeam] ?? "—" }] : []),
    { key: "phone", header: "Phone", cell: (r) => r.phone || "–" },
    { key: "cnic", header: "CNIC", cell: (r) => r.cnic ?? "–", className: "tabular-nums" },
    { key: "active", header: "Status", cell: (r) => status(r.active) },
  ];
  return (
    <AdminList rows={rows} columns={columns} rowKey={(r) => r.id} title={(r) => r?.name ?? `New ${dept.name} employee`}
      searchText={(r) => [r.name, r.phone, r.cnic ?? "", (r.cnic ?? "").replace(/-/g, "")].join(" ")}
      newLabel="Employee" empty={`No ${dept.name} employees.`}
      panel={(r, close) => <EmployeeForm key={r?.id ?? "new"} row={r} close={close} dept={dept} />} />
  );
}

/** A file in the form: saved (with its link) or picked, uploaded on Save. */
type FileItem = { id: string; saved?: EmployeeFile; url?: string | null; picked?: File; preview?: string; progress?: number };
const savedItem = (f: EmployeeFile, url: string | null): FileItem => ({ id: f.key, saved: f, url });
const pickedItem = (f: File): FileItem => ({ id: crypto.randomUUID(), picked: f, preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined });
const FILE_MAX = 20 * 1024 * 1024;

function EmployeeForm({ row, dept, close }: { row: EmployeeRow | null; dept: Dept; close: () => void }) {
  const { run, error, pending, setError } = useRun();
  const init = {
    name: row?.name ?? "", fatherName: row?.fatherName ?? "", cnic: row?.cnic ?? "", phone: row?.phone ?? "",
    emergencyPhone: row?.emergencyPhone ?? "", address: row?.address ?? "", joinedOn: row?.joinedOn ?? "", notes: row?.notes ?? "",
    active: row?.active ?? true, team: (row?.team as DesignTeam | null) ?? "",
  };
  const [v, setV] = useState(init);
  const set = <K extends keyof typeof init>(k: K, x: (typeof init)[K]) => setV((o) => ({ ...o, [k]: x }));
  const [photo, setPhoto] = useState<FileItem | null>(row?.photo ? savedItem(row.photo, row.photoUrl) : null);
  const [files, setFiles] = useState<FileItem[]>(() => (row?.files ?? []).map((f, i) => savedItem(f, row!.fileUrls[i])));
  const [uploading, setUploading] = useState(false);
  const fileKeys = (x: FileItem[]) => x.map((f) => f.id).join("|");
  const changed = !row || JSON.stringify(v) !== JSON.stringify(init) || (photo?.id ?? "") !== (row.photo?.key ?? "")
    || fileKeys(files) !== (row.files ?? []).map((f) => f.key).join("|");

  /** Uploads one picked file (shows its progress); a saved one is kept as is. */
  async function send(it: FileItem, put: (p: Partial<FileItem>) => void): Promise<{ ok: true; file: EmployeeFile } | { ok: false; error: string }> {
    if (it.saved) return { ok: true, file: it.saved };
    if (it.picked!.size > FILE_MAX) return { ok: false, error: `${it.picked!.name}: files must be 20 MB or smaller.` };
    put({ progress: 0 });
    const u = await uploadPicked(it.picked!, (f) => createEmployeeUpload({ name: f.fileName, mime: f.mime, size: f.size }), (progress) => put({ progress }));
    if (!u.ok) { put({ progress: undefined }); return { ok: false, error: u.error }; }
    const file = { ...u.data!, mime: u.data!.mime || "application/octet-stream" };
    put({ progress: undefined, saved: file });
    return { ok: true, file };
  }

  function save() {
    run(async () => {
      setUploading(true);
      let ph: EmployeeFile | null = null;
      if (photo) {
        const r = await send(photo, (p) => setPhoto((x) => (x ? { ...x, ...p } : x)));
        if (!r.ok) { setUploading(false); return r; }
        ph = r.file;
      }
      const out: EmployeeFile[] = [];
      for (const it of files) {
        const r = await send(it, (p) => setFiles((xs) => xs.map((x) => (x.id === it.id ? { ...x, ...p } : x))));
        if (!r.ok) { setUploading(false); return r; }
        out.push(r.file);
      }
      setUploading(false);
      return saveEmployee({
        id: row?.id, stage: dept.key, team: v.team || null, name: v.name, fatherName: v.fatherName, cnic: v.cnic, phone: v.phone,
        emergencyPhone: v.emergencyPhone, address: v.address, joinedOn: v.joinedOn || null, notes: v.notes, active: v.active,
        photo: ph, files: out,
      });
    }, "Employee saved", row ? undefined : close);
  }

  const busy = pending || uploading;
  const half = "grid grid-cols-2 gap-3 max-sm:grid-cols-1";
  return (
    <>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setError(""); save(); }}>
        {error && <ErrorBox>{error}</ErrorBox>}
        <FieldGroup label="Photo">
          <div className="flex flex-wrap gap-2">
            {photo && <FileTile name={photo.saved?.name ?? photo.picked!.name} mime={photo.saved?.mime ?? photo.picked!.type}
              url={photo.preview ?? photo.url ?? undefined} href={photo.url ?? undefined} progress={photo.progress} onRemove={busy ? undefined : () => setPhoto(null)} />}
            {!busy && <AddFileTile label={photo ? "Replace" : "Add photo"} accept="image/*" multiple={false} onPick={(fs) => fs[0] && setPhoto(pickedItem(fs[0]))} />}
          </div>
        </FieldGroup>
        {dept.key === "designing" && (
          <Field label="Team">
            <Select value={v.team} onChange={(e) => set("team", e.target.value as DesignTeam | "")}>
              <option value="">Choose…</option>
              {DESIGN_TEAMS.map((t) => <option key={t} value={t}>{DESIGN_TEAM_NAME[t]}</option>)}
            </Select>
          </Field>
        )}
        <div className={half}>
          <Field label="Name"><Input value={v.name} maxLength={80} required onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Father's name" optional><Input value={v.fatherName} maxLength={80} onChange={(e) => set("fatherName", e.target.value)} /></Field>
        </div>
        <Field label="CNIC" optional>
          <Input value={v.cnic} inputMode="numeric" maxLength={15} placeholder="12345-1234567-1" onChange={(e) => set("cnic", e.target.value)} />
        </Field>
        <div className={half}>
          <Field label="Phone" optional><Input type="tel" value={v.phone} maxLength={30} placeholder="03xx-xxxxxxx" onChange={(e) => set("phone", e.target.value)} /></Field>
          <Field label="Emergency phone" optional><Input type="tel" value={v.emergencyPhone} maxLength={30} onChange={(e) => set("emergencyPhone", e.target.value)} /></Field>
        </div>
        <Field label="Address" optional><Input value={v.address} maxLength={300} onChange={(e) => set("address", e.target.value)} /></Field>
        <Field label="Joining date" optional><Input type="date" value={v.joinedOn} onChange={(e) => set("joinedOn", e.target.value)} /></Field>
        <FieldGroup label="Attachments (CNIC front/back, documents)">
          <div className="flex flex-wrap gap-2">
            {files.map((f) => (
              <FileTile key={f.id} name={f.saved?.name ?? f.picked!.name} mime={f.saved?.mime ?? f.picked!.type} url={f.preview ?? f.url ?? undefined}
                href={f.url ?? undefined} progress={f.progress} onRemove={busy ? undefined : () => setFiles((xs) => xs.filter((x) => x.id !== f.id))} />
            ))}
            {!busy && files.length < 20 && <AddFileTile label="Add files" onPick={(fs) => setFiles((xs) => [...xs, ...fs.slice(0, 20 - xs.length).map(pickedItem)])} />}
          </div>
          {files.some((f) => f.picked && !f.saved) && !busy && <Note>Not uploaded yet: they are sent when you save.</Note>}
        </FieldGroup>
        <Field label="Notes" optional><Textarea value={v.notes} maxLength={2000} onChange={(e) => set("notes", e.target.value)} /></Field>
        <ActiveBox checked={v.active} onChange={(x) => set("active", x)} label={ACTIVE} />
        <Button type="submit" variant="primary" busy={busy} disabled={!!row && !changed}>{row ? "Save" : "Add employee"}</Button>
      </form>
      {row && <DeleteButton what={row.name} pending={busy} action={() => deleteProductionEntry("employee", row.id)} onDeleted={close} />}
    </>
  );
}

type Kinds = readonly { kind: string; label: string; one: string }[];

/** A row of the Printing list: one of its lists' entries, or a paper brand's size with its GSM (owner 2026-11-17). */
type PrintRow = { t: "opt"; o: Opt } | { t: "paper"; p: PaperSizeRow };
const PAPER = "paper_sizes";

/**
 * Administration → Printing / Transfer (owner 2026-11-12): the lists in that stage's form, one chip each (Printing: Ink
 * brands, Paper brands, and "Sizes & GSM": each brand's paper sizes with the GSM they come in, owner 2026-11-17;
 * Transfer: Temperatures, Speeds, Transfer machines).
 */
export function PrintingAdmin({ rows, kinds, paper }: { rows: Opt[]; kinds: Kinds; paper?: PaperSizeRow[] }) {
  const all: PrintRow[] = [...rows.map((o) => ({ t: "opt" as const, o })), ...(paper ?? []).map((p) => ({ t: "paper" as const, p }))];
  const brands = rows.filter((r) => r.kind === "paper_brand");
  // No "List" column (owner 2026-11-17): each chip is one list already.
  const optColumns: Column<PrintRow>[] = [
    { key: "order", header: "Order", cell: (r) => (r.t === "opt" ? r.o.sortOrder : r.p.sortOrder), className: "tabular-nums" },
    { key: "name", header: "Name", cell: (r) => (r.t === "opt" ? r.o.name : r.p.name) },
    { key: "active", header: "Status", cell: (r) => status(r.t === "opt" ? r.o.active : r.p.brandActive) },
  ];
  // "Sizes & GSM" (owner 2026-11-17): S.No, the brand, its paper size, that size's GSM.
  const paperColumns: Column<PrintRow>[] = [
    { key: "sno", header: "S.No", cell: () => null, className: "tabular-nums" },
    { key: "brand", header: "Paper brand", cell: (r) => (r.t === "paper" ? r.p.brand : "") },
    { key: "size", header: "Paper size", cell: (r) => (r.t === "paper" ? r.p.name : "") },
    { key: "gsm", header: "Paper GSM", cell: (r) => (r.t === "paper" ? r.p.gsm.join(", ") || "–" : "") },
    { key: "active", header: "Status", cell: (r) => status(r.t === "opt" ? r.o.active : r.p.brandActive) },
  ];
  return (
    <AdminList rows={all} columns={(filter) => (filter === PAPER ? paperColumns : optColumns)} rowKey={(r) => (r.t === "opt" ? r.o.id : r.p.id)}
      title={(r, f) => (!r ? `New ${f === PAPER ? "paper size" : (kinds.find((k) => k.kind === f)?.one ?? "entry").toLowerCase()}` : r.t === "opt" ? r.o.name : `${r.p.brand} · ${r.p.name}`)}
      searchText={(r) => (r.t === "opt" ? r.o.name : `${r.p.brand} ${r.p.name} ${r.p.gsm.join(" ")}`)}
      // Chips on top, then "+ Ink brand" / "+ Paper size"… for the chip open (owner 2026-11-17).
      newLabel={(f) => (f === PAPER ? "Paper size" : kinds.find((k) => k.kind === f)?.one ?? "Entry")} empty="Nothing in this list."
      filters={[
        ...kinds.map((k) => ({ key: k.kind, label: k.label, test: (r: PrintRow) => r.t === "opt" && r.o.kind === k.kind })),
        ...(paper ? [{ key: PAPER, label: "Sizes & GSM", test: (r: PrintRow) => r.t === "paper" }] : []),
      ]}
      panel={(r, close, filter) => (r?.t === "paper" || (!r && filter === PAPER)
        ? <PaperSizeForm key={r?.t === "paper" ? r.p.id : "new"} row={r?.t === "paper" ? r.p : null} brands={brands} close={close} />
        : <OptionForm row={r?.t === "opt" ? r.o : null} close={close} rows={rows} start={kinds.some((k) => k.kind === filter) ? filter : kinds[0].kind} />)} />
  );
}

/**
 * A paper brand's size with its GSM (owner 2026-11-17): choose the brand, write the size, then add its GSM one by one
 * (a size comes in several GSM; the same "add" as a style's patterns). Saved together.
 */
function PaperSizeForm({ row, brands, close }: { row: PaperSizeRow | null; brands: Opt[]; close: () => void }) {
  const { run, error, pending } = useRun();
  const init = { brandId: row?.brandId ?? (brands.length === 1 ? brands[0].id : ""), name: row?.name ?? "", gsm: row?.gsm ?? [] };
  const [v, setV] = useState(init);
  const changed = !row || v.brandId !== init.brandId || v.name.trim() !== init.name || v.gsm.join("|") !== init.gsm.join("|");
  return (
    <>
      <form className="flex flex-col gap-5" onSubmit={(e) => {
        e.preventDefault();
        run(() => savePaperSize({ id: row?.id, brandId: v.brandId, name: v.name, gsm: v.gsm }), "Saved", row ? undefined : close);
      }}>
        {error && <ErrorBox>{error}</ErrorBox>}
        {/* Chosen or created right here, like a style's category (owner 2026-11-17). */}
        <SelectOrCreate label="Paper brand" value={v.brandId} placeholder="Choose a paper brand" createLabel="Create paper brand"
          options={brands.filter((b) => b.active || b.id === v.brandId).map((b) => ({ id: b.id, name: b.active ? b.name : `${b.name} (hidden)` }))}
          onChange={(id) => setV({ ...v, brandId: id })}
          createForm={(typed, done) => (
            <NewNamedForm typed={typed} next={nextOrder(brands)} what="paper brand" done={done}
              save={(x) => savePrintOption({ ...x, kind: "paper_brand" })} />
          )} />
        <Field label="Paper size"><Input value={v.name} maxLength={40} required placeholder="e.g. 64X300" onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        {/* GSM opens once the size is written (owner 2026-11-17: size first, then its GSM). */}
        {v.name.trim() && (
          <NamesEditor label="Paper GSM" value={v.gsm} onChange={(gsm) => setV({ ...v, gsm })} what="GSM" placeholder="GSM, e.g. 50 GSM" max={40}
            hint="Each GSM this size comes in" />
        )}
        <Button type="submit" variant="primary" busy={pending} disabled={!changed || !v.brandId || !v.name.trim() || !v.gsm.length}>{row ? "Save" : "Add"}</Button>
      </form>
      {row && <DeleteButton what={`${row.brand} ${row.name}`} pending={pending} action={() => deleteProductionEntry("paper_size", row.id)} onDeleted={close} />}
    </>
  );
}

/** One entry of a list; its list is the chip it was added from (owner 2026-11-17: no "List" box). */
function OptionForm({ row, rows, start, close }: { row: Opt | null; rows: Opt[]; start: string; close: () => void }) {
  const { run, error, pending } = useRun();
  const kind = row?.kind ?? start;
  return (
    <>
      <NameOrderForm
        initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? nextOrder(rows.filter((x) => x.kind === kind)), active: row?.active ?? true }}
        error={error} pending={pending} submitLabel={row ? "Save" : "Add"} edit={!!row} activeLabel={ACTIVE}
        onSave={(v) => run(() => savePrintOption({ id: row?.id, ...v, kind }), "Saved", row ? undefined : close)} />
      {row && <DeleteButton what={row.name} pending={pending} action={() => deleteProductionEntry("print_option", row.id)} onDeleted={close} />}
    </>
  );
}
