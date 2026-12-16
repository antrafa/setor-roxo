"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileCode2,
  Sparkles,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { loadStudyState, saveCustomTrack } from "@/lib/browser-storage";
import { parseGeoJsonToLayout } from "@/lib/geojson-to-layout";
import { cn, formatLengthKm } from "@/lib/utils";
import type {
  DifficultyLevel,
  SimulatorName,
  Track,
  TrackCategory,
} from "@/types/track";

const EXAMPLE_GEOJSON = JSON.stringify(
  {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { name: "Circuito dos Cristais (Curvelo - Exemplo)" },
        geometry: {
          type: "LineString",
          coordinates: [
            [-44.4021, -18.7712],
            [-44.3982, -18.7709],
            [-44.3965, -18.7725],
            [-44.3974, -18.7749],
            [-44.3999, -18.7755],
            [-44.4018, -18.7742],
            [-44.4034, -18.7753],
            [-44.4052, -18.7741],
            [-44.4046, -18.7719],
            [-44.4032, -18.7711],
            [-44.4021, -18.7712],
          ],
        },
      },
    ],
  },
  null,
  2
);

const ALL_CATEGORIES: TrackCategory[] = [
  "GT3",
  "Stock Car",
  "F1",
  "Endurance",
  "IMSA",
  "WEC",
  "Clássicos",
  "Rua",
  "Indy",
  "Oval",
];

