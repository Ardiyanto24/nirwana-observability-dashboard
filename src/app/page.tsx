import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-100">Observability — Dashboard Publik</h1>
      <p className="max-w-2xl text-slate-400">
        Dashboard ini menampilkan trace dan span dari AI Chatbot RBAC Nirwana Hospitality Group
        (PIC 5) — isinya identik dengan dashboard privat Grafana, bukan versi ringkas.
      </p>
      <Link
        href="/traces"
        className="inline-block rounded border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:border-slate-500 hover:text-white"
      >
        Lihat daftar trace →
      </Link>
    </div>
  );
}
