"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Filter, Plus, Search, X } from "lucide-react";
import { TrackCard } from "@/components/catalog/track-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalStudyState } from "@/lib/browser-storage";
import { cn, countryCodeToFlag } from "@/lib/utils";
import type {
  CircuitCategoryType,
  DifficultyLevel,
  SimulatorName,
  StudyStatus,
  TrackCategory,
  TrackSummary,
} from "@/types/track";

const CATEGORIES: TrackCategory[] = [
  "F1",
  "GT3",
  "Stock Car",
  "Endurance",
  "IMSA",
  "WEC",
  "Clássicos",
  "Rua",
  "Indy",
  "Oval",
];

const SIMULATORS: SimulatorName[] = [
  "iRacing",
  "ACC",
  "LMU",
  "AMS2",
  "F1 24/25",
  "Assetto Corsa",
  "GT7",
  "rFactor 2",
];

const DIFFICULTIES: DifficultyLevel[] = [
  "Iniciante",
  "Intermediário",
  "Avançado",
  "Extremo",
];

const CIRCUIT_KINDS: CircuitCategoryType[] = [
  "Permanente",
  "Semipermanente",
  "Rua",
  "Oval",
  "Roval",
  "Aeródromo",
];

interface TrackCatalogProps {
  baseTracks: TrackSummary[];
  baseCornersCount: number;
}

