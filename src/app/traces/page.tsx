import Link from "next/link";
import { listTraces } from "@/lib/traces";
import { StatusBadge } from "@/components/Badge";

// Halaman daftar trace, bisa disaring (Milestone 5.3, decisions.md
// Keputusan 6) - <form method="GET"> native + searchParams Server
// Component, nol client-side state/JavaScript tambahan.
export default async function TracesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; role_title?: string; session_id?: string }>;
}) {
  const filters = await searchParams;
  const traces = await listTraces(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Daftar Trace</h1>
        <p className="text-slate-400">Satu baris per turn percakapan.</p>
      </div>

      <form method="GET" className="flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Status</span>
          <input
            type="text"
            name="status"
            defaultValue={filters.status ?? ""}
            placeholder="mis. berhasil"
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Role</span>
          <input
            type="text"
            name="role_title"
            defaultValue={filters.role_title ?? ""}
            placeholder="mis. General Manager"
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Session ID</span>
          <input
            type="text"
            name="session_id"
            defaultValue={filters.session_id ?? ""}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
          />
        </label>
        <button
          type="submit"
          className="rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-slate-100 hover:bg-slate-700"
        >
          Saring
        </button>
        {(filters.status || filters.role_title || filters.session_id) && (
          <Link href="/traces" className="text-slate-400 underline hover:text-slate-200">
            Reset
          </Link>
        )}
      </form>

      {traces.length === 0 ? (
        <p className="text-slate-500">Tidak ada trace yang cocok.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-left text-slate-400">
              <th className="py-2 pr-4">Trace ID</th>
              <th className="py-2 pr-4">Session</th>
              <th className="py-2 pr-4">Turn</th>
              <th className="py-2 pr-4">Mulai</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Role</th>
            </tr>
          </thead>
          <tbody>
            {traces.map((trace) => (
              <tr key={trace.trace_id} className="border-b border-slate-900">
                <td className="py-2 pr-4">
                  <Link href={`/traces/${trace.trace_id}`} className="text-sky-400 hover:underline">
                    {trace.trace_id}
                  </Link>
                </td>
                <td className="py-2 pr-4 text-slate-300">{trace.session_id}</td>
                <td className="py-2 pr-4 text-slate-300">{trace.turn_index}</td>
                <td className="py-2 pr-4 text-slate-300">{new Date(trace.started_at).toLocaleString("id-ID")}</td>
                <td className="py-2 pr-4">
                  <StatusBadge status={trace.status} />
                </td>
                <td className="py-2 pr-4 text-slate-300">{trace.role_title ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
