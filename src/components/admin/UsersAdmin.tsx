"use client";

import { useState } from "react";
import { createStaff, resetStaffPassword, revealStaffPassword, setUserStatus, updateStaff } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { FormButtons } from "./CatalogForms";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Field, Input, Note, Select } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { StaffRow } from "@/lib/admin/queries";
import { alsoDesigner, canAlsoDesign, PICKER_OPTIONS, pickerRole, roleKeyOf, roleOptionLabel, roleOptionOf } from "@/lib/domain/admin-rules";
import { AdminList, Section, useRun } from "./AdminList";

export const StatusPill = ({ status }: { status: "active" | "disabled" }) =>
  status === "active" ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Disabled</Pill>;

const roleLabel = (r: StaffRow) => roleOptionLabel(roleOptionOf(r.roles, r.department, r.superAdmin));

const COLUMNS: Column<StaffRow>[] = [
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "username", header: "Username", cell: (r) => r.username, code: true },
  { key: "role", header: "Role", cell: roleLabel },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "email", header: "Email", cell: (r) => r.email ?? "—" },
  // Spec 019 (FR-030): a device that stopped sending its offline work shows here.
  { key: "sync", header: "Offline sync", cell: (r) => r.lastSync
    ? <span className="text-xs">{new Date(r.lastSync).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" })}{r.refused ? <span className="ml-1.5 text-bad">· {r.refused} not applied</span> : null}</span>
    : <span className="text-xs text-muted">—</span> },
];

/**
 * Role picker; `value` is the stored role key. Picking an Incharge shows "Also works as a designer"
 * (stored as the Incharge + Designer role of that department).
 */
function RoleSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const picked = pickerRole(value);
  const designer = alsoDesigner(value);
  return (
    <div className="flex flex-col gap-2">
      <Select value={picked} onChange={(e) => onChange(roleKeyOf(e.target.value, designer))} aria-label="Role">
        <option value="">Choose a role</option>
        {PICKER_OPTIONS.map((o) => <option key={o.key} value={o.key}>{roleOptionLabel(o.key)}</option>)}
      </Select>
      {canAlsoDesign(picked) && (
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-[var(--brand)]" checked={designer} onChange={(e) => onChange(roleKeyOf(picked, e.target.checked))} />
          <span>
            <b className="font-semibold">Also works as a designer</b>
            <span className="block text-xs text-muted">They can assign work to themselves and see it under &quot;My design work&quot;.</span>
          </span>
        </label>
      )}
    </div>
  );
}

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
    {!open && <path d="M3 3l18 18" />}
  </svg>
);

/** Password shown as stars; the eye asks the server to decrypt it (each view is logged). */
function PasswordView({ id }: { id: string }) {
  const [plain, setPlain] = useState<string | null | undefined>(undefined);
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  async function toggle() {
    if (shown) return setShown(false);
    if (plain === undefined) {
      const r = await revealStaffPassword(id);
      if (!r.ok) return setError(r.error);
      setPlain(r.data ?? null);
    }
    setShown(true);
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span data-testid="password-value" className="min-w-0 flex-1 truncate rounded-md border border-line bg-sunken px-2.5 py-2 font-mono text-sm">
          {shown ? (plain ?? "Not saved, set a new one below") : "••••••••"}
        </span>
        <button type="button" onClick={toggle} aria-label={shown ? "Hide password" : "Show password"} title={shown ? "Hide password" : "Show password"}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-line bg-surface text-muted hover:text-ink">
          <EyeIcon open={shown} />
        </button>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
    </div>
  );
}

function NewUser({ close }: { close: () => void }) {
  const { run, error, pending } = useRun();
  const [f, setF] = useState({ name: "", username: "", email: "", role: "", password: "" });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); run(() => createStaff(f), `User ${f.username} created`, close); }}>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Field label="Name"><Input value={f.name} onChange={(e) => set("name")(e.target.value)} required /></Field>
      <Field label="Username"><Input value={f.username} onChange={(e) => set("username")(e.target.value)} required autoCapitalize="none" /></Field>
      <Field label="Email" optional><Input type="email" value={f.email} onChange={(e) => set("email")(e.target.value)} /></Field>
      <Field label="Role"><RoleSelect value={f.role} onChange={set("role")} /></Field>
      <Field label="Password"><Input type="text" name="new-password" value={f.password} onChange={(e) => set("password")(e.target.value)} minLength={8} required autoComplete="off" /></Field>
      <Note>Give this username and password to the person. They log in at the staff login.</Note>
      <FormButtons label="Create user" pending={pending} />
    </form>
  );
}

function EditUser({ row, meId }: { row: StaffRow; meId: string }) {
  const { run, error, pending } = useRun();
  const [f, setF] = useState({ name: row.name, username: row.username ?? "", email: row.email ?? "", role: roleOptionOf(row.roles, row.department, row.superAdmin) });
  const [pw, setPw] = useState("");
  return (
    <>
      {error && <ErrorBox>{error}</ErrorBox>}
      <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-4 text-sm">
        <dt className="text-muted">Status</dt><dd className="m-0"><StatusPill status={row.status} /></dd>
        <dt className="text-muted">Since</dt><dd className="m-0">{new Date(row.createdAt).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" })}</dd>
      </dl>
      <Section title="Details">
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); run(() => updateStaff({ id: row.id, ...f }), "Saved"); }}>
          <Field label="Name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
          <Field label="Username"><Input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required autoCapitalize="none" /></Field>
          <Field label="Email" optional><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Role"><RoleSelect value={f.role} onChange={(role) => setF({ ...f, role })} /></Field>
          <FormButtons pending={pending} />
        </form>
      </Section>
      <Section title="Password">
        <PasswordView key={row.id + (pending ? "-saving" : "")} id={row.id} />
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => resetStaffPassword({ id: row.id, password: pw }), "Password reset", () => setPw("")); }}>
          <Input aria-label="New password" placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={8} required autoComplete="off" />
          <Button type="submit" busy={pending}>Reset</Button>
        </form>
      </Section>
      <Section title="Access">
        {row.status === "active" ? (
          <Button onClick={() => run(() => setUserStatus(row.id, "disabled"), `${row.name} disabled`)} disabled={pending}>
            Disable account{row.id === meId ? " (you)" : ""}
          </Button>
        ) : (
          <Button variant="ok" onClick={() => run(() => setUserStatus(row.id, "active"), `${row.name} enabled`)} disabled={pending}>Enable account</Button>
        )}
      </Section>
    </>
  );
}

export function UsersAdmin({ rows, meId }: { rows: StaffRow[]; meId: string }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => (r ? `${r.name} · ${roleLabel(r)}` : "New user")}
      searchText={(r) => `${r.name} ${r.username} ${r.email ?? ""} ${roleLabel(r)}`}
      newLabel="New user"
      empty="No staff yet."
      panel={(r, close) => (r ? <EditUser row={r} meId={meId} /> : <NewUser close={close} />)}
    />
  );
}
