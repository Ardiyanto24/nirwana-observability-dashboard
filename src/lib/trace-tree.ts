// Tipe + buildSpanTree() - Milestone 5.2, decisions.md Keputusan 6.
//
// Dipisah dari traces.ts (yang butuh koneksi DB via db.ts) supaya fungsi
// MURNI (tanpa I/O) di sini bisa diuji terisolasi (traces.test.ts) tanpa
// memicu import "server-only"/db.ts sama sekali - lihat logs.md Checkpoint 5.

export type Trace = {
  trace_id: string;
  session_id: string;
  turn_index: number;
  started_at: string;
  ended_at: string | null;
  status: string | null;
  role_title: string | null;
};

export type Span = {
  span_id: string;
  trace_id: string;
  parent_span_id: string | null;
  layer_name: string;
  operation_name: string | null;
  started_at: string;
  ended_at: string | null;
  duration_ms: number | null;
  error_type: string | null;
  attributes: Record<string, unknown>;
};

export type SpanNode = Span & { children: SpanNode[] };

export type TraceDetail = {
  trace: Trace;
  spans: Span[];
  tree: SpanNode[];
};

/**
 * Susun flat list span jadi tree bersarang by parent_span_id - span akar
 * (parent_span_id null, atau parent tidak ditemukan dalam list ini) jadi
 * elemen top-level. Urutan anak per node mengikuti urutan kemunculan di
 * `spans` (diasumsikan sudah terurut started_at oleh caller, konsisten
 * ORDER BY di getTraceWithSpans) - fungsi ini sendiri TIDAK mengurutkan
 * ulang, murni mengelompokkan.
 */
export function buildSpanTree(spans: Span[]): SpanNode[] {
  const nodes = new Map<string, SpanNode>();
  for (const span of spans) {
    nodes.set(span.span_id, { ...span, children: [] });
  }

  const roots: SpanNode[] = [];
  for (const span of spans) {
    const node = nodes.get(span.span_id)!;
    const parent = span.parent_span_id ? nodes.get(span.parent_span_id) : undefined;
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}
