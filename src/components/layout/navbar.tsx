"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Compass, Gauge, GitCompareArrows, GraduationCap, Trophy, Upload } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Catálogo", icon: Compass },
  { href: "/estudos", label: "Guia de Estudos", icon: BookOpen },
  { href: "/tecnica", label: "Técnica", icon: GraduationCap },
  { href: "/events", label: "Grandes Provas", icon: Trophy },
  { href: "/compare", label: "Comparar", icon: GitCompareArrows },
  { href: "/progress", label: "Meu Progresso", icon: Gauge },
  { href: "/import", label: "Importar Pista", icon: Upload },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-base font-bold tracking-tight"
          >
<<<<<<< Updated upstream
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--accent-foreground)]">
              <Flag className="h-4 w-4" />
            </span>
            <span>
              SETOR<span className="text-[var(--accent)]">//</span>ROXO
=======
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--sector-3)] text-white shadow-xs">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 5 19 C 5 9.5 9.5 5 19 5"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="9.2" cy="9.2" r="2.3" fill="#0b0e14" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
            <span>
              SETOR<span className="text-[var(--sector-3)]">//</span>ROXO
>>>>>>> Stashed changes
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/tracks/")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs lg:text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <nav className="flex md:hidden items-center gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/tracks/")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--muted)] hover:bg-[var(--surface-elevated)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </Link>
              );
            })}
          </nav>
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
