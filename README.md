# Dashboard Observability — AI Chatbot RBAC Nirwana Hospitality Group

Dashboard publik (PIC 5) untuk trace dan span observability sistem AI Chatbot RBAC. Isinya identik dengan dashboard privat Grafana ([`infra/observability/`](../infra/observability/) di repo `nirwana-chatbot`), bukan versi ringkas — pemisahan murni alasan operasional (keterbatasan publish gratis Grafana Cloud), bukan alasan privasi data.

Next.js App Router + TypeScript + Tailwind, membaca langsung dari Supabase Postgres lewat role read-only `nirwana_dashboard_reader` (least-privilege, terpisah dari kredensial backend Python).

## Menjalankan Lokal

```bash
npm install
cp .env.local.example .env.local   # isi DATABASE_URL (lihat komentar di file itu)
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Struktur

- `src/app/` — halaman: `/` (Ringkasan), `/traces` (daftar+filter), `/traces/[traceId]` (waterfall).
- `src/lib/` — koneksi DB (`db.ts`), query per-trace (`traces.ts`), query agregat lintas-trace (`summary.ts`), util (`format.ts`, `trace-tree.ts`).
- `src/components/` — komponen UI (`StatCard`, `Table`, `Badge`, `Waterfall`, `Nav`).

## CI/CD

`.github/workflows/ci.yml` menjalankan `eslint`+`vitest`+`next build` pada tiap push/PR ke `main` (Milestone 8.6, `nirwana-chatbot`). Deploy otomatis lewat integrasi Git Vercel — push ke `main` men-deploy production, PR mendapat deploy preview otomatis.

## Dokumentasi Lengkap

Keputusan desain, riwayat milestone (M5.2-M5.4, M8.6), dan katalog keterbatasan yang diterima ada di repo `nirwana-chatbot` (`milestones/`, `docs/`) — `dashboard/` sengaja jadi repo Git terpisah (lihat `milestones/5.2-skema-data-koneksi-nextjs-supabase/decisions.md` Keputusan 1).
