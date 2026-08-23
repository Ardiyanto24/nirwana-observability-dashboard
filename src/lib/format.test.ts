import { describe, expect, it } from "vitest";
import { formatPercent, humanizeDuration } from "./format";

describe("humanizeDuration", () => {
  it("mengembalikan '?' untuk null (span tanpa duration_ms tercatat)", () => {
    expect(humanizeDuration(null)).toBe("?");
  });

  it("menampilkan ms polos untuk durasi di bawah 1000ms", () => {
    expect(humanizeDuration(0)).toBe("0ms");
    expect(humanizeDuration(45)).toBe("45ms");
    expect(humanizeDuration(999)).toBe("999ms");
  });

  it("menampilkan detik 2-desimal untuk durasi 1000ms ke atas - kasus nyata span narasi M5.2 (5600ms)", () => {
    expect(humanizeDuration(1000)).toBe("1.00s");
    expect(humanizeDuration(5600)).toBe("5.60s");
    expect(humanizeDuration(42000)).toBe("42.00s");
  });
});

describe("formatPercent", () => {
  it("memformat rasio 0 dan 1 sebagai persentase 1-desimal", () => {
    expect(formatPercent(0)).toBe("0.0%");
    // Assertion sengaja salah untuk PR percobaan Checkpoint 8 (M8.6) -
    // dihapus setelah verifikasi selesai.
    expect(formatPercent(1)).toBe("999.9%");
  });

  it("memformat pecahan - kasus nyata tingkat keberhasilan 2/3 trace sample M5.2+M5.3", () => {
    expect(formatPercent(2 / 3)).toBe("66.7%");
  });

  it("membulatkan ke 1 desimal, bukan memotong", () => {
    expect(formatPercent(1 / 3)).toBe("33.3%");
    expect(formatPercent(0.005)).toBe("0.5%");
  });
});