export function TrackCatalog({
  baseTracks,
  baseCornersCount,
}: TrackCatalogProps) {
  const { state } = useLocalStudyState();

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<TrackCategory | "Todas">("Todas");
  const [simulator, setSimulator] = React.useState<SimulatorName | "Todos">("Todos");
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel | "Todas">("Todas");
  const [statusFilter, setStatusFilter] = React.useState<StudyStatus | "Todos">("Todos");
  const [countryFilter, setCountryFilter] = React.useState<string>("Todos");
  const [kindFilter, setKindFilter] = React.useState<CircuitCategoryType | "Todos">("Todos");
  const [onlyVerified, setOnlyVerified] = React.useState(false);

  const tracks = React.useMemo(() => {
    const map = new Map<string, TrackSummary>();
    for (const ct of state.customTracks) {
      map.set(ct.slug, ct);
    }
    for (const bt of baseTracks) {
      if (!map.has(bt.slug)) {
        map.set(bt.slug, bt);
      }
    }
    return Array.from(map.values());
  }, [baseTracks, state.customTracks]);

  const totalCorners = React.useMemo(() => {
    const customCorners = state.customTracks.reduce(
      (acc, t) => acc + t.layouts.reduce((a, l) => a + l.corners.length, 0),
      0
    );
    return baseCornersCount + customCorners;
  }, [baseCornersCount, state.customTracks]);

  const stats = React.useMemo(() => {
    let studying = 0;
    let mastered = 0;
    for (const t of tracks) {
      const st = state.studies[t.slug]?.status ?? "nao_iniciado";
      if (st === "estudando") studying++;
      if (st === "dominado") mastered++;
    }
    return { studying, mastered };
  }, [tracks, state.studies]);

  const countries = React.useMemo(() => {
    const map = new Map<string, { code: string; name: string; count: number }>();
    for (const t of tracks) {
      const code = t.countryCode.toUpperCase();
      const prev = map.get(code);
      if (prev) {
        prev.count += 1;
      } else {
        map.set(code, {
          code,
          name: t.countryNamePt || code,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, "pt-BR")
    );
  }, [tracks]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracks.filter((track) => {
      if (
        countryFilter !== "Todos" &&
        track.countryCode.toUpperCase() !== countryFilter
      ) {
        return false;
      }
      if (onlyVerified && track.guideMaturity !== "verificado") return false;
      if (kindFilter !== "Todos" && track.circuitKind !== kindFilter) {
        return false;
      }
      if (category !== "Todas" && !track.categories.includes(category)) {
        return false;
      }
      if (simulator !== "Todos" && !track.simulators.includes(simulator)) {
        return false;
      }
      if (difficulty !== "Todas" && track.difficulty !== difficulty) {
        return false;
      }
      const st = state.studies[track.slug]?.status ?? "nao_iniciado";
      if (statusFilter !== "Todos" && st !== statusFilter) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        track.name,
        track.city,
        track.countryNamePt,
        track.region,
        ...track.aka,
        ...(track.majorEvents ?? []).flatMap((ev) => [
          ev.name,
          ev.series,
          ev.category,
          ev.tripleCrown ? "tríplice coroa triplice coroa" : "",
        ]),
        ...track.layouts.flatMap((l) =>
          l.corners.flatMap((c) => [c.name, c.officialName ?? ""])
        ),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [
    tracks,
    query,
    category,
    simulator,
    difficulty,
    statusFilter,
    countryFilter,
    kindFilter,
    onlyVerified,
    state.studies,
  ]);

  const hasActiveFilter =
    query !== "" ||
    category !== "Todas" ||
    simulator !== "Todos" ||
    difficulty !== "Todas" ||
    statusFilter !== "Todos" ||
    countryFilter !== "Todos" ||
    kindFilter !== "Todos" ||
    onlyVerified;

  function clearFilters() {
    setQuery("");
    setCategory("Todas");
    setSimulator("Todos");
    setDifficulty("Todas");
    setStatusFilter("Todos");
    setCountryFilter("Todos");
    setKindFilter("Todos");
    setOnlyVerified(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Cabeçalho e faixa de telemetria */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-mono-telemetry font-semibold uppercase tracking-wider text-[var(--accent)]">
            Setor Roxo // Geometria OpenStreetMap (ODbL)
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Guia de Pistas e Traçados para Sim Racing
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)] max-w-2xl">
            Traçados reais de GPS, setores S1/S2/S3, dicas curva a curva para
            GT3, Stock Car e F1, história e caderno salvo no seu navegador.{" "}
            <Link
              href="/estudos"
              className="font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Novo por aqui? Veja o Guia de Estudos →
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Circuitos
            </div>
            <div className="font-mono-telemetry text-lg font-bold">
              {tracks.length}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Curvas
            </div>
            <div className="font-mono-telemetry text-lg font-bold">
              {totalCorners}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Estudando
            </div>
            <div className="font-mono-telemetry text-lg font-bold text-amber-500">
              {stats.studying}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Dominadas
            </div>
            <div className="font-mono-telemetry text-lg font-bold text-emerald-500">
              {stats.mastered}
            </div>
          </div>
        </div>
      </div>

      {/* Busca e filtros */}
      <div className="mb-6 space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por circuito, país, cidade ou curva (ex.: Interlagos, Velocitta, Eau Rouge, Corkscrew)..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por país"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="Todos">País: Todos ({countries.length})</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {countryCodeToFlag(c.code)} {c.name} ({c.count})
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por simulador"
              value={simulator}
              onChange={(e) =>
                setSimulator(e.target.value as SimulatorName | "Todos")
              }
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="Todos">Simulador: Todos</option>
              {SIMULATORS.map((sim) => (
                <option key={sim} value={sim}>
                  {sim}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por dificuldade"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as DifficultyLevel | "Todas")
              }
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="Todas">Dificuldade: Todas</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por status de estudo"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as StudyStatus | "Todos")
              }
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="Todos">Estudo: Todos</option>
              <option value="nao_iniciado">Não iniciadas</option>
              <option value="estudando">Estudando</option>
              <option value="dominado">Dominadas</option>
            </select>

            <select
              aria-label="Filtrar por tipo de circuito"
              value={kindFilter}
              onChange={(e) =>
                setKindFilter(e.target.value as CircuitCategoryType | "Todos")
              }
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="Todos">Tipo: Todos</option>
              {CIRCUIT_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {kind}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-3.5 w-3.5" />
                Limpar
              </Button>
            )}
          </div>
        </div>

        {/* Pills de categorias + atalhos BR / Guias verificados */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
            <Filter className="h-3 w-3" />
            Filtros:
          </span>

          <button
            type="button"
            onClick={() =>
              setCountryFilter((curr) => (curr === "BR" ? "Todos" : "BR"))
            }
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
              countryFilter === "BR"
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "border-[var(--border)] bg-transparent text-[var(--muted)] hover:text-[var(--text)]"
            )}
          >
            🇧🇷 Brasil
          </button>

          <button
            type="button"
            onClick={() => setOnlyVerified((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
              onlyVerified
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "border-[var(--border)] bg-transparent text-[var(--muted)] hover:text-[var(--text)]"
            )}
          >
            <CheckCircle2 className="h-3 w-3" />
            Guias verificados
          </button>

          <span className="mx-1 h-4 w-px bg-[var(--border)]" aria-hidden="true" />

          {(["Todas", ...CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-transparent text-[var(--muted)] hover:text-[var(--text)]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contagem de resultados + atalho import */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span className="font-mono-telemetry">
          Exibindo <strong className="text-[var(--text)]">{filtered.length}</strong> de{" "}
          {tracks.length} circuitos
        </span>
        <Link
          href="/import"
          className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
        >
          <Plus className="h-3.5 w-3.5" />
          Importar outra pista via GeoJSON
        </Link>
      </div>

      {/* Grade de circuitos */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <p className="font-display text-base font-semibold">
            Nenhum circuito encontrado com esses filtros.
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Tente limpar a busca ou importe um novo traçado via GeoJSON.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Limpar filtros
            </Button>
            <Link href="/import">
              <Button size="sm">Importar pista</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((track) => {
            const st = state.studies[track.slug];
            return (
              <TrackCard
                key={track.slug}
                track={track}
                studyStatus={st?.status ?? "nao_iniciado"}
                bestLapTime={st?.best_lap_time || undefined}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
