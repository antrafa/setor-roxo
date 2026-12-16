"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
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

const STUDY_STATUS_LABELS: Record<StudyStatus, string> = {
  nao_iniciado: "Não iniciadas",
  estudando: "Estudando",
  dominado: "Dominadas",
};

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
  const [showFilters, setShowFilters] = React.useState(false);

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
    let brazilCount = 0;
    for (const t of tracks) {
      if (t.countryCode.toUpperCase() === "BR") brazilCount++;
      const st = state.studies[t.slug]?.status ?? "nao_iniciado";
      if (st === "estudando") studying++;
      if (st === "dominado") mastered++;
    }
    return { studying, mastered, brazilCount };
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

  const advancedActiveCount = [
    countryFilter !== "Todos" && countryFilter !== "BR",
    simulator !== "Todos",
    difficulty !== "Todas",
    statusFilter !== "Todos",
    kindFilter !== "Todos",
  ].filter(Boolean).length;

  const activeChips: { id: string; label: string; onClear: () => void }[] = [];
  if (query.trim()) {
    activeChips.push({
      id: "query",
      label: `Busca: "${query.trim()}"`,
      onClear: () => setQuery(""),
    });
  }
  if (countryFilter !== "Todos") {
    const countryName =
      countries.find((c) => c.code === countryFilter)?.name ?? countryFilter;
    activeChips.push({
      id: "country",
      label: `País: ${countryName}`,
      onClear: () => setCountryFilter("Todos"),
    });
  }
  if (onlyVerified) {
    activeChips.push({
      id: "verified",
      label: "Guias verificados",
      onClear: () => setOnlyVerified(false),
    });
  }
  if (category !== "Todas") {
    activeChips.push({
      id: "category",
      label: `Categoria: ${category}`,
      onClear: () => setCategory("Todas"),
    });
  }
  if (simulator !== "Todos") {
    activeChips.push({
      id: "sim",
      label: `Simulador: ${simulator}`,
      onClear: () => setSimulator("Todos"),
    });
  }
  if (difficulty !== "Todas") {
    activeChips.push({
      id: "diff",
      label: `Dificuldade: ${difficulty}`,
      onClear: () => setDifficulty("Todas"),
    });
  }
  if (statusFilter !== "Todos") {
    activeChips.push({
      id: "status",
      label: `Estudo: ${STUDY_STATUS_LABELS[statusFilter]}`,
      onClear: () => setStatusFilter("Todos"),
    });
  }
  if (kindFilter !== "Todos") {
    activeChips.push({
      id: "kind",
      label: `Tipo: ${kindFilter}`,
      onClear: () => setKindFilter("Todos"),
    });
  }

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

  const selectClass =
    "h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Cabeçalho editorial + régua única de telemetria */}
      <div className="mb-6 flex flex-col gap-5 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            Guia de Pistas e Traçados para Sim Racing
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
            Traçados reais derivados do OpenStreetMap (ODbL), setores S1–S3,
            referências curva a curva para GT3, Stock Car e F1, e caderno salvo
            no navegador.{" "}
            <Link
              href="/estudos"
              className="font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Abrir Guia de Estudos
            </Link>
          </p>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl border border-[var(--border)] bg-[var(--border)] shrink-0 overflow-hidden">
          <div className="bg-[var(--surface)] px-4 py-2.5">
            <dt className="text-xs font-medium text-[var(--muted)]">
              Circuitos
            </dt>
            <dd className="font-mono-telemetry text-lg font-bold text-[var(--text)]">
              {tracks.length}
            </dd>
          </div>
          <div className="bg-[var(--surface)] px-4 py-2.5">
            <dt className="text-xs font-medium text-[var(--muted)]">
              Curvas
            </dt>
            <dd className="font-mono-telemetry text-lg font-bold text-[var(--text)]">
              {totalCorners}
            </dd>
          </div>
          <div className="bg-[var(--surface)] px-4 py-2.5">
            <dt className="text-xs font-medium text-[var(--muted)]">
              Estudando
            </dt>
            <dd className="font-mono-telemetry text-lg font-bold text-[var(--status-study)]">
              {stats.studying}
            </dd>
          </div>
          <div className="bg-[var(--surface)] px-4 py-2.5">
            <dt className="text-xs font-medium text-[var(--muted)]">
              Dominadas
            </dt>
            <dd className="font-mono-telemetry text-lg font-bold text-[var(--status-ok)]">
              {stats.mastered}
            </dd>
          </div>
        </dl>
      </div>

      {/* Barra de busca e filtros compacta */}
      <section
        aria-label="Busca e filtros do catálogo"
        className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4 space-y-3"
      >
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar circuito, cidade, país, prova ou curva (ex.: Interlagos, Eau Rouge, Corkscrew)..."
              aria-label="Buscar circuito"
              className="pl-9 pr-8"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setCountryFilter((curr) => (curr === "BR" ? "Todos" : "BR"))
              }
              aria-pressed={countryFilter === "BR"}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer",
                countryFilter === "BR"
                  ? "border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-strong)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
              )}
            >
              <span aria-hidden="true">🇧🇷</span>
              <span>Brasil</span>
              <span className="font-mono-telemetry text-xs opacity-75">
                {stats.brazilCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyVerified((v) => !v)}
              aria-pressed={onlyVerified}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer",
                onlyVerified
                  ? "border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-strong)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Guias verificados</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              aria-controls="catalog-advanced-filters"
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer",
                showFilters || advancedActiveCount > 0
                  ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filtros</span>
              {advancedActiveCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 font-mono-telemetry text-[11px] font-bold text-[var(--accent-foreground)]">
                  {advancedActiveCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tira horizontal compacta de categorias */}
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-[var(--border)] pt-2.5"
        >
          {(["Todas", ...CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Painel retrátil de filtros avançados */}
        {showFilters && (
          <div
            id="catalog-advanced-filters"
            className="grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-3 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div>
              <label
                htmlFor="filter-country"
                className="mb-1 block text-xs font-semibold text-[var(--muted)]"
              >
                País
              </label>
              <select
                id="filter-country"
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className={selectClass}
              >
                <option value="Todos">Todos ({countries.length})</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {countryCodeToFlag(c.code)} {c.name} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-simulator"
                className="mb-1 block text-xs font-semibold text-[var(--muted)]"
              >
                Simulador
              </label>
              <select
                id="filter-simulator"
                value={simulator}
                onChange={(e) =>
                  setSimulator(e.target.value as SimulatorName | "Todos")
                }
                className={selectClass}
              >
                <option value="Todos">Todos</option>
                {SIMULATORS.map((sim) => (
                  <option key={sim} value={sim}>
                    {sim}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-difficulty"
                className="mb-1 block text-xs font-semibold text-[var(--muted)]"
              >
                Dificuldade
              </label>
              <select
                id="filter-difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as DifficultyLevel | "Todas")
                }
                className={selectClass}
              >
                <option value="Todas">Todas</option>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="mb-1 block text-xs font-semibold text-[var(--muted)]"
              >
                Status de estudo
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StudyStatus | "Todos")
                }
                className={selectClass}
              >
                <option value="Todos">Todos</option>
                <option value="nao_iniciado">Não iniciadas</option>
                <option value="estudando">Estudando</option>
                <option value="dominado">Dominadas</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-kind"
                className="mb-1 block text-xs font-semibold text-[var(--muted)]"
              >
                Tipo de circuito
              </label>
              <select
                id="filter-kind"
                value={kindFilter}
                onChange={(e) =>
                  setKindFilter(e.target.value as CircuitCategoryType | "Todos")
                }
                className={selectClass}
              >
                <option value="Todos">Todos</option>
                {CIRCUIT_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {kind}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Resumo de resultados, chips ativos e atalho de importação */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-telemetry">
            Exibindo{" "}
            <strong className="text-[var(--text)]">{filtered.length}</strong> de{" "}
            {tracks.length} circuitos
          </span>

          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onClear}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
            </button>
          ))}

          {activeChips.length > 1 && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              Limpar tudo
            </button>
          )}
        </div>

        <Link
          href="/import"
          className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Importar pista via GeoJSON
        </Link>
      </div>

      {/* Grade de circuitos */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-10 text-center">
          <p className="font-display text-base font-bold text-[var(--text)]">
            Nenhum circuito encontrado com esses filtros.
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ajuste os critérios da busca ou importe um novo traçado via GeoJSON.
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
