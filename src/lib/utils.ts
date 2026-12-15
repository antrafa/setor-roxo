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

export function difficultyBadgeClass(diff: DifficultyLevel): string {
  switch (diff) {
    case "Iniciante":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "Intermediário":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
    case "Avançado":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "Extremo":
      return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  }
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
          "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      };
    case "estudando":
      return {
        label: "Estudando",
        badgeClass:
          "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      };
    default:
      return {
        label: "Não iniciada",
        badgeClass:
          "border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-400",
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
