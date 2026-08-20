import type { ReactNode } from "react";

// Kartu angka besar, reusable (Milestone 5.4, decisions.md Keputusan 9) -
// struktur ditiru dari nirwana-database/web/src/components/ui.tsx StatCard
// (preseden halaman hampir identik: warehouse/chatbot-performance/page.tsx),
// warna Tailwind dasar (slate-800/900) sudah konsisten dipakai dashboard/
// sendiri (Nav.tsx/WaterfallRow.tsx), tidak perlu penyesuaian.
const TONE_CLASS = {
  neutral: "text-slate-100",
  good: "text-emerald-400",
  warn: "text-amber-400",
  bad: "text-red-400",
} as const;

export function StatCard({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  tone?: keyof typeof TONE_CLASS;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
      <div className="text-sm text-slate-400">{label}</div>
      <div className={`mt-1 text-3xl font-semibold ${TONE_CLASS[tone]}`}>{value}</div>
    </div>
  );
}
