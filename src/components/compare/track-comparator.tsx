"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, RotateCcw, RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocalStudyState } from "@/lib/browser-storage";
import {
  cn,
  countryCodeToFlag,
  difficultyBadgeClass,
  directionLabel,
  formatLengthKm,
} from "@/lib/utils";
import type { ComparableTrack } from "@/types/track";

interface TrackComparatorProps {
  baseTracks: ComparableTrack[];
}

const PRESETS = [
  { label: "Interlagos vs. Spa", left: "interlagos", right: "spa-francorchamps" },
  { label: "Velocitta vs. Laguna Seca", left: "velocitta", right: "laguna-seca" },
  { label: "Monza vs. Daytona", left: "monza", right: "daytona" },
  { label: "Bathurst vs. Suzuka", left: "bathurst", right: "suzuka" },
  { label: "Nürburgring vs. Le Mans", left: "nurburgring", right: "circuit-de-la-sarthe" },
];

export function TrackComparator({ baseTracks }: TrackComparatorProps) {
  const { state } = useLocalStudyState();

  const tracks = React.useMemo(() => {
    const map = new Map<string, ComparableTrack>();
    for (const ct of state.customTracks) map.set(ct.slug, ct);
    for (const bt of baseTracks) {
      if (!map.has(bt.slug)) map.set(bt.slug, bt);
    }
    return Array.from(map.values());
  }, [baseTracks, state.customTracks]);

  const [leftSlug, setLeftSlug] = React.useState("interlagos");
  const [rightSlug, setRightSlug] = React.useState("spa-francorchamps");
  const [leftLayoutId, setLeftLayoutId] = React.useState("");
  const [rightLayoutId, setRightLayoutId] = React.useState("");

  const leftTrack =
    tracks.find((t) => t.slug === leftSlug) ?? tracks[0];
  const rightTrack =
    tracks.find((t) => t.slug === rightSlug) ?? tracks[1] ?? tracks[0];

  const leftLayout =
    leftTrack.layouts.find((l) => l.id === leftLayoutId) ?? leftTrack.layouts[0];
  const rightLayout =
    rightTrack.layouts.find((l) => l.id === rightLayoutId) ?? rightTrack.layouts[0];

  React.useEffect(() => {
    setLeftLayoutId(leftTrack.layouts[0].id);
  }, [leftTrack]);

  React.useEffect(() => {
    setRightLayoutId(rightTrack.layouts[0].id);
  }, [rightTrack]);

  const deltaLenM = rightLayout.lengthM - leftLayout.lengthM;
  const deltaCorners = rightLayout.corners.length - leftLayout.corners.length;
  const sharedSims = leftTrack.simulators.filter((s) =>
    rightTrack.simulators.includes(s)
  );

  function renderSidePanel(
    side: "A" | "B",
    track: ComparableTrack,
    layout: ComparableTrack["layouts"][number],
    slug: string,
    setSlug: (s: string) => void,
    layoutId: string,
    setLayoutId: (id: string) => void
  ) {
    return (
      <Card>
        <CardHeader className="space-y-3 pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-telemetry text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              Circuito {side}
            </span>
            <Link
              href={`/tracks/${track.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
            >
              Abrir guia completo
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <select
            aria-label={`Selecionar circuito ${side}`}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm font-semibold text-[var(--text)]"
          >
            {tracks.map((t) => (
              <option key={t.slug} value={t.slug}>
                {countryCodeToFlag(t.countryCode)} {t.name}
              </option>
            ))}
          </select>

          {track.layouts.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--muted)]">Traçado:</span>
              {track.layouts.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLayoutId(l.id)}
                  className={cn(
                    "rounded border px-2 py-0.5 text-xs font-medium cursor-pointer",
                    (layoutId || track.layouts[0].id) === l.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  )}
                >
                  {l.name}
                </button>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Mapa vetorial */}
          <div className="telemetry-grid flex h-56 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] p-4">
            <svg viewBox={layout.viewBox} className="h-full w-full">
              <path
                d={layout.svgPath}
                fill="none"
                stroke="var(--track-halo)"
                strokeWidth="22"
                strokeLinejoin="round"
              />
              <path
                d={layout.sectorPaths[0]}
                fill="none"
                stroke="var(--sector-1)"
                strokeWidth="8"
                strokeLinejoin="round"
              />
              <path
                d={layout.sectorPaths[1]}
                fill="none"
                stroke="var(--sector-2)"
                strokeWidth="8"
                strokeLinejoin="round"
              />
              <path
                d={layout.sectorPaths[2]}
                fill="none"
                stroke="var(--sector-3)"
                strokeWidth="8"
                strokeLinejoin="round"
              />
              <circle
                cx={layout.startFinish.x}
                cy={layout.startFinish.y}
                r="13"
                fill="var(--accent)"
              />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-md bg-[var(--surface-elevated)]/60 p-3 text-xs">
            <div>
              <div className="text-[10px] uppercase text-[var(--muted)]">
                Extensão
              </div>
              <div className="font-mono-telemetry font-bold">
                {formatLengthKm(layout.lengthM)}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[var(--muted)]">
                Curvas
              </div>
              <div className="font-mono-telemetry font-bold">
                {layout.corners.length}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[var(--muted)]">
                Sentido
              </div>
              <div className="flex items-center gap-1 font-semibold">
                {layout.direction === "clockwise" ? (
                  <RotateCw className="h-3 w-3 text-[var(--accent)]" />
                ) : (
                  <RotateCcw className="h-3 w-3 text-[var(--accent)]" />
                )}
                {directionLabel(layout.direction)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "rounded border px-2 py-0.5 text-[11px] font-medium",
                difficultyBadgeClass(track.difficulty)
              )}
            >
              {track.difficulty}
            </span>
            {track.categories.slice(0, 4).map((c) => (
              <Badge key={c} variant="default">
                {c}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-mono-telemetry font-semibold uppercase tracking-wider text-[var(--accent)]">
          <GitCompareArrows className="h-3.5 w-3.5" />
          Análise Lado a Lado
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Comparador de Circuitos
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Compare traçados, extensão, densidade de curvas, exigência de freios,
          downforce e simuladores disponíveis entre duas pistas.
        </p>
      </div>

      {/* Presets rápidos */}
      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-[var(--muted)]">
          Comparações rápidas:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setLeftSlug(p.left);
              setRightSlug(p.right);
            }}
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
              leftSlug === p.left && rightSlug === p.right
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Painéis A e B */}
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {renderSidePanel(
          "A",
          leftTrack,
          leftLayout,
          leftSlug,
          setLeftSlug,
          leftLayoutId,
          setLeftLayoutId
        )}
        {renderSidePanel(
          "B",
          rightTrack,
          rightLayout,
          rightSlug,
          setRightSlug,
          rightLayoutId,
          setRightLayoutId
        )}
      </div>

      {/* Tabela comparativa técnica */}
      <Card>
        <CardHeader>
          <CardTitle>Comparativo Técnico Detalhado</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <th className="py-2.5 pr-4">Métrica</th>
                <th className="py-2.5 pr-4">{leftTrack.name}</th>
                <th className="py-2.5 pr-4">{rightTrack.name}</th>
                <th className="py-2.5">Diferença (B − A)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Extensão
                </td>
                <td className="py-3 pr-4 font-mono-telemetry font-semibold">
                  {formatLengthKm(leftLayout.lengthM)}
                </td>
                <td className="py-3 pr-4 font-mono-telemetry font-semibold">
                  {formatLengthKm(rightLayout.lengthM)}
                </td>
                <td className="py-3 font-mono-telemetry font-bold text-[var(--accent)]">
                  {deltaLenM >= 0 ? "+" : ""}
                  {deltaLenM} m
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Nº de Curvas
                </td>
                <td className="py-3 pr-4 font-mono-telemetry font-semibold">
                  {leftLayout.corners.length}
                </td>
                <td className="py-3 pr-4 font-mono-telemetry font-semibold">
                  {rightLayout.corners.length}
                </td>
                <td className="py-3 font-mono-telemetry font-bold text-[var(--accent)]">
                  {deltaCorners >= 0 ? "+" : ""}
                  {deltaCorners} curvas
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Altitude
                </td>
                <td className="py-3 pr-4 font-mono-telemetry">
                  {leftTrack.elevationM !== undefined
                    ? `${leftTrack.elevationM} m`
                    : "—"}
                </td>
                <td className="py-3 pr-4 font-mono-telemetry">
                  {rightTrack.elevationM !== undefined
                    ? `${rightTrack.elevationM} m`
                    : "—"}
                </td>
                <td className="py-3 font-mono-telemetry text-[var(--muted)]">
                  {leftTrack.elevationM !== undefined &&
                  rightTrack.elevationM !== undefined
                    ? `${rightTrack.elevationM - leftTrack.elevationM >= 0 ? "+" : ""}${rightTrack.elevationM - leftTrack.elevationM} m`
                    : "—"}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Recorde Oficial
                </td>
                <td className="py-3 pr-4 font-mono-telemetry text-xs">
                  {leftTrack.lapRecord
                    ? `${leftTrack.lapRecord.time} (${leftTrack.lapRecord.driver})`
                    : "—"}
                </td>
                <td className="py-3 pr-4 font-mono-telemetry text-xs">
                  {rightTrack.lapRecord
                    ? `${rightTrack.lapRecord.time} (${rightTrack.lapRecord.driver})`
                    : "—"}
                </td>
                <td className="py-3 text-xs text-[var(--muted)]">—</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Downforce
                </td>
                <td className="py-3 pr-4 text-xs leading-relaxed">
                  {leftTrack.technicalProfile.downforce}
                </td>
                <td className="py-3 pr-4 text-xs leading-relaxed">
                  {rightTrack.technicalProfile.downforce}
                </td>
                <td className="py-3 text-xs text-[var(--muted)]">—</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Frenagem
                </td>
                <td className="py-3 pr-4 text-xs leading-relaxed">
                  {leftTrack.technicalProfile.braking}
                </td>
                <td className="py-3 pr-4 text-xs leading-relaxed">
                  {rightTrack.technicalProfile.braking}
                </td>
                <td className="py-3 text-xs text-[var(--muted)]">—</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Desgaste de Pneus
                </td>
                <td className="py-3 pr-4 text-xs leading-relaxed">
                  {leftTrack.technicalProfile.tyreWear}
                </td>
                <td className="py-3 pr-4 text-xs leading-relaxed">
                  {rightTrack.technicalProfile.tyreWear}
                </td>
                <td className="py-3 text-xs text-[var(--muted)]">—</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[var(--muted)]">
                  Simuladores em comum
                </td>
                <td colSpan={3} className="py-3">
                  {sharedSims.length === 0 ? (
                    <span className="text-xs text-[var(--muted)]">
                      Nenhum simulador oficial em comum listado
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {sharedSims.map((s) => (
                        <Badge key={s} variant="accent">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
