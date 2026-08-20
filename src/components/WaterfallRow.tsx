import type { WaterfallRow as WaterfallRowData } from "@/lib/trace-tree";

function humanizeDuration(ms: number | null): string {
  if (ms === null) return "?";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

// Satu baris waterfall, murni presentasional (Milestone 5.3, decisions.md
// Keputusan 3) - tidak tahu apa-apa soal tree/rekursi, itu sudah dituntaskan
// computeWaterfallRows(). Penanda span gagal pakai 3 sinyal independen
// (Keputusan 4): warna + border-dashed + teks error_type eksplisit -
// bukan cuma warna, supaya colorblind-safe dan jenis kegagalan tetap
// terbaca.
export function WaterfallRow({ row }: { row: WaterfallRowData }) {
  const { span, depth, offsetPct, widthPct } = row;
  const hasError = span.error_type !== null;

  return (
    <div className="grid grid-cols-[minmax(220px,26%)_1fr] items-center gap-3 border-b border-slate-900 py-1.5 text-sm">
      <div
        style={{ paddingLeft: depth * 16 }}
        className="flex items-center gap-2 truncate text-slate-300"
        title={`${span.layer_name} / ${span.operation_name ?? "?"}`}
      >
        {hasError && <span aria-hidden className="text-red-400">✕</span>}
        <span className="truncate">{span.operation_name ?? span.layer_name}</span>
        <span className="shrink-0 text-xs text-slate-500">{span.layer_name}</span>
        {hasError && (
          <span className="shrink-0 rounded border border-red-800 bg-red-950 px-1.5 py-0.5 text-[10px] font-medium text-red-300">
            {span.error_type}
          </span>
        )}
      </div>

      <div className="relative h-5 rounded bg-slate-900/60">
        <div
          className={
            hasError
              ? "absolute h-full rounded border-2 border-dashed border-red-500 bg-red-900/60"
              : "absolute h-full rounded bg-sky-700"
          }
          style={{ left: `${offsetPct}%`, width: `${widthPct}%` }}
          title={`${humanizeDuration(span.duration_ms)}${hasError ? ` — ${span.error_type}` : ""}`}
        />
        <span className="absolute left-1 top-0 text-[10px] leading-5 text-slate-500">
          {humanizeDuration(span.duration_ms)}
        </span>
      </div>
    </div>
  );
}
