import type { ReactNode } from "react";

// Tabel generik reusable (Milestone 5.4, decisions.md Keputusan 9) -
// struktur ditiru dari nirwana-database/web/src/components/ui.tsx Table<T>,
// dipakai 3x di halaman Ringkasan (Distribusi Status, Latency per Layer,
// Frekuensi error.type) - state kosong dirender inline (bukan komponen
// EmptyState terpisah, karena hanya dipakai di sini).
export type TableColumn<T> = {
  key: keyof T;
  label: string;
  render?: (row: T) => ReactNode;
};

export function Table<T extends Record<string, unknown>>({
  rows,
  columns,
  emptyMessage = "Tidak ada data.",
}: {
  rows: T[];
  columns: TableColumn<T>[];
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-800 p-8 text-center text-slate-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800">
      <table className="min-w-full divide-y divide-slate-800 text-sm">
        <thead className="bg-slate-900/60">
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="px-4 py-2 text-left font-medium text-slate-400 whitespace-nowrap"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-900/40">
              {columns.map((col) => (
                <td key={String(col.key)} className="px-4 py-2 text-slate-300 whitespace-nowrap">
                  {col.render ? col.render(row) : String(row[col.key] ?? "-")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
