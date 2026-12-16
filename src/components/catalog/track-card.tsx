import Link from "next/link";
import { CheckCircle2, Compass, Crown, RotateCcw, RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  cn,
  countryCodeToFlag,
  difficultyBadgeClass,
  formatLengthKm,
  statusMeta,
} from "@/lib/utils";
import type { StudyStatus, TrackSummary } from "@/types/track";

interface TrackCardProps {
  track: TrackSummary;
  studyStatus: StudyStatus;
  bestLapTime?: string;
}

export function TrackCard({
  track,
  studyStatus,
  bestLapTime,
}: TrackCardProps) {
  const layout = track.layouts[0];
  const st = statusMeta(studyStatus);
  const tripleCrownEvent = track.majorEvents?.find((e) => e.tripleCrown);
  const primaryEvent = tripleCrownEvent ?? track.majorEvents?.[0];
  const curatedCount = layout.corners.filter((c) => c.curated).length;

  return (
    <Link href={`/tracks/${track.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col justify-between overflow-hidden transition-all duration-150 hover:border-[var(--accent)]/70 hover:shadow-md">
        <div className="p-4 pb-3">
          {/* Topo: bandeira, país, status */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-[var(--muted)] truncate">
              <span className="text-base leading-none" aria-hidden="true">
                {countryCodeToFlag(track.countryCode)}
              </span>
              <span className="truncate">
                {track.city}, {track.countryNamePt}
              </span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                st.badgeClass
              )}
            >
              {st.label}
            </span>
          </div>

          {/* Título */}
          <h3 className="font-display text-base font-bold leading-snug tracking-tight group-hover:text-[var(--accent)] transition-colors line-clamp-2 min-h-[2.6rem]">
            {track.name}
          </h3>
          {primaryEvent && (
            <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] truncate">
              {tripleCrownEvent && <Crown className="h-3 w-3 shrink-0" />}
              <span className="truncate">{primaryEvent.name}</span>
            </div>
          )}

          {/* Miniatura SVG real */}
          <div className="my-3 flex h-32 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/70 p-3 relative overflow-hidden">
            <svg
              viewBox={layout.viewBox}
              className="h-full w-full overflow-visible"
              aria-label={`Traçado de ${track.name}`}
            >
              <path
                d={layout.svgPath}
                fill="none"
                stroke="currentColor"
                className="track-thumb text-slate-700 dark:text-slate-200 group-hover:text-[var(--accent)] transition-colors"
                strokeWidth="10"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={layout.startFinish.x}
                cy={layout.startFinish.y}
                r="14"
                fill="var(--accent)"
              />
            </svg>

            <span
              className={cn(
                "absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold",
                track.isCustom
                  ? "bg-sky-500/15 text-sky-600 dark:text-sky-300"
                  : track.guideMaturity === "verificado"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-[var(--surface)]/90 text-[var(--muted)] border border-[var(--border)]"
              )}
              title={
                track.guideMaturity === "verificado"
                  ? "Guia curva a curva revisado manualmente"
                  : "Traçado real OSM com parâmetros estimados pelo raio da curva"
              }
            >
              {track.isCustom ? (
                "Importada"
              ) : track.guideMaturity === "verificado" ? (
                <>
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  Guia verificado
                </>
              ) : (
                <>
                  <Compass className="h-2.5 w-2.5" />
                  Base geométrica
                </>
              )}
            </span>

            {track.layouts.length > 1 && (
              <span className="absolute bottom-1.5 left-1.5 rounded bg-[var(--surface)]/90 border border-[var(--border)] px-1.5 py-0.5 font-mono-telemetry text-[10px] font-semibold text-[var(--text)]">
                {track.layouts.length} traçados
              </span>
            )}
            {track.circuitStatus === "historico" && (
              <span className="absolute top-1.5 left-1.5 rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                Histórico
              </span>
            )}
          </div>

          {/* Telemetria rápida */}
          <div className="grid grid-cols-3 gap-2 rounded-md bg-[var(--surface-elevated)]/60 px-2.5 py-2 text-[11px]">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                Extensão
              </div>
              <div className="font-mono-telemetry font-semibold">
                {formatLengthKm(layout.lengthM)}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                Curvas
              </div>
              <div className="font-mono-telemetry font-semibold">
                {layout.corners.length}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                Sentido
              </div>
              <div className="flex items-center gap-1 font-medium">
                {layout.direction === "clockwise" ? (
                  <>
                    <RotateCw className="h-3 w-3 text-[var(--muted)]" />
                    <span>Horário</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3 w-3 text-[var(--muted)]" />
                    <span>Anti-h.</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
            <span>
              {curatedCount} de {layout.corners.length} curvas com dica curada
            </span>
            {track.fiaGrade && (
              <span className="font-mono-telemetry text-[10px] font-medium text-[var(--muted)]">
                {track.fiaGrade}
              </span>
            )}
          </div>
        </div>

        {/* Rodapé do card */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--border)] bg-[var(--surface-elevated)]/30 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1">
            {track.categories.slice(0, 3).map((cat) => (
              <Badge key={cat} variant="default">
                {cat}
              </Badge>
            ))}
            {track.categories.length > 3 && (
              <Badge variant="outline">+{track.categories.length - 3}</Badge>
            )}
          </div>
          <span
            className={cn(
              "rounded border px-1.5 py-0.5 text-[10px] font-medium",
              difficultyBadgeClass(track.difficulty)
            )}
          >
            {track.difficulty}
          </span>
        </div>

        {bestLapTime && (
          <div className="border-t border-[var(--border)] bg-[var(--accent-soft)] px-4 py-1.5 text-[11px] font-mono-telemetry text-[var(--accent)] flex justify-between">
            <span>Minha melhor volta</span>
            <span className="font-semibold">{bestLapTime}</span>
          </div>
        )}
      </Card>
    </Link>
  );
}
