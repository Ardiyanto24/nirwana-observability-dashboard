import { describe, expect, it } from "vitest";
import { buildSpanTree, computeWaterfallRows, type Span, type Trace, type TraceDetail } from "./trace-tree";

function makeSpan(overrides: Partial<Span> & Pick<Span, "span_id">): Span {
  return {
    span_id: overrides.span_id,
    trace_id: "t1",
    parent_span_id: null,
    layer_name: "test_layer",
    operation_name: "chat",
    started_at: "2026-01-01T00:00:00Z",
    ended_at: "2026-01-01T00:00:01Z",
    duration_ms: 1000,
    error_type: null,
    attributes: {},
    ...overrides,
  };
}

describe("buildSpanTree", () => {
  it("menyusun span out-of-order jadi tree sesuai parent_span_id, bukan urutan array input", () => {
    // Sengaja dibalik urutannya (anak sebelum induk) - buildSpanTree TIDAK
    // boleh bergantung urutan array untuk menemukan parent (pakai Map, bukan
    // asumsi parent selalu muncul lebih dulu).
    const spans: Span[] = [
      makeSpan({ span_id: "child", parent_span_id: "root" }),
      makeSpan({ span_id: "root", parent_span_id: null }),
    ];

    const tree = buildSpanTree(spans);

    expect(tree).toHaveLength(1);
    expect(tree[0].span_id).toBe("root");
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0].span_id).toBe("child");
  });

  it("menangani struktur bercabang (satu parent, banyak anak) - kasus nyata Rewrite+Tarik Session Memory M7.7", () => {
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null }),
      makeSpan({ span_id: "rewrite", parent_span_id: "root" }),
      makeSpan({ span_id: "memory_retrieve", parent_span_id: "root" }),
    ];

    const tree = buildSpanTree(spans);

    expect(tree).toHaveLength(1);
    expect(tree[0].children.map((c) => c.span_id)).toEqual(["rewrite", "memory_retrieve"]);
  });

  it("menangani nested multi-level (cucu, bukan cuma anak langsung)", () => {
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null }),
      makeSpan({ span_id: "mid", parent_span_id: "root" }),
      makeSpan({ span_id: "leaf", parent_span_id: "mid" }),
    ];

    const tree = buildSpanTree(spans);

    expect(tree[0].children[0].span_id).toBe("mid");
    expect(tree[0].children[0].children[0].span_id).toBe("leaf");
  });

  it("memperlakukan span dengan parent_span_id yang tidak ada di list sebagai root (defensif, bukan crash)", () => {
    const spans: Span[] = [makeSpan({ span_id: "orphan", parent_span_id: "tidak-ada" })];

    const tree = buildSpanTree(spans);

    expect(tree).toHaveLength(1);
    expect(tree[0].span_id).toBe("orphan");
  });

  it("array kosong menghasilkan tree kosong", () => {
    expect(buildSpanTree([])).toEqual([]);
  });
});

function makeTrace(overrides: Partial<Trace> = {}): Trace {
  return {
    trace_id: "t1",
    session_id: "s1",
    turn_index: 1,
    started_at: "2026-01-01T00:00:00.000Z",
    ended_at: "2026-01-01T00:00:10.000Z",
    status: "berhasil",
    role_title: "General Manager",
    ...overrides,
  };
}

function makeDetail(trace: Trace, spans: Span[]): TraceDetail {
  return { trace, spans, tree: buildSpanTree(spans) };
}

