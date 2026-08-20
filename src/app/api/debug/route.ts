import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// Route debug MURNI koneksi (Milestone 5.2 Checkpoint 4) - membuktikan
// koneksi Postgres server-only jalan, TANPA menyentuh traces/spans, supaya
// masalah koneksi terpisah dari masalah query hierarkis (Checkpoint 5).
// Bersifat SEMENTARA (decisions.md Keputusan 8) - dihapus/diganti begitu
// M5.3 (waterfall UI) mulai.
export async function GET() {
  const [row] = await sql<{ now: string }[]>`SELECT now()`;
  return NextResponse.json({ connected: true, db_time: row.now });
}