const ALL_SIMS: SimulatorName[] = [
  "iRacing",
  "ACC",
  "Assetto Corsa",
  "AMS2",
  "LMU",
  "GT7",
  "F1 24/25",
  "rFactor 2",
];

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function ImportTrackForm({ baseSlugs }: { baseSlugs: string[] }) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [city, setCity] = React.useState("");
  const [countryCode, setCountryCode] = React.useState("BR");
  const [countryNamePt, setCountryNamePt] = React.useState("Brasil");
  const [layoutName, setLayoutName] = React.useState("Traçado Principal");
  const [difficulty, setDifficulty] =
    React.useState<DifficultyLevel>("Intermediário");
  const [categories, setCategories] = React.useState<TrackCategory[]>([
    "GT3",
    "Stock Car",
  ]);
  const [simulators, setSimulators] = React.useState<SimulatorName[]>([
    "Assetto Corsa",
    "AMS2",
  ]);
  const [summary, setSummary] = React.useState("");
  const [historyText, setHistoryText] = React.useState("");
  const [triviaText, setTriviaText] = React.useState("");
  const [geojson, setGeojson] = React.useState("");
  const [submitError, setSubmitError] = React.useState("");

  const preview = React.useMemo(() => {
    if (!geojson.trim()) return { data: null, error: "" };
    try {
      const res = parseGeoJsonToLayout(geojson, layoutName || "Traçado");
      return { data: res, error: "" };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : "GeoJSON inválido",
      };
    }
  }, [geojson, layoutName]);

  function toggleCategory(cat: TrackCategory) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleSimulator(sim: SimulatorName) {
    setSimulators((prev) =>
      prev.includes(sim) ? prev.filter((s) => s !== sim) : [...prev, sim]
    );
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setGeojson(reader.result);
        if (!name) {
          setName(file.name.replace(/\.(geo)?json$/i, ""));
        }
      }
    };
    reader.readAsText(file);
  }

  function loadExample() {
    setGeojson(EXAMPLE_GEOJSON);
    if (!name) setName("Circuito dos Cristais (Exemplo)");
    if (!city) setCity("Curvelo");
    if (!summary) {
      setSummary(
        "Circuito mineiro com traçado técnico e variação de elevação para Stock Car e GT."
      );
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    if (!preview.data) {
      setSubmitError(
        preview.error || "Forneça um GeoJSON válido antes de salvar."
      );
      return;
    }

    const baseSlug = slugify(name) || `custom-${Date.now()}`;
    const existingCustomSlugs = loadStudyState().customTracks.map((t) => t.slug);
    const conflict =
      baseSlugs.includes(baseSlug) || existingCustomSlugs.includes(baseSlug);
    const slug = conflict
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const history = historyText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const trivia = triviaText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const newTrack: Track = {
      slug,
      name: name.trim(),
      aka: [],
      countryCode: (countryCode || "BR").toUpperCase().slice(0, 2),
      countryNamePt: (countryNamePt || "Brasil").trim(),
      city: (city || "Local").trim(),
      region: (city || "Custom").trim(),
      trackType: "Circuito importado (GeoJSON)",
      difficulty,
      guideMaturity: "base_tecnica",
      categories: categories.length > 0 ? categories : ["GT3"],
      simulators:
        simulators.length > 0 ? simulators : ["Assetto Corsa", "AMS2"],
      summary:
        summary.trim() ||
        `${name.trim()} importado localmente via GeoJSON com detecção automática de curvas e setores.`,
      history:
        history.length > 0
          ? history
          : [
              `Circuito ${name.trim()} adicionado localmente neste navegador a partir de coordenadas reais GeoJSON.`,
            ],
      trivia:
        trivia.length > 0
          ? trivia
          : [
              `Extensão calculada a partir do GPS: ${(preview.data.layout.lengthM / 1000).toFixed(3)} km.`,
              `${preview.data.layout.corners.length} curvas detectadas automaticamente pela geometria.`,
            ],
      technicalProfile: {
        downforce: "Médio (ajuste conforme o carro usado no simulador)",
        braking: "Baseado nas curvas de maior severidade detectadas no mapa",
        tyreWear: "Médio",
        overtaking: "Analise as retas antes dos pontos de frenagem forte",
        weatherNote: "Pista importada — configure clima e temperatura no simulador.",
      },
      classGuides: {
        gt3: "Estude as curvas de severidade 3 e 4 marcadas no mapa para definir suas referências de frenagem.",
        f1: "Aproveite o downforce nas curvas de severidade 1 e 2 e priorize saída limpa antes das retas.",
      },
      commonMistakes: [
        "Frear tarde antes de confirmar as referências visuais do simulador.",
      ],
      layouts: [preview.data.layout],
      isCustom: true,
    };

    try {
      saveCustomTrack(newTrack);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Erro ao salvar a pista.");
      return;
    }
    router.push(`/tracks/${newTrack.slug}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-[var(--accent)]" />
            Dados do Circuito & GeoJSON Real
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Nome do Circuito *
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Circuito dos Cristais"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Nome do Traçado
              </label>
              <Input
                value={layoutName}
                onChange={(e) => setLayoutName(e.target.value)}
                placeholder="Traçado Principal"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Cidade
              </label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex.: Curvelo"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                  Sigla
                </label>
                <Input
                  maxLength={2}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                  placeholder="BR"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                  País
                </label>
                <Input
                  value={countryNamePt}
                  onChange={(e) => setCountryNamePt(e.target.value)}
                  placeholder="Brasil"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Dificuldade
              </label>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as DifficultyLevel)
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm"
              >
                <option value="Iniciante">Iniciante</option>
                <option value="Intermediário">Intermediário</option>
                <option value="Avançado">Avançado</option>
                <option value="Extremo">Extremo</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Resumo rápido
              </label>
              <Input
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Descrição curta do traçado..."
              />
            </div>
          </div>

          {/* Categorias */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--muted)]">
              Categorias
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((cat) => {
                const active = categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={cn(
                      "rounded border px-2.5 py-1 text-xs font-medium cursor-pointer",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Simuladores */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--muted)]">
              Simuladores
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SIMS.map((sim) => {
                const active = simulators.includes(sim);
                return (
                  <button
                    key={sim}
                    type="button"
                    onClick={() => toggleSimulator(sim)}
                    className={cn(
                      "rounded border px-2.5 py-1 text-xs font-medium cursor-pointer",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    )}
                  >
                    {sim}
                  </button>
                );
              })}
            </div>
          </div>

          {/* GeoJSON */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-[var(--muted)]">
                GeoJSON do Traçado (LineString do OpenStreetMap / Overpass Turbo) *
              </label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={loadExample}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Carregar exemplo
                </Button>
                <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium hover:bg-[var(--surface-elevated)]">
                  <Upload className="h-3.5 w-3.5" />
                  Arquivo .geojson
                  <input
                    type="file"
                    accept=".json,.geojson"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <Textarea
              required
              value={geojson}
              onChange={(e) => setGeojson(e.target.value)}
              placeholder='Cole aqui o JSON contendo {"type":"FeatureCollection", ... "geometry":{"type":"LineString","coordinates":[[lon,lat], ...]}}'
              className="min-h-[160px] font-mono-telemetry text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                História (um parágrafo por linha)
              </label>
              <Textarea
                value={historyText}
                onChange={(e) => setHistoryText(e.target.value)}
                placeholder="Inaugurado em..."
                className="min-h-[84px] text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Curiosidades (uma por linha)
              </label>
              <Textarea
                value={triviaText}
                onChange={(e) => setTriviaText(e.target.value)}
                placeholder="Curva famosa..."
                className="min-h-[84px] text-xs"
              />
            </div>
          </div>

          {submitError && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-xs text-[var(--status-danger)]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={!preview.data}>
              <Upload className="h-4 w-4" />
              Salvar no Navegador e Abrir Pista
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview instantâneo do traçado */}
      <Card className="lg:col-span-5 h-fit">
        <CardHeader>
          <CardTitle>Pré-visualização Vetorial</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!geojson.trim() ? (
            <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-[var(--border)] bg-[var(--bg)]/50 p-6 text-center text-xs text-[var(--muted)]">
              Cole um GeoJSON à esquerda ou clique em{" "}
              <strong className="mx-1 text-[var(--text)]">
                Carregar exemplo
              </strong>{" "}
              para visualizar a projeção do traçado e as curvas detectadas.
            </div>
          ) : preview.error ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-6 text-center text-xs text-[var(--status-danger)]">
              {preview.error}
            </div>
          ) : preview.data ? (
            <>
              <div className="telemetry-grid flex h-64 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] p-4">
                <svg
                  viewBox={preview.data.layout.viewBox}
                  className="h-full w-full"
                >
                  <path
                    d={preview.data.layout.svgPath}
                    fill="none"
                    stroke="var(--track-halo)"
                    strokeWidth="22"
                    strokeLinejoin="round"
                  />
                  <path
                    d={preview.data.layout.sectorPaths[0]}
                    fill="none"
                    stroke="var(--sector-1)"
                    strokeWidth="8"
                    strokeLinejoin="round"
                  />
                  <path
                    d={preview.data.layout.sectorPaths[1]}
                    fill="none"
                    stroke="var(--sector-2)"
                    strokeWidth="8"
                    strokeLinejoin="round"
                  />
                  <path
                    d={preview.data.layout.sectorPaths[2]}
                    fill="none"
                    stroke="var(--sector-3)"
                    strokeWidth="8"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={preview.data.layout.startFinish.x}
                    cy={preview.data.layout.startFinish.y}
                    r="12"
                    fill="var(--accent)"
                  />
                  {preview.data.layout.corners.map((c) => (
                    <g key={c.id}>
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r="11"
                        fill="var(--surface)"
                        stroke="var(--accent)"
                        strokeWidth="2"
                      />
                      <text
                        x={c.x}
                        y={c.y + 3.5}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill="var(--text)"
                      >
                        {c.code}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-md bg-[var(--surface-elevated)]/60 p-3 text-xs">
                <div>
                  <div className="text-[10px] uppercase text-[var(--muted)]">
                    Extensão GPS
                  </div>
                  <div className="font-mono-telemetry font-bold">
                    {formatLengthKm(preview.data.layout.lengthM)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[var(--muted)]">
                    Curvas detectadas
                  </div>
                  <div className="font-mono-telemetry font-bold">
                    {preview.data.layout.corners.length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[var(--muted)]">
                    Pontos GPS
                  </div>
                  <div className="font-mono-telemetry font-bold">
                    {preview.data.pointCount}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--status-ok)]">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  Traçado válido pronto para salvar neste navegador.
                </span>
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>
    </form>
  );
}
