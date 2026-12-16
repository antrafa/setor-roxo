import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Corner, DifficultyLevel, StudyStatus } from "@/types/track";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLengthKm(lengthM: number): string {
  return `${(lengthM / 1000).toFixed(3).replace(".", ",")} km`;
}

export function countryCodeToFlag(code: string): string {
  const clean = code.trim().toUpperCase();
  if (clean.length !== 2) return "🏁";
  const first = clean.codePointAt(0);
  const second = clean.codePointAt(1);
  if (!first || !second) return "🏁";
  return String.fromCodePoint(first + 127397, second + 127397);
}

export function difficultyLevel(diff: DifficultyLevel): 1 | 2 | 3 | 4 {
  switch (diff) {
    case "Iniciante":
      return 1;
    case "Intermediário":
      return 2;
    case "Avançado":
      return 3;
    case "Extremo":
      return 4;
  }
}

export function difficultyBadgeClass(diff: DifficultyLevel): string {
  if (diff === "Extremo") {
    return "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]";
  }
  return "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--muted-strong)]";
}

export function statusMeta(status: StudyStatus): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case "dominado":
      return {
        label: "Dominada",
        badgeClass:
          "border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok)]",
      };
    case "estudando":
      return {
        label: "Estudando",
        badgeClass:
          "border-[var(--status-study-border)] bg-[var(--status-study-bg)] text-[var(--status-study)]",
      };
    default:
      return {
        label: "Não iniciada",
        badgeClass:
          "border-[var(--border)] bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)]",
      };
  }
}

export function directionLabel(dir: "clockwise" | "counterclockwise"): string {
  return dir === "clockwise" ? "Horário" : "Anti-horário";
}

const GEOMETRIC_ESTIMATE_PREFIX = "Estimativa geométrica";

/** Catálogo antigo não traz `curated`; nele a dica estimada começa com o prefixo acima. */
export function isCuratedCorner(
  corner: Pick<Corner, "curated" | "brakingPoint">
): boolean {
  return corner.curated ?? !corner.brakingPoint.startsWith(GEOMETRIC_ESTIMATE_PREFIX);
}
