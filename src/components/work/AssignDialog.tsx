"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { assignArticles, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Select, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { itemTitle, NET_ERROR } from "@/lib/domain/request";
import { SendIcon } from "./QuickForward";

type Person = StaffDetail["designers"][number];
const TEAMS = [{ dept: "mockup", label: "Mockup team" }, { dept: "filing", label: "Filing team" }] as const;
const teamOf = (x: { dept?: string | null }) => (x.dept === "filing" ? "filing" : "mockup");
/** A name without the server's " (me)" mark. */
export const plainName = (name: string) => name.replace(/ \(me\)$/, "");

/**
 * Every staff dropdown lists people the same way (owner 2026-11-13): by team (Mockup team, Filing team), the team's
 * Incharge first, then A-Z; your own name says "(you)". Only the teams in `list` show (orders: the filing team only;
 * mockups: both, filing designers can make mockups but mockup designers do not make order files). `incharge` adds the
 * "incharge" choice (the Incharge's queue) at the top of that team; `current` is disabled "(now)", `madeBy` says
 * "made it".
 */
export function DesignerOptions({ list, current, madeBy, incharge }: {
  list: Person[]; current?: string | null; madeBy?: string | null;
  incharge?: { dept: "mockup" | "filing"; name?: string | null; note?: string };
}) {
  const opt = (x: Person) => (
    <option key={x.id} value={x.id} disabled={x.id === current}>
      {plainName(x.name)}{x.incharge ? " · Incharge" : ""}{x.name.endsWith(" (me)") ? " (you)" : ""}{x.id === madeBy ? " · made it" : ""}{x.id === current ? " (now)" : ""}
    </option>
  );
  return (
    <>
      {TEAMS.map((t) => {
        const rows = list.filter((x) => teamOf(x) === t.dept)
          .sort((a, b) => Number(!!b.incharge) - Number(!!a.incharge) || plainName(a.name).localeCompare(plainName(b.name)));
        const top = incharge?.dept === t.dept;
        if (!rows.length && !top) return null;
        return (
          <optgroup key={t.dept} label={t.label}>
            {top && <option value="incharge">{incharge.name ? `${incharge.name} · Incharge` : `${t.label.replace(" team", "")} Incharge`}{incharge.note ?? ""}</option>}
            {rows.map(opt)}
          </optgroup>
        );
      })}
    </>
  );
}

/**
 * "Assign to…" for one or more articles (owner 2026-10-28): pick a designer and write an optional note; the note shows
 * in that designer's chat tagged with each article. Also changes the designer of an article still being made.
 */
export function AssignDialog({ d, itemIds, onClose, onDone }: { d: StaffDetail; itemIds: string[]; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const items = d.r.items.filter((i) => itemIds.includes(i.id));
  // Changing the designer of one article: start on someone else.
  const current = items.length === 1 ? items[0].designerId : null;
  // Admin (owner 2026-11-03): a new article goes to the Mockup Incharge by default, or straight to a designer.
  const toIncharge = d.role === "admin" && items.every((i) => i.stage === "admin");
  const [designer, setDesigner] = useState(toIncharge ? "incharge" : d.designers.find((x) => x.id !== current)?.id ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const toName = designer === "incharge" ? "Mockup Incharge" : d.designers.find((x) => x.id === designer)?.name.replace(/ \(me\)$/, "") ?? "designer";

  async function send() {
    setBusy(true); setError("");
    const res = await assignArticles({ code: d.r.code, itemIds, designerId: designer, note }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(items.length > 1 ? `${items.length} articles assigned to ${toName}` : `Assigned to ${toName}`);
    onClose();
    onDone();
  }

  return (
    <Dialog title={current ? "Change designer" : items.length > 1 ? `Assign ${items.length} articles` : toIncharge ? "Assign to…" : "Assign to designer"} onClose={onClose}>
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
          {items.map((it) => (
            <li key={it.id} className="rounded-md bg-sunken px-2.5 py-1.5">
              <b>Article {d.r.items.indexOf(it) + 1}</b> · {itemTitle(d.r.items, it.id)}
              {it.designerId && <span className="text-xs text-muted"> · now with {d.r.team.find((t) => t.id === it.designerId)?.name ?? "a designer"}</span>}
            </li>
          ))}
        </ul>
        <Field label="To">
          <Select value={designer} onChange={(e) => setDesigner(e.target.value)}>
            {d.designers.length === 0 && !toIncharge && <option value="">No designers yet</option>}
            <DesignerOptions list={d.designers} current={current} incharge={toIncharge ? { dept: "mockup", name: d.incharges?.mockup } : undefined} />
          </Select>
        </Field>
        <Field label="Note (optional)">
          <Textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder={designer === "incharge" ? "Instructions for the incharge." : "What should the designer do? It shows in their chat with this article."} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          {/* Same as the top "Assign To..." (owner 2026-11-07): theme colour (every role), the send icon, "Assign to <name>". */}
          <Button variant="primary" spinner={false} busy={busy} disabled={!designer} onClick={() => void send()}><SendIcon /> Assign to {toName}</Button>
        </div>
    </Dialog>
  );
}

/**
 * Who a ↩ back goes to (owner 2026-11-12): the designer who made it is chosen, every filing designer is in the list.
 * Nothing when the viewer has no designer list.
 */
export function BackDesigner({ d, value, onChange }: { d: StaffDetail; value: string; onChange: (id: string) => void }) {
  if (!d.designers.length) return null;
  return (
    <Field label="Send back to">
      <Select aria-label="Send back to" value={value} onChange={(e) => onChange(e.target.value)}>
        <DesignerOptions list={d.designers} madeBy={d.r.designerId} />
      </Select>
    </Field>
  );
}

/** The designer a ↩ back goes to by default: the one who made it. */
export const madeBy = (d: StaffDetail) => d.r.designerId ?? d.designers[0]?.id ?? "";
