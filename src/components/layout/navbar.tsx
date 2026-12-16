"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Gauge,
  GitCompareArrows,
  GraduationCap,
  Menu,
  Trophy,
  Upload,
  X,
} from "lucide-react";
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

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/tracks/");
  }
  return pathname.startsWith(href);
}

function BrandMark() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--accent-border)] bg-[var(--accent)] text-[var(--accent-foreground)]">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
        <path
          d="M 5 19 C 5 9.5 9.5 5 19 5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="9.2"
          cy="9.2"
          r="2.3"
          fill="var(--accent)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const drawerRef = React.useRef<HTMLDialogElement | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const currentSection =
    NAV_LINKS.find((item) => isRouteActive(pathname, item.href))?.label ??
    "Catálogo";

  const closeDrawer = React.useCallback(() => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setDrawerOpen(false);
  }, []);

  const openDrawer = React.useCallback(() => {
    const dialog = drawerRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      setDrawerOpen(true);
    }
  }, []);

  React.useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4 xl:gap-7 min-w-0">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 font-display text-base font-extrabold tracking-tight text-[var(--text)]"
            >
              <BrandMark />
              <span>
                SETOR<span className="text-[var(--accent)]">//</span>ROXO
              </span>
            </Link>

            <nav
              aria-label="Navegação principal"
              className="hidden lg:flex items-center gap-0.5 xl:gap-1"
            >
              {NAV_LINKS.map((item) => {
                const active = isRouteActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-14 items-center whitespace-nowrap px-2 xl:px-2.5 text-sm transition-colors",
                      active
                        ? "font-semibold text-[var(--text)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-[var(--accent)]"
                        : "font-medium text-[var(--muted)] hover:text-[var(--text)]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline lg:hidden text-xs font-medium text-[var(--muted)]">
              {currentSection}
            </span>
            <ModeToggle />
            <button
              type="button"
              onClick={openDrawer}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Abrir menu de navegação"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] transition-colors cursor-pointer lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Menu de navegação"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeDrawer();
          }
        }}
        className="nav-drawer-dialog lg:hidden"
      >
        <div className="flex h-full w-full justify-end">
          <div className="nav-drawer-sheet flex h-dvh w-[min(20rem,86dvw)] flex-col border-l border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-4">
              <div className="flex items-center gap-2 font-display text-sm font-extrabold tracking-tight">
                <BrandMark />
                <span>
                  SETOR<span className="text-[var(--accent)]">//</span>ROXO
                </span>
              </div>
              <button
                type="button"
                autoFocus
                onClick={closeDrawer}
                aria-label="Fechar menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Navegação principal mobile"
              className="flex-1 overflow-y-auto px-3 py-4"
            >
              <ul className="space-y-1">
                {NAV_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-colors",
                          active
                            ? "border-[var(--accent-border)] bg-[var(--accent-soft)] font-semibold text-[var(--text)]"
                            : "border-transparent font-medium text-[var(--muted-strong)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "h-4 w-4",
                              active ? "text-[var(--accent)]" : "text-[var(--muted)]"
                            )}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </span>
                        {active && (
                          <span
                            className="h-2 w-2 rounded-full bg-[var(--accent)]"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--muted)]">
              Caderno e tempos salvos localmente no navegador. Backup JSON em{" "}
              <Link
                href="/progress"
                onClick={closeDrawer}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Meu Progresso
              </Link>
              .
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
