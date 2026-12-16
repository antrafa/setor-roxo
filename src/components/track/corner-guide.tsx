"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  Flag,
  Gauge,
  Info,
  MessageSquarePlus,
  NotebookPen,
  Save,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveCornerNote } from "@/lib/browser-storage";
import { cn, isCuratedCorner } from "@/lib/utils";
import type { Corner, CornerNoteRecord } from "@/types/track";

interface CornerGuideProps {
  trackSlug: string;
  trackName: string;
  layoutId: string;
  layoutName: string;
  corners: Corner[];
  selectedCorner: Corner;
  onSelectCorner: (corner: Corner) => void;
  noteRecord?: CornerNoteRecord;
}

const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO ?? "";

export function CornerGuide({
  trackSlug,
  trackName,
  layoutId,
  layoutName,
  corners,
  selectedCorner,
  onSelectCorner,
  noteRecord,
}: CornerGuideProps) {
  const [carClass, setCarClass] = React.useState<"gt3" | "f1">("gt3");
  const [brakingRef, setBrakingRef] = React.useState(
    noteRecord?.braking_ref ?? ""
  );
  const [gearOverride, setGearOverride] = React.useState(
    noteRecord?.gear_override ?? ""
  );
  const [focusFlag, setFocusFlag] = React.useState(
    Boolean(noteRecord?.focus_flag)
  );
  const [notes, setNotes] = React.useState(noteRecord?.notes ?? "");
  const [savedToast, setSavedToast] = React.useState(false);
  const [saveError, setSaveError] = React.useState("");

  const [suggestSim, setSuggestSim] = React.useState("ACC");
  const [suggestText, setSuggestText] = React.useState("");
  const [copiedSuggest, setCopiedSuggest] = React.useState(false);

  React.useEffect(() => {
    setBrakingRef(noteRecord?.braking_ref ?? "");
    setGearOverride(noteRecord?.gear_override ?? "");
    setFocusFlag(Boolean(noteRecord?.focus_flag));
    setNotes(noteRecord?.notes ?? "");
    setSavedToast(false);
    setSaveError("");
    setCopiedSuggest(false);
  }, [selectedCorner.id, layoutId, noteRecord]);

  const currentIdx = corners.findIndex((c) => c.id === selectedCorner.id);
  const prevCorner =
    currentIdx > 0 ? corners[currentIdx - 1] : corners[corners.length - 1];
  const nextCorner =
    currentIdx >= 0 && currentIdx < corners.length - 1
      ? corners[currentIdx + 1]
      : corners[0];

  function handleSaveCornerNote(e: React.FormEvent) {
    e.preventDefault();
    setSaveError("");
    try {
      saveCornerNote(trackSlug, {
        layout_id: layoutId,
        corner_id: selectedCorner.id,
        braking_ref: brakingRef,
        gear_override: gearOverride,
        focus_flag: focusFlag,
        notes,
      });
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Erro ao salvar a curva."
      );
      return;
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  function buildSuggestionMarkdown(): string {
    return [
      `### Correção sugerida — ${trackName} (${layoutName})`,
      `- **Curva:** C${selectedCorner.code} — ${selectedCorner.name}`,
      `- **Simulador / Categoria:** ${suggestSim}`,
      `- **Sugestão:** ${suggestText.trim() || "(descreva a placa de frenagem, marcha ou zebra correta)"}`,
    ].join("\n");
  }

  async function handleCopySuggestion() {
    try {
      await navigator.clipboard.writeText(buildSuggestionMarkdown());
      setCopiedSuggest(true);
      setTimeout(() => setCopiedSuggest(false), 2500);
    } catch {
      // Clipboard indisponível em contexto sem permissão
    }
  }

  const githubIssueUrl = GITHUB_REPO
    ? `https://github.com/${GITHUB_REPO}/issues/new?title=${encodeURIComponent(
        `[Correção Curva] ${trackName} — C${selectedCorner.code} (${selectedCorner.name})`
      )}&body=${encodeURIComponent(buildSuggestionMarkdown())}`
    : "";

  const dangerClass =
    selectedCorner.dangerLevel === "Alto"
      ? "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]"
      : selectedCorner.dangerLevel === "Médio"
        ? "border-[var(--status-study-border)] bg-[var(--status-study-bg)] text-[var(--status-study)]"
        : "border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok)]";

  const sectorColor =
    selectedCorner.sector === 1
      ? "var(--sector-1)"
      : selectedCorner.sector === 2
        ? "var(--sector-2)"
        : "var(--sector-3)";

  const dirText =
    selectedCorner.direction === "left"
      ? "Esquerda"
      : selectedCorner.direction === "right"
        ? "Direita"
        : "Chicane";

  const corpus =
    `${selectedCorner.brakingPoint} ${selectedCorner.drivingTip} ${selectedCorner.trap ?? ""}`.toLowerCase();
  const relatedGuide = corpus.includes("trail braking")
    ? { id: "trail-braking", label: "Guia de Trail Braking" }
    : /subester|understeer|sobrester|oversteer|sair de frente|traseira/.test(
          corpus
        )
      ? { id: "subesterco-sobresterco", label: "Subesterço vs. Sobresterço" }
      : { id: "linha-ideal", label: "Fundamentos de Linha Ideal" };

  return (
    <div className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {/* Zona A — Navegação de curvas + Toggle de classe */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => prevCorner && onSelectCorner(prevCorner)}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ant.</span>
          </Button>
          <span className="px-1 font-mono-telemetry text-xs font-medium text-[var(--muted-strong)]">
            {currentIdx + 1}/{corners.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => nextCorner && onSelectCorner(nextCorner)}
          >
            <span>Próx.</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setCarClass("gt3")}
            className={cn(
              "rounded px-2.5 py-0.5 font-semibold transition-colors cursor-pointer",
              carClass === "gt3"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            )}
          >
            GT3 / Stock
          </button>
          <button
            type="button"
            onClick={() => setCarClass("f1")}
            className={cn(
              "rounded px-2.5 py-0.5 font-semibold transition-colors cursor-pointer",
              carClass === "f1"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            )}
          >
            F1 / Open-Wheel
          </button>
        </div>
      </div>

      {/* Tira horizontal rolável com códigos das curvas */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2">
        {corners.map((c) => {
          const active = c.id === selectedCorner.id;
          const dotColor =
            c.sector === 1
              ? "var(--sector-1)"
              : c.sector === 2
                ? "var(--sector-2)"
                : "var(--sector-3)";
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCorner(c)}
              className={cn(
                "relative inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-mono-telemetry text-xs font-semibold transition-colors cursor-pointer",
                active
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : c.isPriority
                    ? "border border-[var(--accent-border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted-strong)] hover:text-[var(--text)]"
              )}
              title={c.isPriority ? `${c.name} (Curva-chave)` : c.name}
            >
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: active ? "currentColor" : dotColor,
                }}
                aria-hidden="true"
              />
              <span>{c.code}</span>
              {c.isPriority && (
                <Star
                  className={cn(
                    "h-2.5 w-2.5 fill-current",
                    active ? "text-[var(--accent-foreground)]" : "text-[var(--accent)]"
                  )}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Aviso quando estimativa geométrica */}
      {!isCuratedCorner(selectedCorner) && (
        <div className="flex items-start gap-2 border-b border-[var(--status-study-border)] bg-[var(--status-study-bg)] px-4 py-2 text-xs text-[var(--status-study)]">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Estimativa geométrica pelo raio da curva. Valide as placas de
            frenagem no simulador e sugira calibrações abaixo.
          </span>
        </div>
      )}

      {/* Zona B — Leitura de Referência Técnica */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span className="font-mono-telemetry font-bold text-[var(--accent)]">
                Curva {selectedCorner.code}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-telemetry font-semibold text-[var(--text)]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: sectorColor }}
                  aria-hidden="true"
                />
                S{selectedCorner.sector}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-telemetry">
                {Math.round(selectedCorner.marker * 100)}% da volta
              </span>
              <span aria-hidden="true">·</span>
              <span>{dirText}</span>
              {selectedCorner.radiusM && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-telemetry">
                    R ~{Math.round(selectedCorner.radiusM)}m
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-extrabold tracking-tight text-[var(--text)]">
                {selectedCorner.name}
              </h3>
              {selectedCorner.isPriority && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  Curva-chave
                </span>
              )}
            </div>

            {selectedCorner.officialName &&
              selectedCorner.officialName !== selectedCorner.name && (
                <p className="text-xs text-[var(--muted)]">
                  Oficial: {selectedCorner.officialName}
                </p>
              )}
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold shrink-0",
              dangerClass
            )}
          >
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            Risco {selectedCorner.dangerLevel}
          </span>
        </div>

        {/* Régua contínua de 3 parâmetros rápidos */}
        <dl className="grid grid-cols-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] divide-x divide-[var(--border)]">
          <div className="px-3 py-2.5">
            <dt className="flex items-center gap-1 text-xs font-medium text-[var(--muted)]">
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Marcha ({carClass.toUpperCase()})</span>
            </dt>
            <dd className="mt-1 font-mono-telemetry text-sm font-bold text-[var(--text)]">
              {carClass === "gt3"
                ? selectedCorner.gearGt3
                : selectedCorner.gearF1}
            </dd>
          </div>

          <div className="px-3 py-2.5">
            <dt className="flex items-center gap-1 text-xs font-medium text-[var(--muted)]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Apex</span>
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[var(--text)]">
              {selectedCorner.apexType}
            </dd>
          </div>

          <div className="px-3 py-2.5">
            <dt className="flex items-center gap-1 text-xs font-medium text-[var(--muted)]">
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Severidade</span>
            </dt>
            <dd className="mt-2 flex items-center gap-1" aria-label={`Severidade ${selectedCorner.severity} de 4`}>
              {[1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className={cn(
                    "h-2 flex-1 rounded-xs",
                    lvl <= selectedCorner.severity
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--border)]"
                  )}
                />
              ))}
            </dd>
          </div>
        </dl>

        {/* Blocos técnicos em lista estrutural limpa */}
        <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
          <div className="py-3">
            <h4 className="text-xs font-semibold text-[var(--accent)]">
              Ponto de frenagem
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
              {selectedCorner.brakingPoint}
            </p>
          </div>

          <div className="py-3">
            <h4 className="text-xs font-semibold text-[var(--muted-strong)]">
              Uso de zebra
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
              {selectedCorner.kerbAdvice}
            </p>
          </div>

          <div className="py-3">
            <h4 className="text-xs font-semibold text-[var(--status-ok)]">
              Técnica de pilotagem
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
              {selectedCorner.drivingTip}
            </p>
          </div>
        </div>

        {selectedCorner.trap && (
          <div className="rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Armadilha comum</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
              {selectedCorner.trap}
            </p>
          </div>
        )}

        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/tecnica?guia=${relatedGuide.id}`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              <span>{relatedGuide.label}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <details className="group">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--accent)] transition-colors">
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sugerir correção nesta curva</span>
              <ChevronDown
                className="h-3.5 w-3.5 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="mt-3 space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text)]">
                  Calibrar C{selectedCorner.code} ({selectedCorner.name})
                </span>
                <select
                  aria-label="Simulador da sugestão"
                  value={suggestSim}
                  onChange={(e) => setSuggestSim(e.target.value)}
                  className="h-7 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs text-[var(--text)]"
                >
                  <option value="ACC">ACC</option>
                  <option value="iRacing">iRacing</option>
                  <option value="LMU">LMU</option>
                  <option value="AMS2">AMS2</option>
                  <option value="F1 24/25">F1 24/25</option>
                  <option value="GT7">GT7</option>
                </select>
              </div>
              <Textarea
                value={suggestText}
                onChange={(e) => setSuggestText(e.target.value)}
                placeholder="Ex.: No ACC de GT3 a freada aqui é na placa de 80m, 2ª marcha, evitar zebra interna alta..."
                className="min-h-[68px] text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCopySuggestion}
                >
                  {copiedSuggest ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[var(--status-ok)]"
                        aria-hidden="true"
                      />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar relatório (Discord/GitHub)</span>
                    </>
                  )}
                </Button>
                {githubIssueUrl && (
                  <a
                    href={githubIssueUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                  >
                    <span>Abrir Issue no GitHub</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </details>
        </div>
      </div>

      {/* Zona C — Caderno Pessoal da Curva (plano de escrita distinto) */}
      <form
        onSubmit={handleSaveCornerNote}
        className="notebook-surface space-y-3 border-t-2 border-dashed p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <NotebookPen
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span className="font-display text-sm font-bold text-[var(--text)]">
              Minha referência nesta curva
            </span>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={focusFlag}
              onChange={(e) => setFocusFlag(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--status-danger)]"
            />
            <BookmarkCheck
              className={cn(
                "h-3.5 w-3.5",
                focusFlag ? "text-[var(--status-danger)]" : "text-[var(--muted)]"
              )}
              aria-hidden="true"
            />
            <span>Marcar para treinar</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor={`braking-ref-${selectedCorner.id}`}
              className="mb-1 block text-xs font-medium text-[var(--muted-strong)]"
            >
              Referência de frenagem
            </label>
            <Input
              id={`braking-ref-${selectedCorner.id}`}
              value={brakingRef}
              onChange={(e) => setBrakingRef(e.target.value)}
              placeholder="Ex.: Placa de 100m no ACC / árvore à esquerda"
              className="h-9 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor={`gear-override-${selectedCorner.id}`}
              className="mb-1 block text-xs font-medium text-[var(--muted-strong)]"
            >
              Minha marcha
            </label>
            <Input
              id={`gear-override-${selectedCorner.id}`}
              value={gearOverride}
              onChange={(e) => setGearOverride(e.target.value)}
              placeholder="Ex.: 2ª"
              className="h-9 text-sm font-mono-telemetry"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`corner-notes-${selectedCorner.id}`}
            className="mb-1 block text-xs font-medium text-[var(--muted-strong)]"
          >
            Anotações pessoais
          </label>
          <Textarea
            id={`corner-notes-${selectedCorner.id}`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Trail braking, ponto de aceleração, comportamento do carro..."
            className="min-h-[72px] text-sm"
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="text-xs">
            {saveError && (
              <span className="inline-flex items-start gap-1 font-medium text-[var(--status-danger)]">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                {saveError}
              </span>
            )}
            {savedToast && (
              <span className="inline-flex items-center gap-1 font-medium text-[var(--status-ok)]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Salvo neste navegador
              </span>
            )}
          </div>
          <Button type="submit" size="sm">
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salvar curva</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
