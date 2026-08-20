import { notFound } from "next/navigation";
import Link from "next/link";
import { getTraceWithSpans } from "@/lib/traces";
import { Waterfall } from "@/components/Waterfall";
import { StatusBadge } from "@/components/Badge";

// Halaman detail trace - waterfall visual (Milestone 5.3), menggantikan
// dashboard/src/app/debug/trace/[traceId]/page.tsx (M5.2, JSON mentah),
// sesuai janji "digantikan begitu M5.3 membangun tampilan sungguhan"
// (decisions.md M5.2 Keputusan 8, M5.3 Keputusan 7).
export default async function TraceDetailPage({
  params,
}: {
  params: Promise<{ traceId: string }>;
}) {
  const { traceId } = await params;
  const detail = await getTraceWithSpans(traceId);

  if (!detail) {
    notFound();
  }

  const { trace } = detail;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/traces" className="text-sm text-slate-400 hover:text-slate-200">
          ← Daftar Trace
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-100">{trace.trace_id}</h1>
        <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-400">
          <div>
            <dt className="inline text-slate-500">Session:</dt> <dd className="inline">{trace.session_id}</dd>
          </div>
          <div>
            <dt className="inline text-slate-500">Turn:</dt> <dd className="inline">{trace.turn_index}</dd>
          </div>
          <div>
            <dt className="inline text-slate-500">Role:</dt> <dd className="inline">{trace.role_title ?? "—"}</dd>
          </div>
          <div>
            <dt className="inline text-slate-500">Status:</dt>{" "}
            <dd className="inline">
              <StatusBadge status={trace.status} />
            </dd>
          </div>
        </dl>
      </div>

      <Waterfall detail={detail} />
    </div>
  );
}
