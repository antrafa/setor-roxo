"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  Crown,
  Filter,
  RotateCcw,
  RotateCw,
  Search,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { MajorEventEntry } from "@/lib/catalog";
import {
  cn,
  countryCodeToFlag,
  directionLabel,
  formatLengthKm,
} from "@/lib/utils";
import type { EventCategory } from "@/types/track";

const EVENT_FILTERS: Array<"Todas" | EventCategory> = [
  "Todas",
  "Tríplice Coroa",
  "Endurance",
  "Ovais",
  "Fórmula 1",
  "Brasil",
];

export function EventsCatalog({ entries }: { entries: MajorEventEntry[] }) {
  const [filter, setFilter] = React.useState<"Todas" | EventCategory>("Todas");
  const [query, setQuery] = React.useState("");

  const tripleCrownEntries = React.useMemo(
    () => entries.filter((e) => e.event.tripleCrown),
    [entries]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(({ event, track, layout }) => {
      if (filter === "Tríplice Coroa" && !event.tripleCrown) return false;
      if (
        filter !== "Todas" &&
        filter !== "Tríplice Coroa" &&
        event.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        event.name,
        event.series,
        event.category,
        event.typicalMonth,
        track.name,
        track.countryNamePt,
        track.city,
        layout.name,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, filter, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Cabeçalho */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-mono-telemetry font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Trophy className="h-3.5 w-3.5" />
            Calendário Clássico Mundial
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Grandes Provas do Automobilismo
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
            Explore as principais corridas do mundo e do Brasil — cada prova já
            abre diretamente o traçado exato utilizado na competição (Road
            Course, Oval ou Nordschleife).
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Provas mapeadas
          </div>
          <div className="font-mono-telemetry text-xl font-bold text-[var(--accent)]">
            {entries.length}
          </div>
        </div>
      </div>

      {/* Destaque Tríplice Coroa */}
      <div className="mb-6 rounded-lg border border-[var(--accent)]/35 bg-[var(--accent-soft)]/60 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-[var(--accent)]">
          <Crown className="h-4 w-4" />
          Tríplice Coroa do Automobilismo
        </div>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {tripleCrownEntries.map(({ event, track, layout }) => (
            <Link
              key={event.id}
              href={`/tracks/${track.slug}?layout=${event.layoutId}`}
              className="flex items-center justify-between gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 hover:border-[var(--accent)] transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                  <span>{countryCodeToFlag(track.countryCode)}</span>
                  <span className="truncate">{layout.name}</span>
                </div>
                <div className="font-display text-sm font-bold truncate">
                  {event.name}
                </div>
                <div className="font-mono-telemetry text-[11px] text-[var(--muted)]">
                  {event.typicalMonth} · {formatLengthKm(layout.lengthM)}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            </Link>
          ))}
        </div>
      </div>

      {/* Busca e filtros */}
      <div className="mb-6 space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar prova (ex.: Daytona, Le Mans, Nürburgring, Indy 500, Tarumã, Stock Car)..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
            <Filter className="h-3 w-3" />
            Categoria:
          </span>
          {EVENT_FILTERS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-transparent text-[var(--muted)] hover:text-[var(--text)]"
                )}
              >
                {cat === "Tríplice Coroa" ? "👑 Tríplice Coroa" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de Provas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(({ event, track, layout }) => (
          <Card
            key={event.id}
            className="flex flex-col justify-between overflow-hidden hover:border-[var(--accent)]/70 transition-colors"
          >
            <CardContent className="p-4 space-y-3">
              {/* Topo */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-[var(--muted)] truncate">
                  <span>{countryCodeToFlag(track.countryCode)}</span>
                  <span className="truncate">
                    {track.city}, {track.countryNamePt}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {event.tripleCrown && (
                    <Badge variant="accent">
                      <Crown className="h-3 w-3" />
                      Tríplice Coroa
                    </Badge>
                  )}
                  <Badge variant="default">{event.category}</Badge>
                </div>
              </div>

              {/* Nome da Prova + Circuito + Traçado */}
              <div>
                <h2 className="font-display text-lg font-bold leading-snug tracking-tight">
                  {event.name}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[var(--accent)]">
                  {track.name} · {layout.name}
                </p>
              </div>

              {/* Miniatura SVG do layout exato da prova */}
              <div className="telemetry-grid flex h-32 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] p-3">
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

              {/* Metadados da prova */}
              <div className="grid grid-cols-2 gap-2 rounded-md bg-[var(--surface-elevated)]/60 p-2.5 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
                  <span className="font-mono-telemetry font-semibold truncate">
                    {event.durationOrDistance}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[var(--muted)] shrink-0" />
                  <span className="truncate">{event.typicalMonth}</span>
                </div>
                <div className="font-mono-telemetry text-[var(--muted)]">
                  {formatLengthKm(layout.lengthM)} · {layout.cornerCount} curvas
                </div>
                <div className="flex items-center gap-1 text-[var(--muted)]">
                  {layout.direction === "clockwise" ? (
                    <RotateCw className="h-3 w-3" />
                  ) : (
                    <RotateCcw className="h-3 w-3" />
                  )}
                  <span>{directionLabel(layout.direction)}</span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text)]">
                {event.description}
              </p>

              <div className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/40 px-2.5 py-2 text-[11px] text-[var(--muted)]">
                <strong className="text-[var(--text)]">{event.series}:</strong>{" "}
                {event.simHighlight}
              </div>
            </CardContent>

            <div className="border-t border-[var(--border)] bg-[var(--surface-elevated)]/30 px-4 py-2.5">
              <Link
                href={`/tracks/${track.slug}?layout=${event.layoutId}`}
                className="inline-flex w-full items-center justify-between text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                <span>Estudar traçado da prova ({layout.name})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