describe("computeWaterfallRows", () => {
  it("menghitung offsetPct/widthPct terhadap timeline ABSOLUT trace, bukan relatif per-parent (KK1)", () => {
    // root 0-10s, anak "mid" mulai di detik ke-5 durasi 2s -> harus 50%/20%
    // dari total trace (10s), BUKAN 0%/20% seolah "mid" adalah originnya
    // sendiri.
    const trace = makeTrace({
      started_at: "2026-01-01T00:00:00.000Z",
      ended_at: "2026-01-01T00:00:10.000Z",
    });
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null, started_at: "2026-01-01T00:00:00.000Z", duration_ms: 10000 }),
      makeSpan({ span_id: "mid", parent_span_id: "root", started_at: "2026-01-01T00:00:05.000Z", duration_ms: 2000 }),
    ];

    const rows = computeWaterfallRows(makeDetail(trace, spans));
    const mid = rows.find((r) => r.span.span_id === "mid")!;

    expect(mid.offsetPct).toBeCloseTo(50, 5);
    expect(mid.widthPct).toBeCloseTo(20, 5);
  });

  it("dua span sibling (wave berbeda) mempertahankan offset absolut masing-masing, bukan direset ke 0 (kasus nyata M7.14)", () => {
    const trace = makeTrace({ started_at: "2026-01-01T00:00:00.000Z", ended_at: "2026-01-01T00:00:20.000Z" });
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null, started_at: "2026-01-01T00:00:00.000Z", duration_ms: 20000 }),
      makeSpan({ span_id: "wave1", parent_span_id: "root", started_at: "2026-01-01T00:00:02.000Z", duration_ms: 5000 }),
      makeSpan({ span_id: "wave2", parent_span_id: "root", started_at: "2026-01-01T00:00:08.000Z", duration_ms: 5000 }),
    ];

    const rows = computeWaterfallRows(makeDetail(trace, spans));
    const wave1 = rows.find((r) => r.span.span_id === "wave1")!;
    const wave2 = rows.find((r) => r.span.span_id === "wave2")!;

    expect(wave1.depth).toBe(1);
    expect(wave2.depth).toBe(1);
    expect(wave1.offsetPct).toBeCloseTo(10, 5); // 2s/20s
    expect(wave2.offsetPct).toBeCloseTo(40, 5); // 8s/20s - BUKAN 0, terpisah jelas dari wave1
    expect(wave2.offsetPct).toBeGreaterThan(wave1.offsetPct + wave1.widthPct); // genuinely tidak overlap
  });

  it("span dengan duration_ms null tidak crash, widthPct di-floor ke minimum terlihat", () => {
    const trace = makeTrace();
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null, duration_ms: 10000 }),
      makeSpan({ span_id: "unfinished", parent_span_id: "root", duration_ms: null }),
    ];

    const rows = computeWaterfallRows(makeDetail(trace, spans));
    const unfinished = rows.find((r) => r.span.span_id === "unfinished")!;

    expect(Number.isNaN(unfinished.widthPct)).toBe(false);
    expect(unfinished.widthPct).toBeGreaterThan(0);
  });

  it("melewatkan span.error_type apa adanya (tidak ditransformasi) - dasar penanda visual KK2", () => {
    const trace = makeTrace();
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null, duration_ms: 10000 }),
      makeSpan({ span_id: "denied", parent_span_id: "root", error_type: "ditolak_otorisasi" }),
    ];

    const rows = computeWaterfallRows(makeDetail(trace, spans));
    const denied = rows.find((r) => r.span.span_id === "denied")!;

    expect(denied.span.error_type).toBe("ditolak_otorisasi");
  });

  it("urutan baris mengikuti DFS pre-order (induk sebelum seluruh anaknya, sebelum sibling berikutnya)", () => {
    const trace = makeTrace();
    const spans: Span[] = [
      makeSpan({ span_id: "root", parent_span_id: null }),
      makeSpan({ span_id: "a", parent_span_id: "root" }),
      makeSpan({ span_id: "a1", parent_span_id: "a" }),
      makeSpan({ span_id: "b", parent_span_id: "root" }),
    ];

    const rows = computeWaterfallRows(makeDetail(trace, spans));

    expect(rows.map((r) => r.span.span_id)).toEqual(["root", "a", "a1", "b"]);
  });
});
