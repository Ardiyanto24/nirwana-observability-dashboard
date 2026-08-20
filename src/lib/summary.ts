import "server-only";
import { sql } from "@/lib/db";

// Query agregat LINTAS-trace (Milestone 5.4, decisions.md Keputusan 7) -
// dipisah dari traces.ts yang query PER-trace. Seluruh angka SQL di-cast
// eksplisit (::int / ::float8) supaya tipe JS yang dikembalikan `postgres`
// predictable (COUNT(*) mentah bertipe bigint/int8 - beberapa driver
// mengembalikannya sebagai string demi keamanan presisi 64-bit; cast ke
// int4/float8 menghindari ambiguitas itu tanpa bergantung perilaku default
// library yang tidak didokumentasikan eksplisit di sini).
//
// TIDAK dibatasi jendela waktu (decisions.md Keputusan 11) - konsisten
// sifat panel Grafana M5.1 rujukan kesetaraan (query counter Prometheus
// instant, efektif kumulatif sejak awal, bukan windowed).

export type StatusCount = { status: string | null; count: number };
export type LayerLatency = { layer_name: string; span_count: number; avg_ms: number; p95_ms: number };
export type ErrorTypeCount = { error_type: string; count: number };

export type SummaryMetrics = {
  statusDistribution: StatusCount[];
  latencyPerLayer: LayerLatency[];
  errorTypeFrequency: ErrorTypeCount[];
  totalTraces: number;
  successRate: number;
};

export async function getStatusDistribution(): Promise<StatusCount[]> {
  return sql<StatusCount[]>`
    SELECT status, COUNT(*)::int AS count
    FROM traces
    GROUP BY status
    ORDER BY count DESC
  `;
}

/**
 * Latency rata-rata+p95 per layer (Milestone 5.4, decisions.md Keputusan
 * 4-5) - dikelompokkan `layer_name` saja (bukan dimensi ganda ala Grafana),
 * persentil pakai PERCENTILE_CONT Postgres native (eksak, bukan aproksimasi
 * histogram bucket).
 */
export async function getLatencyPerLayer(): Promise<LayerLatency[]> {
  return sql<LayerLatency[]>`
    SELECT
      layer_name,
      COUNT(*)::int AS span_count,
      AVG(duration_ms)::float8 AS avg_ms,
      PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY duration_ms) AS p95_ms
    FROM spans
    WHERE duration_ms IS NOT NULL
    GROUP BY layer_name
    ORDER BY p95_ms DESC
  `;
}

export async function getErrorTypeFrequency(): Promise<ErrorTypeCount[]> {
  return sql<ErrorTypeCount[]>`
    SELECT error_type, COUNT(*)::int AS count
    FROM spans
    WHERE error_type IS NOT NULL
    GROUP BY error_type
    ORDER BY count DESC
  `;
}

/**
 * Jumlah query (=jumlah trace/turn, decisions.md Keputusan 2) dan tingkat
 * keberhasilan DIHITUNG dari statusDistribution yang sama (Keputusan 6) -
 * satu sumber kebenaran, bukan query COUNT terpisah. Fungsi murni, testable
 * tanpa DB.
 */
export function computeOverallStats(statusDistribution: StatusCount[]): {
  totalTraces: number;
  successRate: number;
} {
  const totalTraces = statusDistribution.reduce((sum, row) => sum + row.count, 0);
  const berhasilCount = statusDistribution.find((row) => row.status === "berhasil")?.count ?? 0;
  const successRate = totalTraces === 0 ? 0 : berhasilCount / totalTraces;
  return { totalTraces, successRate };
}

export async function getSummaryMetrics(): Promise<SummaryMetrics> {
  const [statusDistribution, latencyPerLayer, errorTypeFrequency] = await Promise.all([
    getStatusDistribution(),
    getLatencyPerLayer(),
    getErrorTypeFrequency(),
  ]);

  const { totalTraces, successRate } = computeOverallStats(statusDistribution);

  return { statusDistribution, latencyPerLayer, errorTypeFrequency, totalTraces, successRate };
}
