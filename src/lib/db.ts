import "server-only";
import postgres from "postgres";

// Modul koneksi singleton (Milestone 5.2, decisions.md Keputusan 4) -
// padanan langsung pola @lru_cache get_engine() di src/config/database.py
// (backend Python). Cache di globalThis supaya Next.js dev server (Fast
// Refresh) tidak membuka koneksi baru tiap file disimpan - hanya relevan
// untuk `next dev`, bukan production build (di sana module-level singleton
// biasa sudah cukup karena tidak ada hot-reload).
//
// Kredensial DATABASE_URL di sini WAJIB role read-only nirwana_dashboard_reader
// (Keputusan 9) - TERPISAH dari DATABASE_URL backend Python, dan WAJIB
// Session Pooler (port 5432) + sslmode=require eksplisit (Keputusan 3).
//
// Tuning connection-pool khusus lingkungan serverless (max:1, dsb.) SENGAJA
// belum diterapkan - ditunda ke milestone deployment yang belum ada di
// M5.1-5.4 manapun (dicatat sebagai follow-up di report.md).

declare global {
  // eslint-disable-next-line no-var
  var __nirwanaDashboardDb: ReturnType<typeof postgres> | undefined;
}

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL tidak diset. Salin .env.local.example ke .env.local dan isi " +
        "connection string role nirwana_dashboard_reader (Session Pooler, port 5432).",
    );
  }
  return postgres(connectionString, { ssl: "require" });
}

export const sql =
  process.env.NODE_ENV === "production"
    ? createClient()
    : (globalThis.__nirwanaDashboardDb ??= createClient());
