"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Download,
  Gauge,
  Layers,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  exportBackupJson,
  importBackupJson,
  useLocalStudyState,
} from "@/lib/browser-storage";
import { cn, countryCodeToFlag, statusMeta } from "@/lib/utils";
import type { TrackLayoutSummary, TrackSummary } from "@/types/track";

/** Só nome, bandeira e nomes de curva: a tela de progresso não desenha traçado. */
export type ProgressTrack = Pick<TrackSummary, "slug" | "name" | "countryCode"> & {
  layouts: Pick<TrackLayoutSummary, "id" | "corners">[];
};

interface ProgressViewProps {
  baseTracks: ProgressTrack[];
}

export function ProgressView({ baseTracks }: ProgressViewProps) {
  const { state, hydrated } = useLocalStudyState();
  const [backupMessage, setBackupMessage] = React.useState("");
  const [backupError, setBackupError] = React.useState("");

  const trackMap = React.useMemo(() => {
    const map = new Map<string, ProgressTrack>();
    for (const ct of state.customTracks) map.set(ct.slug, ct);
    for (const bt of baseTracks) {
      if (!map.has(bt.slug)) map.set(bt.slug, bt);
    }
    return map;
  }, [baseTracks, state.customTracks]);

  const studies = React.useMemo(
    () =>
      Object.values(state.studies).sort((a, b) =>
        b.updated_at.localeCompare(a.updated_at)
      ),
    [state.studies]
  );

  const focusCorners = React.useMemo(
    () =>
      Object.values(state.cornerNotes)
        .filter((n) => n.focus_flag === 1 || n.notes || n.braking_ref)
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [state.cornerNotes]
  );

  const masteredCount = studies.filter((s) => s.status === "dominado").length;
  const studyingCount = studies.filter((s) => s.status === "estudando").length;
  const toTrainCount = focusCorners.filter((c) => c.focus_flag === 1).length;
  const customCount = state.customTracks.length;

  const activeStudies = studies.filter(
    (s) => s.status !== "nao_iniciado" || s.best_lap_time || s.general_notes
  );

  function handleExportBackup() {
    setBackupError("");
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `setor-roxo-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage("Backup exportado com sucesso.");
    setTimeout(() => setBackupMessage(""), 3000);
  }

  function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError("");
    setBackupMessage("");
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result !== "string") return;
        const summary = importBackupJson(reader.result);
        setBackupMessage(
          `Importado: ${summary.studies} estudos, ${summary.corners} curvas e ${summary.customTracks} pistas customizadas.`
        );
      } catch (err) {
        setBackupError(
          err instanceof Error ? err.message : "Erro ao importar backup."
        );
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-mono-telemetry font-semibold uppercase tracking-wider text-[var(--accent)]">
            Telemetria Pessoal // Navegador Local
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Meu Progresso de Estudo
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Seus tempos, notas por curva e pistas importadas ficam salvos apenas
            neste navegador. Exporte um backup JSON para levar para outro PC.{" "}
            <Link
              href="/estudos"
              className="font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Ver Guia de Estudos →
            </Link>
          </p>
        </div>

        {/* Barra de Backup & Portabilidade */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportBackup}>
            <Download className="h-3.5 w-3.5" />
            Exportar Backup (.json)
          </Button>
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium hover:bg-[var(--surface-elevated)]">
            <Upload className="h-3.5 w-3.5" />
            Importar Backup (.json)
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {backupMessage && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-3 py-2 text-xs text-[var(--status-ok)]">
          <Check className="h-4 w-4 shrink-0" />
          <span>{backupMessage}</span>
        </div>
      )}
      {backupError && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-xs text-[var(--status-danger)]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{backupError}</span>
        </div>
      )}

      {/* Cards resumo */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Pistas Dominadas</span>
              <CheckCircle2 className="h-4 w-4 text-[var(--status-ok)]" />
            </div>
            <div className="mt-1 font-mono-telemetry text-2xl font-bold text-[var(--status-ok)]">
              {hydrated ? masteredCount : "—"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Em Estudo</span>
              <Gauge className="h-4 w-4 text-[var(--status-study)]" />
            </div>
            <div className="mt-1 font-mono-telemetry text-2xl font-bold text-[var(--status-study)]">
              {hydrated ? studyingCount : "—"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Curvas para Treinar</span>
              <BookmarkCheck className="h-4 w-4 text-[var(--status-danger)]" />
            </div>
            <div className="mt-1 font-mono-telemetry text-2xl font-bold text-[var(--status-danger)]">
              {hydrated ? toTrainCount : "—"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Pistas Importadas</span>
              <Layers className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-1 font-mono-telemetry text-2xl font-bold">
              {hydrated ? customCount : "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Tabela de pistas em estudo/dominadas */}
        <Card className="notebook-surface lg:col-span-7">
          <CardHeader>
            <CardTitle>Circuitos no Meu Caderno</CardTitle>
          </CardHeader>
          <CardContent>
            {!hydrated ? (
              <div className="p-6 text-center text-sm text-[var(--muted)]">
                Carregando anotações do navegador...
              </div>
            ) : activeStudies.length === 0 ? (
              <div className="rounded-md border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
                Você ainda não iniciou anotações em nenhuma pista. Abra um
                circuito no{" "}
                <Link href="/" className="text-[var(--accent)] hover:underline">
                  Catálogo
                </Link>{" "}
                e marque como <strong>Estudando</strong>.
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeStudies.map((s) => {
                  const track = trackMap.get(s.track_slug);
                  if (!track) return null;
                  const meta = statusMeta(s.status);
                  return (
                    <Link
                      key={s.track_slug}
                      href={`/tracks/${track.slug}`}
                      className="flex flex-col gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3 hover:border-[var(--accent)] transition-colors sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span>{countryCodeToFlag(track.countryCode)}</span>
                          <span className="font-display text-sm font-bold truncate">
                            {track.name}
                          </span>
                          <span
                            className={cn(
                              "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                              meta.badgeClass
                            )}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                          {s.simulator && <Badge>{s.simulator}</Badge>}
                          {s.car_class && <Badge>{s.car_class}</Badge>}
                          {s.best_lap_time && (
                            <span className="font-mono-telemetry text-[var(--text)]">
                              Melhor: <strong>{s.best_lap_time}</strong>
                            </span>
                          )}
                          {s.target_lap_time && (
                            <span className="font-mono-telemetry">
                              Meta: {s.target_lap_time}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lista de curvas marcadas / anotadas */}
        <Card className="notebook-surface lg:col-span-5">
          <CardHeader>
            <CardTitle>Curvas Anotadas & Pontos de Atenção</CardTitle>
          </CardHeader>
          <CardContent>
            {!hydrated ? (
              <div className="p-6 text-center text-sm text-[var(--muted)]">
                Carregando curvas...
              </div>
            ) : focusCorners.length === 0 ? (
              <div className="rounded-md border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
                Nenhuma curva marcada ou anotada ainda. Clique em qualquer curva
                no mapa de um circuito para registrar sua referência de frenagem.
              </div>
            ) : (
              <div className="space-y-2.5">
                {focusCorners.map((note) => {
                  const track = trackMap.get(note.track_slug);
                  if (!track) return null;
                  const layout =
                    track.layouts.find((l) => l.id === note.layout_id) ??
                    track.layouts[0];
                  const corner = layout.corners.find(
                    (c) => c.id === note.corner_id
                  );

                  return (
                    <Link
                      key={note.id}
                      href={`/tracks/${track.slug}?corner=${note.corner_id}`}
                      className="block rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3 hover:border-[var(--accent)] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text)] truncate">
                          {track.name}
                        </span>
                        {note.focus_flag === 1 && (
                          <span className="rounded-full border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--status-danger)]">
                            Treinar
                          </span>
                        )}
                      </div>
                      <div className="mt-1 font-mono-telemetry text-xs font-bold text-[var(--accent)]">
                        C{corner?.code ?? note.corner_id} ·{" "}
                        {corner?.name ?? note.corner_id}
                      </div>
                      {note.braking_ref && (
                        <p className="mt-1 text-xs text-[var(--text)]">
                          Frenagem: {note.braking_ref}
                        </p>
                      )}
                      {note.notes && (
                        <p className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">
                          {note.notes}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)] flex items-center justify-between">
              <span>Quer adicionar uma pista que falta?</span>
              <Link
                href="/import"
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
              >
                <Upload className="h-3.5 w-3.5" />
                Importar GeoJSON
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
