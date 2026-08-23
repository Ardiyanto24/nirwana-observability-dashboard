import "server-only";
import postgres from "postgres";

// Modul koneksi singleton (Milestone 5.2, decisions.md Keputusan 4) -
// padanan langsung pola @lru_cache get_engine() di src/config/database.py
// (backend Python).
//
// Client dibuat LAZY (Milestone 5.4, decisions.md Keputusan 14 addendum
// M8.6) - saat query pertama BENAR-BENAR dipanggil, bukan saat modul
// di-import. Forced oleh temuan nyata M8.6: fase "Collecting page data"
// `next build` meng-import modul SETIAP route (dynamic maupun static) untuk
// mengumpulkan konfigurasi - versi eager sebelumnya (`export const sql =
// createClient()` di level modul) membuat `next build`/CI genuinely butuh
// DATABASE_URL walau tidak ada page yang benar-benar dirender saat build.
// Proxy diperlukan (bukan sekadar getter function) karena `postgres()`
// mengembalikan objek CALLABLE (dipakai sebagai tagged template
// `sql\`...\``) sekaligus py method (`.begin`, dst.) - trap `apply`
// menangani pemanggilan tagged template, trap `get` menangani akses method,
// keduanya meneruskan ke client yang baru dibuat/di-cache saat itu juga.
// Cache di globalThis (dev DAN production, disederhanakan dari versi
// sebelumnya yang membedakan keduanya) supaya Next.js dev server (Fast
// Refresh) tidak membuka koneksi baru tiap file disimpan.
//
// Kredensial DATABASE_URL di sini WAJIB role read-only nirwana_dashboard_reader
// (Keputusan 9) - TERPISAH dari DATABASE_URL backend Python, dan WAJIB
// Session Pooler (port 5432) + sslmode=require eksplisit (Keputusan 3).
//
// Tuning connection-pool khusus lingkungan serverless (max:1, dsb.) SENGAJA
// belum diterapkan - ditunda ke milestone deployment yang belum ada di
// M5.1-5.4 manapun (dicatat sebagai follow-up di report.md).

declare global {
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

function getClient(): ReturnType<typeof postgres> {
  return (globalThis.__nirwanaDashboardDb ??= createClient());
}

function unusedPlaceholder(): never {
  throw new Error("sql placeholder dipanggil langsung - seharusnya diteruskan Proxy ke client nyata.");
}

export const sql = new Proxy(unusedPlaceholder as unknown as ReturnType<typeof postgres>, {
  apply(_target, thisArg, args) {
    return Reflect.apply(getClient() as unknown as (...a: unknown[]) => unknown, thisArg, args);
  },
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
