"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Layers,
  ListChecks,
  MapPin,
  RotateCcw,
  Route,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LEARNING_TRACKS,
  SCREEN_ANATOMY,
  STUDY_FAQ,
  STUDY_PHASES,
  SYSTEM_TOOLS,
  type StudyLevelId,
} from "@/data/study-guide";
import { cn } from "@/lib/utils";

const STUDY_CHECKLIST_STORAGE_KEY = "linha-ideal-study-method-v1";

export function StudyGuideView() {
  const [checkedPhases, setCheckedPhases] = React.useState<Record<string, boolean>>({});
  const [activeLevel, setActiveLevel] = React.useState<StudyLevelId>("iniciante");

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STUDY_CHECKLIST_STORAGE_KEY);
      if (raw) setCheckedPhases(JSON.parse(raw));
    } catch {
      // Ignora erro de acesso ao localStorage
    }
  }, []);

  function togglePhase(phaseId: string) {
    setCheckedPhases((prev) => {
      const next = { ...prev, [phaseId]: !prev[phaseId] };
      try {
        window.localStorage.setItem(STUDY_CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora erro de quota
      }
      return next;
    });
  }

  function resetChecklist() {
    setCheckedPhases({});
    try {
      window.localStorage.removeItem(STUDY_CHECKLIST_STORAGE_KEY);
    } catch {
      // Ignora erro de localStorage
    }
  }

  const completedPhases = STUDY_PHASES.filter((p) => checkedPhases[p.id]).length;
  const currentTrackLevel =
    LEARNING_TRACKS.find((lvl) => lvl.id === activeLevel) ?? LEARNING_TRACKS[0];

  const anatomyIcons = [CheckCircle2, SlidersHorizontal, MapPin, Compass];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 font-mono-telemetry text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            <BookOpen className="h-3.5 w-3.5" />
            Guia de Estudos // Método SETOR//ROXO
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Como Estudar uma Pista do Zero com o Sistema
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
            Aprenda a interpretar cada dado do mapa, das fichas de curva e do seu
            caderno local para ganhar ritmo rápido e consistência no simulador.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/tracks/interlagos">
            <Button size="sm">
              Testar em Interlagos
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" size="sm">
              Abrir Catálogo
            </Button>
          </Link>
        </div>
      </div>

      {/* Seção 1: Raio-X da Tela de Pista */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-xl font-bold tracking-tight">
            1. Raio-X da Tela de Pista
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Entenda o significado de cada selo, marcador do mapa e bloco da ficha técnica.
          </p>
        </div>

        {/* Legenda visual rápida dos marcadores reais */}
        <div className="telemetry-grid rounded-xl border border-[var(--border)] p-4">
          <div className="mb-2.5 font-mono-telemetry text-xs font-semibold text-[var(--accent)]">
            Legenda rápida dos sinais visuais
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-2.5 py-1 font-semibold text-[var(--status-ok)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Guia verificado (≥ 50% curado)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--muted-strong)]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Base geométrica OSM
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[var(--accent)]">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Curva-chave (define tempo de reta)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--text)]">
              <span className="h-2.5 w-2.5 rotate-45 bg-[var(--status-danger)]" aria-hidden="true" />
              Marcada para treinar
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--text)]">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--status-ok)]" aria-hidden="true" />
              Curva com nota salva
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-telemetry text-[11px] text-[var(--text)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--sector-1)]" />
                S1
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--sector-2)]" />
                S2
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--sector-3)]" />
                S3
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SCREEN_ANATOMY.map((card, idx) => {
            const Icon = anatomyIcons[idx] ?? Compass;
            return (
              <Card key={card.id} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default">{card.badge}</Badge>
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                  </div>
                  <CardTitle className="pt-1 text-base">{card.title}</CardTitle>
                  <p className="text-xs leading-relaxed text-[var(--muted)]">
                    {card.summary}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <ul className="space-y-1.5 text-[var(--text)]">
                    {card.howToRead.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="rounded-md border border-[var(--accent)]/25 bg-[var(--accent-soft)] p-2.5 text-[11px] leading-relaxed text-[var(--text)]">
                    <strong className="text-[var(--accent)]">Na prática: </strong>
                    {card.practicalTip}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Seção 2: Método em 5 Fases (Checklist reutilizável) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
              <ListChecks className="h-5 w-5 text-[var(--accent)]" />
              2. Roteiro Prático de Estudo em 5 Fases (~45 min)
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Checklist reutilizável salvo neste navegador para guiar sua preparação a cada nova etapa.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-telemetry text-xs font-semibold text-[var(--accent)]">
              {completedPhases}/{STUDY_PHASES.length} fases concluídas
            </span>
            {completedPhases > 0 && (
              <Button variant="outline" size="sm" onClick={resetChecklist}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar para nova pista
              </Button>
            )}
          </div>
        </div>

        {/* Barra de progresso */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)] border border-[var(--border)]">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${(completedPhases / STUDY_PHASES.length) * 100}%` }}
          />
        </div>

        <div className="space-y-3">
          {STUDY_PHASES.map((phase) => {
            const done = Boolean(checkedPhases[phase.id]);
            return (
              <Card
                key={phase.id}
                className={cn(
                  "transition-colors",
                  done && "border-[var(--status-ok-border)] bg-[var(--status-ok-bg)]"
                )}
              >
                <CardContent className="p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => togglePhase(phase.id)}
                        className="mt-1 h-4 w-4 accent-[var(--status-ok)] shrink-0"
                      />
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono-telemetry text-[11px] font-bold text-[var(--accent)]">
                            FASE {phase.phaseNumber}
                          </span>
                          <span className="font-display text-base font-bold">
                            {phase.title}
                          </span>
                          <span className="font-mono-telemetry text-[11px] text-[var(--muted)]">
                            · {phase.duration}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--muted)]">{phase.objective}</p>
                        <ul className="space-y-1 pt-1 text-xs text-[var(--text)]">
                          {phase.actions.map((act, idx) => (
                            <li key={idx} className="flex items-start gap-2 leading-relaxed">
                              <span className="font-mono-telemetry text-[10px] font-bold text-[var(--accent)] mt-0.5">
                                0{idx + 1}
                              </span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </label>

                    <Link
                      href={phase.appArea.href}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
                    >
                      {phase.appArea.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Seção 3: Trilhas Recomendadas por Nível */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
              <Route className="h-5 w-5 text-[var(--accent)]" />
              3. Trilha de Evolução por Nível
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Não sabe por onde começar? Escolha seu momento atual e siga a sequência de 3 pistas.
            </p>
          </div>

          <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 text-xs">
            {LEARNING_TRACKS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setActiveLevel(lvl.id)}
                className={cn(
                  "rounded px-3 py-1 font-semibold transition-colors cursor-pointer",
                  activeLevel === lvl.id
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                )}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{currentTrackLevel.label}</CardTitle>
            <p className="text-xs text-[var(--muted)]">{currentTrackLevel.subtitle}</p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {currentTrackLevel.steps.map((step) => (
              <Link
                key={step.href}
                href={step.href}
                className="group flex flex-col justify-between rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3.5 hover:border-[var(--accent)] transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-telemetry text-[11px] font-bold text-[var(--accent)]">
                      PASSO {step.order}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
                  </div>
                  <div className="font-display text-base font-bold group-hover:text-[var(--accent)] transition-colors">
                    {step.name}
                  </div>
                  <div className="font-mono-telemetry text-[11px] text-[var(--muted)]">
                    {step.meta}
                  </div>
                  <p className="pt-1 text-xs leading-relaxed text-[var(--text)]">
                    {step.focus}
                  </p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Seção 4: Quando usar cada ferramenta do sistema */}
      <section className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
            <Layers className="h-5 w-5 text-[var(--accent)]" />
            4. Quando Usar Cada Ferramenta do SETOR//ROXO
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Cada aba da barra superior resolve um momento específico da sua semana de corrida.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_TOOLS.map((tool) => (
            <Card key={tool.id} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{tool.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between space-y-3 text-xs leading-relaxed">
                <div className="space-y-2">
                  <p className="text-[var(--text)]">
                    <strong className="text-[var(--muted)]">Quando usar: </strong>
                    {tool.whenToUse}
                  </p>
                  <p className="text-[var(--muted)]">
                    <strong className="text-[var(--text)]">Como aproveitar: </strong>
                    {tool.bestPractice}
                  </p>
                </div>
                <Link
                  href={tool.href}
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline pt-1"
                >
                  {tool.routeLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Seção 5: Perguntas Frequentes */}
      <section className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
            <HelpCircle className="h-5 w-5 text-[var(--accent)]" />
            5. Dúvidas Frequentes
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {STUDY_FAQ.map((item) => (
            <Card key={item.question}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold leading-snug">
                  {item.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-[var(--muted)]">
                {item.answer}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
