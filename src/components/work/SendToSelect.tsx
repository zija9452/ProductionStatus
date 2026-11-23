"use client";

import { Select } from "@/components/ui/Field";

/** One person of the filing team who can get the files: a Checker, the Incharge, or a designer to check. */
export type CheckPerson = { id: string; name: string; role: "checker" | "designer" | "incharge" };

/**
 * "Send to" for a designer's files (owner 2026-11-07, one list everywhere since 2026-11-21): the Checker first, then
 * the filing team — the Incharge (no check) and each designer (to check). Values: "checker", "incharge" or a designer's
 * id. Used by an order's Upload & submit and by a shortfall / confirmation entry's.
 */
export function SendToSelect({ id, team, value, onChange, disabled, inchargeName, className = "w-full" }: {
  id: string; team: CheckPerson[]; value: string; onChange: (v: string) => void; disabled?: boolean;
  /** The Incharge's name when the team list leaves them out. */
  inchargeName?: string | null; className?: string;
}) {
  const checkers = team.filter((x) => x.role === "checker").map((x) => x.name);
  const inchName = inchargeName ?? team.find((x) => x.role === "incharge")?.name;
  return (
    <Select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={className}>
      {/* Same look as every staff dropdown (owner 2026-11-13): the Checker first, then the filing team. */}
      <option value="checker">{checkers.length ? `${checkers.join(", ")} · ` : ""}Checker</option>
      <optgroup label="Filing team">
        <option value="incharge">{inchName ? `${inchName} · ` : ""}Incharge (no check)</option>
        {team.filter((x) => x.role === "designer").sort((a, b) => a.name.localeCompare(b.name))
          .map((x) => <option key={x.id} value={x.id}>{x.name} (to check)</option>)}
      </optgroup>
    </Select>
  );
}

/** The name shown on the Send button for a Send to value. */
export const sendToName = (team: CheckPerson[], value: string) =>
  value === "checker" ? "Checker" : value === "incharge" ? "Incharge" : team.find((x) => x.id === value)?.name ?? "";
