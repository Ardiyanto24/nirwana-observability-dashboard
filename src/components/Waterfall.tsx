import { computeWaterfallRows, type TraceDetail } from "@/lib/trace-tree";
import { WaterfallRow } from "@/components/WaterfallRow";

// Tampilan waterfall trace (Milestone 5.3) - meniru bentuk panel Grafana
// "Detail Trace/Waterfall" M5.1 sebagai rujukan kesetaraan visual. Plain
// CSS Grid + Tailwind, tanpa library chart (decisions.md Keputusan 1).
export function Waterfall({ detail }: { detail: TraceDetail }) {
  const rows = computeWaterfallRows(detail);

  return (
    <div>
      <div className="grid grid-cols-[minmax(220px,26%)_1fr] gap-3 border-b border-slate-700 pb-2 text-xs font-medium text-slate-500">
        <div>Layer / Operasi</div>
        <div>Timeline ({rows.length} span)</div>
      </div>
      <div>
        {rows.map((row) => (
          <WaterfallRow key={row.span.span_id} row={row} />
        ))}
      </div>
    </div>
  );
}
