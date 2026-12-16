"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  Flag,
  Gauge,
  Info,
  MessageSquarePlus,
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

  // Estado do formulário "Sugerir correção nesta curva"
  const [showSuggest, setShowSuggest] = React.useState(false);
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
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar a curva.");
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
      ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300"
      : selectedCorner.dangerLevel === "Médio"
        ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
        : "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";

  const dirText =
    selectedCorner.direction === "left"
      ? "Esquerda"
      : selectedCorner.direction === "right"
        ? "Direita"
        : "Chicane";

  return (
    <div className="flex flex-col rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {/* Navegação rápida entre curvas */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-3 py-2">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => prevCorner && onSelectCorner(prevCorner)}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Ant.
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => nextCorner && onSelectCorner(nextCorner)}
          >
            Próx.
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Toggle GT3 vs F1 */}
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11px]">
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

      {/* Strip horizontal de curvas */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border)] bg-[var(--bg)]/40 px-3 py-2">
        {corners.map((c) => {
          const active = c.id === selectedCorner.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCorner(c)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 font-mono-telemetry text-[11px] font-semibold transition-colors cursor-pointer",
                active
<<<<<<< Updated upstream
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--text)]"
=======
                  ? "bg-[var(--accent)] text-slate-950"
                  : c.isPriority
                    ? "border border-[var(--accent)]/40 bg-[var(--surface-elevated)] text-[var(--text)] hover:border-[var(--accent)]"
                    : "bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--text)]"
>>>>>>> Stashed changes
              )}
              title={c.isPriority ? `${c.name} (Curva-chave)` : c.name}
            >
              {c.code}
              {c.isPriority && (
                <Star
                  className={cn(
                    "h-2.5 w-2.5 fill-current",
                    active ? "text-slate-950" : "text-[var(--accent)]"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Origem da dica desta curva: escrita à mão ou estimada pela geometria */}
      {!isCuratedCorner(selectedCorner) && (
        <div className="flex items-start gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-[11px] text-amber-800 dark:text-amber-200">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>
            Estimativa geométrica pelo raio da curva — valide as placas de
            frenagem no seu simulador e sugira calibrações abaixo.
          </span>
        </div>
      )}

      {/* Ficha da curva selecionada */}
      <div className="space-y-4 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span className="font-mono-telemetry font-bold text-[var(--accent)]">
                CURVA {selectedCorner.code}
              </span>
              <span>·</span>
              <span>Setor {selectedCorner.sector}</span>
              <span>·</span>
              <span className="font-mono-telemetry">
                {Math.round(selectedCorner.marker * 100)}% da volta
              </span>
              <span>·</span>
              <span>{dirText}</span>
              {selectedCorner.radiusM && (
                <>
                  <span>·</span>
                  <span className="font-mono-telemetry">
                    R ~{Math.round(selectedCorner.radiusM)}m
                  </span>
                </>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold tracking-tight">
                {selectedCorner.name}
              </h3>
              {selectedCorner.isPriority && (
                <span className="inline-flex items-center gap-1 rounded border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  <Star className="h-2.5 w-2.5 fill-current" />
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
              "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold",
              dangerClass
            )}
          >
            <AlertTriangle className="h-3 w-3" />
            Risco {selectedCorner.dangerLevel}
          </span>
        </div>

        {/* Grade de parâmetros rápidos */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-2.5">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--muted)]">
              <Gauge className="h-3 w-3" />
              Marcha ({carClass.toUpperCase()})
            </div>
            <div className="mt-1 font-mono-telemetry text-sm font-bold">
              {carClass === "gt3"
                ? selectedCorner.gearGt3
                : selectedCorner.gearF1}
            </div>
          </div>

          <div className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-2.5">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--muted)]">
              <Compass className="h-3 w-3" />
              Apex
            </div>
            <div className="mt-1 text-sm font-semibold">
              {selectedCorner.apexType}
            </div>
          </div>

          <div className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-2.5">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--muted)]">
              <Flag className="h-3 w-3" />
              Severidade
            </div>
            <div className="mt-1.5 flex items-center gap-1">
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
            </div>
          </div>
        </div>

        {/* Dicas detalhadas */}
        <div className="space-y-2.5 text-xs leading-relaxed">
          <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Ponto de Frenagem
            </div>
            <p className="text-[var(--text)]">{selectedCorner.brakingPoint}</p>
          </div>

          <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Uso de Zebra
            </div>
            <p className="text-[var(--text)]">{selectedCorner.kerbAdvice}</p>
          </div>

          <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Técnica de Pilotagem
            </div>
            <p className="text-[var(--text)]">{selectedCorner.drivingTip}</p>
          </div>

          {selectedCorner.trap && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-3 w-3" />
                Armadilha Comum
              </div>
              <p className="text-[var(--text)]">{selectedCorner.trap}</p>
            </div>
          )}

          {(() => {
            const corpus = `${selectedCorner.brakingPoint} ${selectedCorner.drivingTip} ${selectedCorner.trap ?? ""}`.toLowerCase();
            const guide = corpus.includes("trail braking")
              ? { id: "trail-braking", label: "Guia de Trail Braking" }
              : /subester|understeer|sobrester|oversteer|sair de frente|traseira/.test(corpus)
                ? { id: "subesterco-sobresterco", label: "Subesterço vs. Sobresterço" }
                : { id: "linha-ideal", label: "Fundamentos de Linha Ideal" };
            return (
              <div className="flex justify-end">
                <Link
                  href={`/tecnica?guia=${guide.id}`}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline"
                >
                  {guide.label}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            );
          })()}
        </div>

        {/* Botão / painel de sugestão da comunidade */}
        <div className="border-t border-[var(--border)] pt-2.5">
          <button
            type="button"
            onClick={() => setShowSuggest((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            {showSuggest
              ? "Fechar sugestão de correção"
              : "Sugerir correção nesta curva"}
          </button>

          {showSuggest && (
            <div className="mt-2.5 space-y-2 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">
                  Calibrar C{selectedCorner.code} ({selectedCorner.name})
                </span>
                <select
                  value={suggestSim}
                  onChange={(e) => setSuggestSim(e.target.value)}
                  className="h-7 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-xs"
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
                className="min-h-[60px] text-xs"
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
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar relatório (Discord/GitHub)
                    </>
                  )}
                </Button>
                {githubIssueUrl && (
                  <a
                    href={githubIssueUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                  >
                    Abrir Issue no GitHub
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Anotação pessoal da curva (localStorage) */}
        <form
          onSubmit={handleSaveCornerNote}
          className="space-y-2.5 border-t border-[var(--border)] pt-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Minha Referência Nesta Curva
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={focusFlag}
                onChange={(e) => setFocusFlag(e.target.checked)}
                className="h-3.5 w-3.5 accent-rose-500"
              />
              <BookmarkCheck
                className={cn(
                  "h-3.5 w-3.5",
                  focusFlag ? "text-rose-500" : "text-[var(--muted)]"
                )}
              />
              <span>Marcar para treinar</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                value={brakingRef}
                onChange={(e) => setBrakingRef(e.target.value)}
                placeholder="Ex.: Placa de 100m no ACC / árvore à esquerda"
                className="h-8 text-xs"
              />
            </div>
            <div>
              <Input
                value={gearOverride}
                onChange={(e) => setGearOverride(e.target.value)}
                placeholder="Minha marcha"
                className="h-8 text-xs font-mono-telemetry"
              />
            </div>
          </div>

          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anotações pessoais: trail braking, ponto de aceleração, comportamento do carro..."
            className="min-h-[64px] text-xs"
          />

          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px]">
              {saveError && (
                <span className="inline-flex items-start gap-1 font-medium text-rose-500">
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  {saveError}
                </span>
              )}
              {savedToast && (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Salvo neste navegador
                </span>
              )}
            </div>
            <Button type="submit" size="sm">
              <Save className="h-3.5 w-3.5" />
              Salvar curva
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
