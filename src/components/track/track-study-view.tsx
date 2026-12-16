"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Crown,
  ExternalLink,
  History,
  Mountain,
  NotebookPen,
  PlayCircle,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  Trophy,
  Wrench,
} from "lucide-react";
import { CornerGuide } from "@/components/track/corner-guide";
import { TrackMap } from "@/components/track/track-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  removeCustomTrack,
  saveTrackStudy,
  useLocalStudyState,
} from "@/lib/browser-storage";
import {
  cn,
  countryCodeToFlag,
  difficultyBadgeClass,
  directionLabel,
  formatLengthKm,
  isCuratedCorner,
  statusMeta,
} from "@/lib/utils";
import type {
  Corner,
  CornerNoteRecord,
  StudyStatus,
  Track,
} from "@/types/track";

interface TrackStudyViewProps {
  track: Track;
  initialCornerId?: string;
  initialLayoutId?: string;
}

const VIDEO_SIMS = ["iRacing", "ACC", "LMU", "AMS2", "F1 24", "GT7"] as const;

export function TrackStudyView({
  track,
  initialCornerId,
  initialLayoutId,
}: TrackStudyViewProps) {
  const router = useRouter();
  const { state, hydrated } = useLocalStudyState();

  const [layoutId, setLayoutId] = React.useState(() => {
    if (
      initialLayoutId &&
      track.layouts.some((l) => l.id === initialLayoutId)
    ) {
      return initialLayoutId;
    }
    return track.layouts[0].id;
  });
  const activeLayout =
    track.layouts.find((l) => l.id === layoutId) ?? track.layouts[0];
  // O recorde da pista é o do traçado principal; outro traçado só mostra o próprio.
  const lapRecord =
    activeLayout.lapRecord ??
    (activeLayout.id === track.layouts[0].id ? track.lapRecord : undefined);
  const curatedCount = activeLayout.corners.filter(isCuratedCorner).length;

  const [selectedCornerId, setSelectedCornerId] = React.useState(() => {
    if (
      initialCornerId &&
      activeLayout.corners.some((c) => c.id === initialCornerId)
    ) {
      return initialCornerId;
    }
    return activeLayout.corners[0]?.id ?? "";
  });

  const [activeTab, setActiveTab] = React.useState<string>("pilotagem");

  const storedStudy = state.studies[track.slug];

  const [status, setStatus] = React.useState<StudyStatus>("nao_iniciado");
  const [simulator, setSimulator] = React.useState<string>(
    track.simulators[0] ?? ""
  );
  const [carClass, setCarClass] = React.useState("GT3");
  const [targetLap, setTargetLap] = React.useState("");
  const [bestLap, setBestLap] = React.useState("");
  const [generalNotes, setGeneralNotes] = React.useState("");
  const [studySavedMsg, setStudySavedMsg] = React.useState("");
  const [saveError, setSaveError] = React.useState("");
  const [videoSim, setVideoSim] = React.useState<string>(
    track.simulators[0] ?? "iRacing"
  );

  // Sincroniza estado local quando localStorage hidrata
  React.useEffect(() => {
    if (!hydrated) return;
    if (storedStudy) {
      setStatus(storedStudy.status);
      setSimulator(storedStudy.simulator || track.simulators[0] || "");
      setCarClass(storedStudy.car_class || "GT3");
      setTargetLap(storedStudy.target_lap_time || "");
      setBestLap(storedStudy.best_lap_time || "");
      setGeneralNotes(storedStudy.general_notes || "");
    }
  }, [hydrated, storedStudy, track.simulators]);

  const cornerNotesMap = React.useMemo(() => {
    const map = new Map<string, CornerNoteRecord>();
    for (const note of Object.values(state.cornerNotes)) {
      if (note.track_slug === track.slug && note.layout_id === activeLayout.id) {
        map.set(note.corner_id, note);
      }
    }
    return map;
  }, [state.cornerNotes, track.slug, activeLayout.id]);

  const selectedCorner: Corner =
    activeLayout.corners.find((c) => c.id === selectedCornerId) ??
    activeLayout.corners[0];

  React.useEffect(() => {
    if (!activeLayout.corners.some((c) => c.id === selectedCornerId)) {
      setSelectedCornerId(activeLayout.corners[0]?.id ?? "");
    }
  }, [activeLayout, selectedCornerId]);

  // Navegação via teclado ← e → entre curvas
  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const idx = activeLayout.corners.findIndex(
        (c) => c.id === selectedCornerId
      );
      if (idx === -1) return;
      if (e.key === "ArrowLeft") {
        const prev =
          idx > 0
            ? activeLayout.corners[idx - 1]
            : activeLayout.corners[activeLayout.corners.length - 1];
        setSelectedCornerId(prev.id);
      } else {
        const next =
          idx < activeLayout.corners.length - 1
            ? activeLayout.corners[idx + 1]
            : activeLayout.corners[0];
        setSelectedCornerId(next.id);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeLayout.corners, selectedCornerId]);

  function persistStudy(nextStatus?: StudyStatus) {
    const effectiveStatus = nextStatus ?? status;
    setSaveError("");
    try {
      saveTrackStudy(track.slug, {
        status: effectiveStatus,
        simulator,
        car_class: carClass,
        target_lap_time: targetLap,
        best_lap_time: bestLap,
        general_notes: generalNotes,
      });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar o caderno.");
      return;
    }
    setStudySavedMsg("Salvo neste navegador");
    setTimeout(() => setStudySavedMsg(""), 2500);
  }

  function handleStatusQuickChange(newStatus: StudyStatus) {
    setStatus(newStatus);
    persistStudy(newStatus);
  }

  function handleDeleteCustom() {
    setSaveError("");
    try {
      removeCustomTrack(track.slug);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao excluir a pista.");
      return;
    }
    router.push("/");
  }

  const flaggedCorners = activeLayout.corners.filter((c) => {
    const n = cornerNotesMap.get(c.id);
    return Boolean(n && (n.focus_flag || n.notes || n.braking_ref));
  });

  const stMeta = statusMeta(status);
  const youtubeQuery = encodeURIComponent(
    `${track.name} ${activeLayout.name} ${videoSim} track guide onboard`
  );
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${youtubeQuery}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Navegação superior */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar ao Catálogo
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold",
              track.guideMaturity === "verificado"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--muted)]"
            )}
          >
            {track.guideMaturity === "verificado" ? (
              <>
                <CheckCircle2 className="h-3 w-3" />
                Guia curva a curva verificado
              </>
            ) : (
              <>
                <Compass className="h-3 w-3" />
                Base geométrica OSM (estimativa por raio)
              </>
            )}
          </span>
          <span className="text-[11px] text-[var(--muted)]">
            {curatedCount} de {activeLayout.corners.length} curvas com dica curada
          </span>

          {track.isCustom && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteCustom}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Excluir pista importada
            </Button>
          )}
        </div>
      </div>

      {/* Header técnico do circuito */}
      <div className="mb-6 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span className="text-lg leading-none" aria-hidden="true">
                {countryCodeToFlag(track.countryCode)}
              </span>
              <span>
                {track.city}
                {track.region ? `, ${track.region}` : ""} —{" "}
                {track.countryNamePt}
              </span>
              <span>·</span>
              <span>{track.trackType}</span>
              {track.fiaGrade && (
                <span className="rounded border border-[var(--border)] bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono-telemetry text-[10px] font-semibold text-[var(--text)]">
                  {track.fiaGrade}
                </span>
              )}
              {track.circuitStatus === "historico" && (
                <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Histórico / Desativado
                </span>
              )}
              {track.circuitStatus === "temporario" && (
                <span className="rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                  Circuito Temporário
                </span>
              )}
              {track.openedYear && (
                <>
                  <span>·</span>
                  <span className="font-mono-telemetry">
                    Desde {track.openedYear}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {track.name}
            </h1>
            <p className="max-w-3xl text-sm text-[var(--muted)]">
              {track.summary}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {track.categories.map((cat) => (
                <Badge key={cat} variant="default">
                  {cat}
                </Badge>
              ))}
              {track.simulators.map((sim) => (
                <Badge key={sim} variant="outline">
                  {sim}
                </Badge>
              ))}
              <span
                className={cn(
                  "rounded border px-2 py-0.5 text-[11px] font-medium",
                  difficultyBadgeClass(track.difficulty)
                )}
              >
                {track.difficulty}
              </span>
            </div>

            {track.majorEvents && track.majorEvents.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)]">
                  <Trophy className="h-3 w-3 text-[var(--accent)]" />
                  Grandes Provas:
                </span>
                {track.majorEvents.map((ev) => {
                  const isCurrent = ev.layoutId === activeLayout.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setLayoutId(ev.layoutId)}
                      title={`Carregar traçado usado na prova (${ev.durationOrDistance})`}
                      className={cn(
                        "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                        isCurrent
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--text)]"
                      )}
                    >
                      {ev.tripleCrown && <Crown className="h-3 w-3" />}
                      {ev.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Controle rápido de estudo e seletor de layout */}
          <div className="flex flex-col gap-2.5 shrink-0 lg:items-end">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "nao_iniciado", label: "Não iniciada" },
                  { id: "estudando", label: "Estudando" },
                  { id: "dominado", label: "Dominada" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleStatusQuickChange(opt.id)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                    status === opt.id
                      ? statusMeta(opt.id).badgeClass
                      : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--text)]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {track.layouts.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[var(--muted)]">Traçado:</span>
                {track.layouts.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLayoutId(l.id)}
                    className={cn(
                      "rounded border px-2.5 py-1 text-xs font-medium cursor-pointer",
                      l.id === activeLayout.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    )}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            )}

            <div className="text-[11px] text-[var(--muted)] font-mono-telemetry">
              Status atual:{" "}
              <span className="font-semibold text-[var(--text)]">
                {stMeta.label}
              </span>
              {studySavedMsg ? ` · ${studySavedMsg}` : ""}
            </div>
            {saveError && (
              <div className="flex max-w-sm items-start gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{saveError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Barra de dados técnicos do circuito */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--border)] pt-4 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-md bg-[var(--surface-elevated)]/60 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Extensão
            </div>
            <div className="font-mono-telemetry text-sm font-bold">
              {formatLengthKm(activeLayout.lengthM)}
            </div>
          </div>
          <div className="rounded-md bg-[var(--surface-elevated)]/60 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Curvas
            </div>
            <div className="font-mono-telemetry text-sm font-bold">
              {activeLayout.corners.length}
            </div>
          </div>
          <div className="rounded-md bg-[var(--surface-elevated)]/60 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Sentido
            </div>
            <div className="flex items-center gap-1 text-sm font-semibold">
              {activeLayout.direction === "clockwise" ? (
                <RotateCw className="h-3.5 w-3.5 text-[var(--accent)]" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5 text-[var(--accent)]" />
              )}
              {directionLabel(activeLayout.direction)}
            </div>
          </div>
          <div className="rounded-md bg-[var(--surface-elevated)]/60 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] flex items-center gap-1">
              <Mountain className="h-3 w-3" />
              Altitude
            </div>
            <div className="font-mono-telemetry text-sm font-bold">
              {track.elevationM !== undefined ? `${track.elevationM} m` : "—"}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-2 lg:col-span-1 rounded-md bg-[var(--surface-elevated)]/60 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] flex items-center gap-1">
              <Trophy className="h-3 w-3 text-[var(--accent)]" />
              Recorde Oficial
            </div>
            <div
              className="font-mono-telemetry text-xs font-bold truncate"
              title={
                lapRecord
                  ? `${lapRecord.time} — ${lapRecord.driver} (${lapRecord.car}, ${lapRecord.year})`
                  : ""
              }
            >
              {lapRecord
                ? `${lapRecord.time} (${lapRecord.driver.split(" ").pop()})`
                : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Área Principal: Mapa Interativo + Guia Curva a Curva */}
      <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <TrackMap
            layout={activeLayout}
            selectedCornerId={selectedCorner.id}
            onSelectCorner={(c) => setSelectedCornerId(c.id)}
            cornerNotesMap={cornerNotesMap}
          />
        </div>

        <div className="lg:col-span-5">
          <CornerGuide
            trackSlug={track.slug}
            trackName={track.name}
            layoutId={activeLayout.id}
            layoutName={activeLayout.name}
            corners={activeLayout.corners}
            selectedCorner={selectedCorner}
            onSelectCorner={(c) => setSelectedCornerId(c.id)}
            noteRecord={cornerNotesMap.get(selectedCorner.id)}
          />
        </div>
      </div>

      {/* Abas de aprofundamento */}
      <div className="space-y-4">
        <Tabs
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            {
              id: "pilotagem",
              label: "Pilotagem & Setup",
              icon: <Wrench className="h-3.5 w-3.5" />,
            },
            {
              id: "historia",
              label: "História & Curiosidades",
              icon: <History className="h-3.5 w-3.5" />,
            },
            {
              id: "caderno",
              label: `Meu Caderno de Estudo (${flaggedCorners.length})`,
              icon: <NotebookPen className="h-3.5 w-3.5" />,
            },
          ]}
        />

        {activeTab === "pilotagem" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
              {[
                { label: "Downforce", val: track.technicalProfile.downforce },
                { label: "Freios", val: track.technicalProfile.braking },
                { label: "Pneus", val: track.technicalProfile.tyreWear },
                { label: "Ultrapassagem", val: track.technicalProfile.overtaking },
                { label: "Clima / Pista", val: track.technicalProfile.weatherNote },
              ].map((item) => (
                <Card key={item.label}>
                  <CardHeader className="pb-1">
                    <CardTitle className="text-xs uppercase tracking-wider text-[var(--accent)]">
                      {item.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-[var(--text)]">
                    {item.val}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Guia GT3 / Stock Car / Endurance</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-[var(--muted)]">
                  {track.classGuides.gt3}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Guia F1 / Open-Wheel</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-[var(--muted)]">
                  {track.classGuides.f1}
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Erros Comuns no Sim Racing</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-[var(--text)]">
                    {track.commonMistakes.map((mistake, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 font-mono-telemetry text-[11px] font-bold text-rose-500">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PlayCircle className="h-4 w-4 text-[var(--accent)]" />
                    Vídeos Onboard & Track Guides
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <p className="text-[var(--muted)] leading-relaxed">
                    Escolha o simulador para buscar diretamente referências
                    visuais de onboard e voltas guiadas no YouTube:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {VIDEO_SIMS.map((sim) => (
                      <button
                        key={sim}
                        type="button"
                        onClick={() => setVideoSim(sim)}
                        className={cn(
                          "rounded border px-2.5 py-1 text-xs font-medium cursor-pointer",
                          videoSim === sim
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border)] text-[var(--muted)]"
                        )}
                      >
                        {sim}
                      </button>
                    ))}
                  </div>
                  <a
                    href={youtubeSearchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:brightness-110 transition-all"
                  >
                    Buscar Track Guide ({videoSim}) no YouTube
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "historia" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                  História do Autódromo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed text-[var(--text)]">
                {track.historyTimeline && track.historyTimeline.length > 0 && (
                  <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3.5">
                    <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                      Evolução do Traçado
                    </div>
                    <ol className="relative space-y-3 border-l border-[var(--border)] pl-4">
                      {track.historyTimeline.map((m, idx) => (
                        <li key={idx} className="relative">
                          <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-[var(--accent)]" />
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-telemetry text-xs font-bold text-[var(--accent)]">
                              {m.year}
                            </span>
                            <span className="text-xs font-semibold text-[var(--text)]">
                              {m.title}
                            </span>
                            {m.lengthChange && (
                              <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono-telemetry text-[10px] text-[var(--muted)]">
                                {m.lengthChange}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">
                            {m.description}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {track.history.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {lapRecord && (
                  <div className="mt-4 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-3 text-xs">
                    <div className="font-semibold uppercase tracking-wider text-[var(--accent)]">
                      Recorde Oficial de Volta · {activeLayout.name}
                    </div>
                    <div className="mt-1 font-mono-telemetry text-sm font-bold">
                      {lapRecord.time} — {lapRecord.driver}
                    </div>
                    <div className="text-[var(--muted)]">
                      {lapRecord.car} ({lapRecord.year})
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Curiosidades & Fatos Técnicos</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm leading-relaxed">
                  {track.trivia.map((fact, idx) => (
                    <li
                      key={idx}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3"
                    >
                      <span className="mr-2 font-mono-telemetry text-xs font-bold text-[var(--accent)]">
                        #{idx + 1}
                      </span>
                      {fact}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {track.majorEvents && track.majorEvents.length > 0 && (
              <Card className="lg:col-span-12">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-[var(--accent)]" />
                    Grandes Provas Realizadas Aqui
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {track.majorEvents.map((ev) => {
                    const evLayout =
                      track.layouts.find((l) => l.id === ev.layoutId) ??
                      track.layouts[0];
                    return (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3.5 space-y-2.5"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <Badge variant="default">{ev.series}</Badge>
                            {ev.tripleCrown && (
                              <Badge variant="accent">
                                <Crown className="h-3 w-3" />
                                Tríplice Coroa
                              </Badge>
                            )}
                          </div>
                          <h4 className="font-display text-sm font-bold pt-1">
                            {ev.name}
                          </h4>
                          <div className="font-mono-telemetry text-[11px] text-[var(--muted)]">
                            {ev.durationOrDistance} · {ev.typicalMonth}
                          </div>
                          <p className="text-xs leading-relaxed text-[var(--text)] pt-1">
                            {ev.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setLayoutId(ev.layoutId)}
                          className="inline-flex items-center justify-between rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium hover:border-[var(--accent)] text-[var(--accent)] cursor-pointer"
                        >
                          <span>Traçado: {evLayout.name}</span>
                          <span>
                            {ev.layoutId === activeLayout.id
                              ? "Ativo"
                              : "Carregar"}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === "caderno" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Meu Caderno de Pista (Navegador)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    persistStudy();
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                        Status de Domínio
                      </label>
                      <select
                        value={status}
                        onChange={(e) =>
                          setStatus(e.target.value as StudyStatus)
                        }
                        className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm"
                      >
                        <option value="nao_iniciado">Não iniciada</option>
                        <option value="estudando">Estudando</option>
                        <option value="dominado">Dominada</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                        Simulador Principal
                      </label>
                      <Input
                        value={simulator}
                        onChange={(e) => setSimulator(e.target.value)}
                        placeholder="Ex.: iRacing, ACC, LMU, AMS2..."
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                        Categoria / Carro
                      </label>
                      <Input
                        value={carClass}
                        onChange={(e) => setCarClass(e.target.value)}
                        placeholder="Ex.: GT3 (992), Stock Car, F4..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                          Tempo Alvo
                        </label>
                        <Input
                          value={targetLap}
                          onChange={(e) => setTargetLap(e.target.value)}
                          placeholder="1:31.500"
                          className="font-mono-telemetry"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                          Melhor Volta
                        </label>
                        <Input
                          value={bestLap}
                          onChange={(e) => setBestLap(e.target.value)}
                          placeholder="1:32.140"
                          className="font-mono-telemetry"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                      Anotações Gerais da Pista (setup, pressão de pneus, estratégia)
                    </label>
                    <Textarea
                      value={generalNotes}
                      onChange={(e) => setGeneralNotes(e.target.value)}
                      placeholder="Ex.: Pressão alvo 26.8 PSI quente, BB 56.2%, evitar zebra da T14..."
                      className="min-h-[120px]"
                    />
                  </div>

                  {saveError && (
                    <div className="flex items-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{saveError}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      {studySavedMsg && (
                        <span className="inline-flex items-center gap-1">
                          <Check className="h-3.5 w-3.5" />
                          {studySavedMsg}
                        </span>
                      )}
                    </span>
                    <Button type="submit">
                      <Save className="h-4 w-4" />
                      Salvar Caderno
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Curvas Anotadas / Marcadas para Treinar</CardTitle>
              </CardHeader>
              <CardContent>
                {flaggedCorners.length === 0 ? (
                  <p className="text-sm text-[var(--muted)]">
                    Nenhuma curva anotada ainda neste traçado. Selecione uma curva
                    no mapa acima para adicionar sua referência de frenagem ou
                    marcar para treinar.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {flaggedCorners.map((c) => {
                      const n = cornerNotesMap.get(c.id)!;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedCornerId(c.id)}
                          className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-telemetry text-xs font-bold text-[var(--accent)]">
                              C{c.code} · {c.name}
                            </span>
                            {n.focus_flag === 1 && (
                              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-500">
                                Treinar
                              </span>
                            )}
                          </div>
                          {n.braking_ref && (
                            <p className="mt-1 text-xs text-[var(--text)]">
                              Ref.: {n.braking_ref}
                            </p>
                          )}
                          {n.notes && (
                            <p className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">
                              {n.notes}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
