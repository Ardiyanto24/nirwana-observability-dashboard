// Util format murni (tanpa I/O) - Milestone 5.4, decisions.md Keputusan 8.
// humanizeDuration() dipindah dari WaterfallRow.tsx (M5.3) supaya bisa
// dipakai ulang di panel latency per layer (avg_ms/p95_ms), bukan disalin.

export function humanizeDuration(ms: number | null): string {
  if (ms === null) return "?";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatPercent(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

// Pelanggaran eslint SENGAJA untuk PR percobaan Checkpoint 7 (Milestone
// 8.6) - hook dipanggil kondisional, melanggar react-hooks/rules-of-hooks
// (severity error, bukan warning). Dihapus setelah verifikasi selesai.
import { useState } from "react";
export function TrialBadHookUsage(condition: boolean) {
  if (condition) {
    useState(0);
  }
}
