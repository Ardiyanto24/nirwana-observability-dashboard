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

export type TraceListFilters = {
  status?: string;
  role_title?: string;
  session_id?: string;
};

/**
 * Daftar trace, terbaru dulu, dengan filter opsional (Milestone 5.3,
 * decisions.md Keputusan 5) - filter diterapkan di SISI SQL (fragment
 * dinamis, bukan fetch-semua-lalu-filter-JS), konsisten filosofi
 * getTraceWithSpans() (push logic ke DB).
 */
export async function listTraces(filters?: TraceListFilters): Promise<Trace[]> {
  return sql<Trace[]>`
    SELECT * FROM traces
    WHERE 1=1
      ${filters?.status ? sql`AND status = ${filters.status}` : sql``}
      ${filters?.role_title ? sql`AND role_title = ${filters.role_title}` : sql``}
      ${filters?.session_id ? sql`AND session_id = ${filters.session_id}` : sql``}
    ORDER BY started_at DESC
  `;
}
