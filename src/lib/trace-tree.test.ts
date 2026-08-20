import { describe, expect, it } from "vitest";
import { buildSpanTree, type Span } from "./trace-tree";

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
