"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCustomerAccount, sendCustomerInvite, setUserStatus } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { Callout, ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import { useToast } from "@/components/ui/Toast";
import { customerState, INVITE_DAYS } from "@/lib/domain/invite";
import { FormButtons } from "./CatalogForms";
import { Box } from "@/components/ui/Layout";
import type { CustomerDetail, CustomerRow } from "@/lib/admin/queries";
import { CUSTOMER_TABS, type CustomerTab } from "@/lib/domain/nav";
import { AdminList, Section, useRun } from "./AdminList";
import { StatusPill } from "./UsersAdmin";

const day = (d: Date | string) => new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" });

/** Invited (no password set yet), Active or Disabled. */
const AccountPill = ({ methods, status }: { methods: string[]; status: "active" | "disabled" }) => {
  const st = customerState(methods, status);
  return st === "invited" ? <Pill tone="prog">Invited</Pill> : <StatusPill status={status} />;
};

const COLUMNS: Column<CustomerRow>[] = [
  // S.No counts the rows (owner 2026-11-14); AdminList fills it in.
  { key: "sno", header: "S.No", cell: () => null, className: "w-14 tabular-nums" },
  { key: "club", header: "Customer", cell: (r) => r.clubName ?? "(profile not completed)" },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "phone", header: "Phone", cell: (r) => r.phone ?? "—", className: "font-mono" },
  { key: "requests", header: "Requests", cell: () => 0, className: "tabular-nums" },
  { key: "status", header: "Status", cell: (r) => <AccountPill methods={r.methods} status={r.status} /> },
  { key: "joined", header: "Joined", cell: (r) => day(r.createdAt) },
];

/** Customers list; a row opens that customer's own page (details, size charts, mockup pattern, pattern, price list, terms). */
export function CustomersAdmin({ rows }: { rows: CustomerRow[] }) {
  const router = useRouter();
  return (
    <AdminList searchLabel="Search customer"
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => (r ? r.clubName ?? r.email : "Add customer")}
      searchText={(r) => `${r.clubName ?? ""} ${r.email} ${r.phone ?? ""}`}
      empty="No customers yet."
      newLabel="Add customer"
      panel={() => <NewCustomer />}
      onOpen={(r) => r.customerId && router.push(`/app/administration/customers/${r.customerId}/details`)}
    />
  );
}

/** After an invite: emailed or not, and the link to copy (for WhatsApp, or when the email did not go). */
function InviteResult({ url, emailed, email }: { url: string; emailed: boolean; email: string }) {
  const toast = useToast();
  const copy = () => navigator.clipboard.writeText(url).then(() => toast("Link copied"), () => toast("Could not copy: select the link and copy it"));
  return (
    <div className="flex flex-col gap-2">
      {emailed
        ? <Callout>Invite emailed to {email}. The link works once and lasts {INVITE_DAYS} days.</Callout>
        : <ErrorBox>The email could not be sent. Copy the link below and send it to the customer on WhatsApp.</ErrorBox>}
      <div className="flex gap-2">
        <Input readOnly value={url} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
        <Button onClick={copy}>Copy link</Button>
      </div>
    </div>
  );
}

/**
 * Admin adds a customer (owner 2026-12-11: invite-only portal): club, contact, email and phone. Only added: the
 * invite goes later with "Send invite" on their Details, once email is set up.
 */
function NewCustomer() {
  const router = useRouter();
  const { run, error, pending } = useRun();
  const [f, setF] = useState({ clubName: "", contactName: "", email: "", phone: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault();
      run(() => createCustomerAccount(f), `${f.clubName} added`, (d) => d && router.push(`/app/administration/customers/${d.customerId}/details`));
    }}>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Field label="Club / company name"><Input value={f.clubName} onChange={set("clubName")} required maxLength={120} autoComplete="off" /></Field>
      <Field label="Contact person"><Input value={f.contactName} onChange={set("contactName")} required maxLength={120} autoComplete="off" /></Field>
      <Field label="Email"><Input type="email" value={f.email} onChange={set("email")} required autoComplete="off" /></Field>
      <Field label="Phone / WhatsApp"><Input type="tel" value={f.phone} onChange={set("phone")} required placeholder="03xx xxxxxxx or +country code" autoComplete="off" /></Field>
      <Note>The customer is only added. Send them their login link with &quot;Send invite&quot; on their page.</Note>
      <FormButtons label="Add customer" pending={pending} />
    </form>
  );
}

/** On an invited customer's Details: they have not set a password yet; send a new link (the old one stops working). */
function InviteSection({ userId, email }: { userId: string; email: string }) {
  const { run, error, pending } = useRun();
  const [sent, setSent] = useState<{ url: string; emailed: boolean } | null>(null);
  return (
    <Section title="Invite">
      <Note>This customer has not set a password yet. &quot;Send invite&quot; emails them a link to choose one ({INVITE_DAYS} days, works once) and shows it here to copy for WhatsApp. A new invite makes the old link stop working.</Note>
      {error && <ErrorBox>{error}</ErrorBox>}
      {sent && <InviteResult url={sent.url} emailed={sent.emailed} email={email} />}
      <div><Button busy={pending} onClick={() => run(() => sendCustomerInvite(userId), undefined, (d) => d && setSent(d))}>{sent ? "Send a new invite" : "Send invite"}</Button></div>
    </Section>
  );
}

/** Prototype `.ptabs` for one customer's page. */
export function CustomerTabs({ customerId, active }: { customerId: string; active: CustomerTab }) {
  return (
    <nav aria-label="Customer" className="flex gap-0.5 overflow-x-auto border-b border-line">
      {CUSTOMER_TABS.map((t) => {
        const on = t.tab === active;
        return (
          <Link key={t.tab} href={`/app/administration/customers/${customerId}/${t.tab}`} aria-current={on ? "page" : undefined}
            className={`border-b-[3px] px-3.5 py-2.5 text-sm whitespace-nowrap ${on ? "border-brand font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Details tab: login info, disable/enable, history. */
export function CustomerDetails({ c }: { c: CustomerDetail; }) {
  const { run, error, pending } = useRun();
  return (
    <Box className="w-full !rounded-none">
      {error && <ErrorBox>{error}</ErrorBox>}
      <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-4 text-sm">
        <dt className="text-muted">Customer</dt><dd className="m-0">{c.clubName}</dd>
        <dt className="text-muted">Email</dt><dd className="m-0">{c.email}{c.verified ? "" : " (not verified)"}</dd>
        <dt className="text-muted">Phone</dt><dd className="m-0 font-mono">{c.phone}</dd>
        <dt className="text-muted">Joined</dt><dd className="m-0">{day(c.createdAt)}</dd>
        <dt className="text-muted">Status</dt><dd className="m-0"><AccountPill methods={c.methods} status={c.status} /></dd>
      </dl>
      {customerState(c.methods, c.status) === "invited" && <InviteSection userId={c.userId} email={c.email} />}
      <Section title="Access">
        {c.status === "active"
          ? <Button onClick={() => run(() => setUserStatus(c.userId, "disabled"), "Customer disabled")} disabled={pending}>Disable account</Button>
          : <Button variant="ok" onClick={() => run(() => setUserStatus(c.userId, "active"), "Customer enabled")} disabled={pending}>Enable account</Button>}
        <Note>Size charts, mockup patterns, patterns, price list and terms for this customer are in the tabs above.</Note>
      </Section>
    </Box>
  );
}
