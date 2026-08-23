import Link from "next/link";
import { getSummaryMetrics } from "@/lib/summary";
import type { StatusCount, LayerLatency, ErrorTypeCount } from "@/lib/summary";
import { StatCard } from "@/components/StatCard";
import { Table } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { humanizeDuration, formatPercent } from "@/lib/format";

// Halaman Ringkasan (Milestone 5.4, decisions.md Keputusan 1) - mengisi
// `/` yang sejak M5.3 sudah dilabeli "Ringkasan" di Nav.tsx. Panel agregat
// LINTAS SELURUH trace tersimpan (bukan windowed - Keputusan 11), setara
// isinya dengan panel Grafana M5.1 (Latency per Layer/Distribusi Status/
// Frekuensi error.type).
//
// force-dynamic (Milestone 5.4, decisions.md Keputusan 14, addendum M8.6):
// tanpa ini, halaman ini kandidat static render Next.js (tidak pakai
// searchParams/cookies) - datanya akan beku di nilai saat `next build`
// alih-alih real-time seperti Grafana.
export const dynamic = "force-dynamic";

export default async function Home() {
  const metrics = await getSummaryMetrics();

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Observability — Dashboard Publik</h1>
        <p className="mt-1 max-w-2xl text-slate-400">
          Trace dan span AI Chatbot RBAC Nirwana Hospitality Group (PIC 5) — isinya identik dengan
          dashboard privat Grafana, bukan versi ringkas.{" "}
          <Link href="/traces" className="text-slate-300 underline hover:text-white">
            Lihat daftar trace →
          </Link>
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-medium text-slate-200">Ringkasan</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard label="Jumlah Query" value={metrics.totalTraces} />
          <StatCard label="Tingkat Keberhasilan" value={formatPercent(metrics.successRate)} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium text-slate-200">Distribusi Status</h2>
        <Table<StatusCount>
          rows={metrics.statusDistribution}
          columns={[
            {
              key: "status",
              label: "Status",
              render: (row) => <StatusBadge status={row.status} />,
            },
            { key: "count", label: "Jumlah" },
          ]}
        />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium text-slate-200">Latency per Layer</h2>
        <Table<LayerLatency>
          rows={metrics.latencyPerLayer}
          columns={[
            { key: "layer_name", label: "Layer" },
            { key: "span_count", label: "Jumlah Span" },
            {
              key: "avg_ms",
              label: "Rata-rata",
              render: (row) => humanizeDuration(Math.round(row.avg_ms)),
            },
            {
              key: "p95_ms",
              label: "p95",
              render: (row) => humanizeDuration(Math.round(row.p95_ms)),
            },
          ]}
        />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium text-slate-200">Frekuensi error.type</h2>
        <Table<ErrorTypeCount>
          rows={metrics.errorTypeFrequency}
          columns={[
            {
              key: "error_type",
              label: "error.type",
              render: (row) => <StatusBadge status={row.error_type} />,
            },
            { key: "count", label: "Jumlah" },
          ]}
          emptyMessage="Belum ada span berstatus gagal."
        />
      </section>
    </div>
  );
}
