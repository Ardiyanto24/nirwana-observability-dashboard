import Link from "next/link";

// Shell navigasi dasar (Milestone 5.3, decisions.md Keputusan 8) - konvensi
// visual ditiru dari nirwana-database/web/src/components/Nav.tsx (preseden
// dashboard monitoring lain di ekosistem project ini), BUKAN kode yang
// disalin lintas repo.
const LINKS = [
  { href: "/", label: "Ringkasan" },
  { href: "/traces", label: "Trace" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <span className="font-semibold text-slate-100">Nirwana Chatbot — Observability</span>
        <div className="flex gap-4 text-sm">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-slate-300 hover:text-white">
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
      Dashboard publik PIC 5 — data trace/span dari Supabase, identik isinya dengan Grafana privat.
    </footer>
  );
}
