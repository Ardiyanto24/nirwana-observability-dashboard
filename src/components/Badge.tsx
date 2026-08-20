// Badge status kecil, reusable (Milestone 5.3) - dipakai di kolom status
// halaman daftar trace, konvensi tone diilhami nirwana-database/web
// (neutral/good/warn/bad), disesuaikan taksonomi status project ini sendiri
// (berhasil/sebagian/ditolak_otorisasi/gagal_teknis/terblokir_ketergantungan).
const TONE_BY_STATUS: Record<string, string> = {
  berhasil: "bg-emerald-950 text-emerald-300 border-emerald-800",
  sebagian: "bg-amber-950 text-amber-300 border-amber-800",
  ditolak_otorisasi: "bg-red-950 text-red-300 border-red-800",
  gagal_teknis: "bg-red-950 text-red-300 border-red-800",
  terblokir_ketergantungan: "bg-amber-950 text-amber-300 border-amber-800",
};

const DEFAULT_TONE = "bg-slate-800 text-slate-300 border-slate-700";

export function StatusBadge({ status }: { status: string | null }) {
  const label = status ?? "(tidak ada)";
  const tone = status ? (TONE_BY_STATUS[status] ?? DEFAULT_TONE) : DEFAULT_TONE;
  return (
    <span className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${tone}`}>
      {label}
    </span>
  );
}
