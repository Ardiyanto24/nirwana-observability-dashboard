import "server-only";
import { sql } from "@/lib/db";
import { buildSpanTree, type Trace, type Span, type TraceDetail } from "@/lib/trace-tree";

export type { Trace, Span, SpanNode, TraceDetail } from "@/lib/trace-tree";
export { buildSpanTree } from "@/lib/trace-tree";

/**
 * Ambil satu trace lengkap beserta seluruh span anaknya (Milestone 5.2 KK1),
 * dalam bentuk siap pakai komponen tampilan tanpa transformasi tambahan
 * (KK2) - `spans` flat terurut waktu DAN `tree` bersarang by parent_span_id
 * sekaligus disediakan (decisions.md Keputusan 6).
 *
 * Dua query paralel, BUKAN satu JOIN (Keputusan 5) - menghindari duplikasi
 * kolom traces di tiap baris span dan logic pisah-kelompok tambahan di JS.
 */
export async function getTraceWithSpans(traceId: string): Promise<TraceDetail | null> {
  const [traceRows, spanRows] = await Promise.all([
    sql<Trace[]>`SELECT * FROM traces WHERE trace_id = ${traceId}`,
    sql<Span[]>`SELECT * FROM spans WHERE trace_id = ${traceId} ORDER BY started_at ASC`,
  ]);

  if (traceRows.length === 0) {
    return null;
  }

  return {
    trace: traceRows[0],
    spans: spanRows,
    tree: buildSpanTree(spanRows),
  };
}
