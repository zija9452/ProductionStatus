import type { SizeChart } from "@/lib/domain/products";

/** Read-only size chart table, for customers and staff. */
export function SizeChartTable({ chart, caption }: { chart: SizeChart; caption?: string }) {
  const th = "border-b border-line px-2.5 py-1.5 text-left text-xs font-bold uppercase whitespace-nowrap";
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full border-collapse text-[13px]">
        {caption && <caption className="px-2.5 py-1.5 text-left text-xs text-muted">{caption}</caption>}
        <thead><tr><th className={th}>Size</th>{chart.columns.map((c) => <th key={c} className={th}>{c} ({chart.unit})</th>)}</tr></thead>
        <tbody>{chart.rows.map((r) => (
          <tr key={r.size}>
            <td className="border-b border-line px-2.5 py-1.5 font-semibold">{r.size}</td>
            {r.values.map((v, j) => <td key={j} className="border-b border-line px-2.5 py-1.5 tabular-nums">{v || "–"}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
