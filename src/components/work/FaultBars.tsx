import { DEPTS } from "@/lib/domain/shortfall";
import { faultStats } from "@/lib/requests/shortfalls";

/** Prototype `.pipe` row: label, red bar, pieces. */
const Bar = ({ label, value, max }: { label: string; value: number; max: number }) => (
  <div className="grid grid-cols-[minmax(90px,160px)_minmax(0,1fr)_40px] items-center gap-2.5 py-1 text-[15px]">
    <span className="truncate">{label}</span>
    <span className="h-2 overflow-hidden rounded-full bg-sunken"><i className="block h-full rounded-full bg-bad" style={{ width: `${(value / max) * 100}%` }} /></span>
    <span className="text-right font-mono tabular-nums">{value}</span>
  </div>
);

/** Prototype `faultBars`: "Mistakes by department" and "By person", pieces all time (Admin Shortfalls page). */
export async function FaultBars() {
  const { byDept, byPerson } = await faultStats();
  const max = Math.max(1, ...Object.values(byDept));
  // Each box folds by its own heading (owner 2026-11-12: the same heading, a line under it), closed at first (owner 2026-11-17).
  return (
    <div className="grid grid-cols-1 items-start gap-2.5 min-[821px]:grid-cols-2">
      <Fold title="Mistakes by department">
        {DEPTS.map((d) => <Bar key={d} label={d} value={byDept[d]} max={max} />)}
        <span className="text-xs text-muted">Pieces, all time</span>
      </Fold>
      <Fold title="By person">
        {byPerson.length ? byPerson.map(([k, v]) => <Bar key={k} label={k} value={v} max={max} />) : <span className="text-xs text-muted">No names recorded yet.</span>}
      </Fold>
    </div>
  );
}

/** A box whose heading opens and closes it; a line under the heading while open. */
function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-lg border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 group-open:border-b group-open:border-line">
        <h3 className="m-0">{title}</h3>
        <span aria-hidden className="text-sm text-muted"><span className="group-open:hidden">▸</span><span className="hidden group-open:inline">▾</span></span>
      </summary>
      <div className="flex flex-col gap-2.5 p-4">{children}</div>
    </details>
  );
}
