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

export type WaterfallRow = {
  span: Span;
  depth: number;
  /** Posisi mulai bar, persen terhadap durasi total TRACE (timeline absolut). */
  offsetPct: number;
  /** Lebar bar, persen terhadap durasi total trace - floor MIN_VISIBLE_WIDTH_PCT
   *  supaya span sangat pendek (<1ms) tetap terlihat/bisa di-hover (Milestone
   *  5.3, decisions.md trade-off sadar, mirror pola Jaeger/DevTools Network). */
  widthPct: number;
};

const MIN_VISIBLE_WIDTH_PCT = 0.5;

/**
 * Susun TraceDetail jadi baris-baris waterfall siap render - DFS pre-order
 * atas `tree` (Milestone 5.3, decisions.md Keputusan 3), posisi/lebar
 * dihitung terhadap timeline ABSOLUT trace (t0/totalMs SAMA untuk seluruh
 * span, Keputusan 2) supaya span di kedalaman berbeda tetap bisa
 * dibandingkan visual (syarat literal KK1).
 */
export function computeWaterfallRows(detail: TraceDetail): WaterfallRow[] {
  const t0 = new Date(detail.trace.started_at).getTime();

  const spanEnds = detail.spans.map(
    (span) => new Date(span.started_at).getTime() + (span.duration_ms ?? 0),
  );
  const traceEnd = detail.trace.ended_at ? new Date(detail.trace.ended_at).getTime() : t0;
  const t1 = Math.max(traceEnd, t0, ...spanEnds);
  const totalMs = Math.max(t1 - t0, 1);

  const rows: WaterfallRow[] = [];

  function visit(node: SpanNode, depth: number) {
    const startedAt = new Date(node.started_at).getTime();
    const offsetPct = ((startedAt - t0) / totalMs) * 100;
    const rawWidthPct = ((node.duration_ms ?? 0) / totalMs) * 100;
    rows.push({ span: node, depth, offsetPct, widthPct: Math.max(rawWidthPct, MIN_VISIBLE_WIDTH_PCT) });
    for (const child of node.children) {
      visit(child, depth + 1);
    }
  }

  for (const root of detail.tree) {
    visit(root, 0);
  }

  return rows;
}
