import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  cn,
  countryCodeToFlag,
  difficultyLevel,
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
  const tripleCrownEvent = track.majorEvents?.find((e) => e.tripleCrown);
  const primaryEvent = tripleCrownEvent ?? track.majorEvents?.[0];
  const curatedCount = layout.corners.filter((c) => c.curated).length;
  const showStudyBadge =
    studyStatus === "estudando" || studyStatus === "dominado";
  const st = showStudyBadge ? statusMeta(studyStatus) : null;
  const diffBars = difficultyLevel(track.difficulty);

  return (
    <Link href={`/tracks/${track.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col justify-between overflow-hidden transition-colors duration-150 hover:border-[var(--accent-border)]">
        <div>
          {/* Zona 1 — Prancha SVG */}
          <div className="telemetry-grid relative flex h-36 items-center justify-center border-b border-[var(--border)] p-3.5 overflow-hidden">
            <svg
              viewBox={layout.viewBox}
              className="h-full w-full overflow-visible"
              aria-label={`Traçado de ${track.name}`}
            >
              <path
                d={layout.svgPath}
                fill="none"
                stroke="currentColor"
                className="track-thumb text-[var(--track-asphalt)] group-hover:text-[var(--accent)] transition-colors"
                strokeWidth="10"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={layout.startFinish.x}
                cy={layout.startFinish.y}
                r="14"
                fill="var(--accent)"
                stroke="var(--map-canvas)"
                strokeWidth="3"
              />
            </svg>

            {/* Procedência discreta (máximo 1 marca no canto superior direito) */}
            <span
              className={cn(
                "absolute top-2 right-2.5 inline-flex items-center gap-1 text-xs font-semibold",
                track.isCustom
                  ? "text-[var(--accent)]"
                  : track.guideMaturity === "verificado"
                    ? "text-[var(--status-ok)]"
                    : "text-[var(--muted)]"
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
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Verificado</span>
                </>
              ) : (
                "Base OSM"
              )}
            </span>

            {track.circuitStatus === "historico" && (
              <span className="absolute top-2 left-2.5 text-xs font-semibold text-[var(--status-study)]">
                Histórico
              </span>
            )}

            {track.layouts.length > 1 && (
              <span className="absolute bottom-2 left-2.5 font-mono-telemetry text-xs font-semibold text-[var(--muted-strong)]">
                {track.layouts.length} traçados
              </span>
            )}
          </div>

          {/* Zona 2 — Identidade */}
          <div className="p-4 pb-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)] truncate">
                <span className="text-sm leading-none" aria-hidden="true">
                  {countryCodeToFlag(track.countryCode)}
                </span>
                <span className="truncate">
                  {track.city}, {track.countryNamePt}
                </span>
              </div>

              {st && (
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                    st.badgeClass
                  )}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-current"
                    aria-hidden="true"
                  />
                  {st.label}
                </span>
              )}
            </div>

            <h3 className="font-display text-base font-bold leading-snug tracking-tight text-[var(--text)] group-hover:text-[var(--accent)] transition-colors line-clamp-2 min-h-[2.75rem]">
              {track.name}
            </h3>

            {primaryEvent && (
              <div className="mt-1 flex items-center gap-1 text-xs font-medium text-[var(--muted-strong)] truncate">
                {tripleCrownEvent && (
                  <Crown
                    className="h-3 w-3 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{primaryEvent.name}</span>
              </div>
            )}

            {/* Zona 3 — Régua tabular de telemetria */}
            <div className="mt-3 border-t border-[var(--border)] pt-2.5 space-y-1">
              <div className="flex items-center justify-between gap-1.5 text-xs whitespace-nowrap">
                <span className="font-mono-telemetry font-semibold text-[var(--text)]">
                  {formatLengthKm(layout.lengthM)}
                </span>
                <span className="text-[var(--border-strong)]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-telemetry text-[var(--muted-strong)]">
                  {layout.corners.length} curvas
                </span>
                <span className="text-[var(--border-strong)]" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--muted-strong)]">
                  {layout.direction === "clockwise" ? (
                    <RotateCw className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
                  ) : (
                    <RotateCcw className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
                  )}
                  <span>
                    {layout.direction === "clockwise" ? "Horário" : "Anti-h."}
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                <span className="font-mono-telemetry">
                  {curatedCount}/{layout.corners.length} curadas
                </span>
                {track.fiaGrade && (
                  <span className="font-mono-telemetry font-medium text-[var(--muted)]">
                    {track.fiaGrade}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Zona 4 — Rodapé enxuto + melhor volta opcional */}
        <div>
          <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs">
            <span className="truncate font-medium text-[var(--muted-strong)]">
              {track.categories.slice(0, 2).join(" · ")}
              {track.categories.length > 2
                ? ` +${track.categories.length - 2}`
                : ""}
            </span>

            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 font-medium",
                track.difficulty === "Extremo"
                  ? "text-[var(--status-danger)]"
                  : "text-[var(--muted-strong)]"
              )}
              title={`Dificuldade: ${track.difficulty}`}
            >
              <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={cn(
                      "w-1 rounded-xs",
                      bar === 1
                        ? "h-1.5"
                        : bar === 2
                          ? "h-2"
                          : bar === 3
                            ? "h-2.5"
                            : "h-3",
                      bar <= diffBars
                        ? track.difficulty === "Extremo"
                          ? "bg-[var(--status-danger)]"
                          : "bg-[var(--text)]"
                        : "bg-[var(--border-strong)]"
                    )}
                  />
                ))}
              </span>
              <span>{track.difficulty}</span>
            </span>
          </div>

          {bestLapTime && (
            <div className="flex items-center justify-between border-t border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-1.5 font-mono-telemetry text-xs text-[var(--accent)]">
              <span className="font-medium">Melhor volta</span>
              <span className="font-bold">{bestLapTime}</span>
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
