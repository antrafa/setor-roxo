"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Gauge,
  GraduationCap,
  Lightbulb,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TECHNIQUE_GUIDES, type TechniqueId } from "@/data/techniques";
import { cn } from "@/lib/utils";

const DRILL_STORAGE_KEY = "linha-ideal-drills-v1";

function TechniqueDiagram({ id }: { id: TechniqueId }) {
  if (id === "linha-ideal") {
    return (
      <svg
        viewBox="0 0 640 240"
        className="w-full h-auto rounded-md border border-[var(--border)] bg-[var(--bg)] telemetry-grid"
        role="img"
        aria-label="Diagrama comparando apex precoce e apex tardio antes de uma reta"
      >
        {/* Pista em 90 graus */}
        <path
          d="M 40 195 L 420 195 Q 520 195 520 100 L 520 20"
          fill="none"
          stroke="var(--track-halo)"
          strokeWidth="72"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        <path
          d="M 40 195 L 420 195 Q 520 195 520 100 L 520 20"
          fill="none"
          stroke="var(--surface-elevated)"
          strokeWidth="66"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        {/* Linha precoce (erro) */}
        <path
          d="M 55 168 L 280 172 Q 465 178 492 32"
          fill="none"
          stroke="#f43f5e"
          strokeWidth="3"
          strokeDasharray="6 5"
        />
        {/* Linha tardia ideal */}
        <path
          d="M 55 168 L 365 168 Q 495 168 505 26"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="4"
        />
        {/* Pontos de referência */}
        <circle cx="240" cy="168" r="5" fill="var(--sector-1)" />
        <text x="240" y="154" textAnchor="middle" fontSize="10" fill="var(--text)" className="font-mono-telemetry">
          Frenagem
        </text>
        <circle cx="430" cy="176" r="5" fill="#f43f5e" />
        <text x="388" y="218" textAnchor="middle" fontSize="10" fill="#fb7185" className="font-mono-telemetry">
          Apex precoce (sai largo)
        </text>
        <circle cx="478" cy="156" r="6" fill="var(--accent)" />
        <text x="462" y="128" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--accent)" className="font-mono-telemetry">
          Apex tardio (saída reta)
        </text>
        <text x="548" y="45" fontSize="10" fill="var(--sector-3)" className="font-mono-telemetry">
          Reta longa →
        </text>
      </svg>
    );
  }

  if (id === "trail-braking") {
    return (
      <svg
        viewBox="0 0 640 240"
        className="w-full h-auto rounded-md border border-[var(--border)] bg-[var(--bg)] telemetry-grid"
        role="img"
        aria-label="Gráfico de pressão de freio comparando trail braking ideal com soltura brusca"
      >
        {/* Eixos */}
        <line x1="60" y1="30" x2="60" y2="195" stroke="var(--border)" strokeWidth="1.5" />
        <line x1="60" y1="195" x2="600" y2="195" stroke="var(--border)" strokeWidth="1.5" />
        <text x="24" y="45" fontSize="10" fill="var(--muted)" className="font-mono-telemetry">100%</text>
        <text x="30" y="195" fontSize="10" fill="var(--muted)" className="font-mono-telemetry">0%</text>
        <text x="150" y="216" fontSize="10" fill="var(--muted)" className="font-mono-telemetry">Freada reta</text>
        <text x="305" y="216" fontSize="10" fill="var(--muted)" className="font-mono-telemetry">Turn-in</text>
        <text x="445" y="216" fontSize="10" fill="var(--accent)" className="font-mono-telemetry">Apex</text>
        <text x="545" y="216" fontSize="10" fill="var(--sector-3)" className="font-mono-telemetry">Saída</text>

        {/* Soltura brusca / coasting */}
        <path
          d="M 80 195 L 115 45 L 250 45 L 280 195 L 445 195"
          fill="none"
          stroke="#f43f5e"
          strokeWidth="3"
          strokeDasharray="6 5"
        />
        <text x="360" y="176" textAnchor="middle" fontSize="10" fill="#fb7185" className="font-mono-telemetry">
          Coasting (frente flutua)
        </text>

        {/* Traço ideal de trail braking + transição ao acelerador */}
        <path
          d="M 80 195 L 112 42 L 265 48 C 310 60 355 148 445 192"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="4"
        />
        <path
          d="M 435 195 C 475 165 510 75 585 48"
          fill="none"
          stroke="var(--sector-3)"
          strokeWidth="3.5"
        />
        <line x1="305" y1="35" x2="305" y2="195" stroke="var(--border)" strokeDasharray="3 3" />
        <line x1="445" y1="35" x2="445" y2="195" stroke="var(--accent)" strokeDasharray="3 3" strokeOpacity="0.6" />
        <text x="210" y="34" fontSize="10" fontWeight="700" fill="var(--accent)" className="font-mono-telemetry">
          Freio (rampa suave)
        </text>
        <text x="530" y="38" fontSize="10" fontWeight="700" fill="var(--sector-3)" className="font-mono-telemetry">
          Acelerador
        </text>
      </svg>
    );
  }

  if (id === "subesterco-sobresterco") {
    return (
      <svg
        viewBox="0 0 640 240"
        className="w-full h-auto rounded-md border border-[var(--border)] bg-[var(--bg)] telemetry-grid"
        role="img"
        aria-label="Diagrama comparando trajetória neutra, subesterço e sobresterço"
      >
        <path
          d="M 70 195 Q 110 75 340 60 L 570 60"
          fill="none"
          stroke="var(--track-halo)"
          strokeWidth="70"
        />
        <path
          d="M 70 195 Q 110 75 340 60 L 570 60"
          fill="none"
          stroke="var(--surface-elevated)"
          strokeWidth="64"
        />
        {/* Neutra */}
        <path d="M 75 190 Q 125 82 340 62 L 560 58" fill="none" stroke="var(--sector-3)" strokeWidth="3.5" />
        {/* Subesterço (sai aberto) */}
        <path d="M 75 190 Q 115 45 270 34" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
        {/* Sobresterço (traseira escapa e fecha o nariz) */}
        <path d="M 75 190 Q 155 115 245 102" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="6 4" />
        <text x="285" y="25" fontSize="10" fontWeight="700" fill="#38bdf8" className="font-mono-telemetry">
          Subesterço (dianteira escorrega para fora)
        </text>
        <text x="455" y="78" fontSize="10" fontWeight="700" fill="var(--sector-3)" className="font-mono-telemetry">
          Trajetória neutra
        </text>
        <text x="255" y="114" fontSize="10" fontWeight="700" fill="#fb7185" className="font-mono-telemetry">
          Sobresterço (traseira escapa)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 240"
      className="w-full h-auto rounded-md border border-[var(--border)] bg-[var(--bg)] telemetry-grid"
      role="img"
      aria-label="Comparação de velocidade e delta de tempo entre volta referência e volta com coasting"
    >
      <line x1="60" y1="30" x2="60" y2="195" stroke="var(--border)" strokeWidth="1.5" />
      <line x1="60" y1="195" x2="600" y2="195" stroke="var(--border)" strokeWidth="1.5" />
      {/* Velocidade volta referência */}
      <path
        d="M 80 55 L 185 55 C 230 95 270 155 320 155 C 375 155 445 95 585 48"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="4"
      />
      {/* Velocidade com hesitação no apex */}
      <path
        d="M 80 55 L 170 55 C 220 110 265 170 335 170 C 405 170 465 115 585 68"
        fill="none"
        stroke="#f43f5e"
        strokeWidth="3"
        strokeDasharray="6 5"
      />
      <text x="325" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)" className="font-mono-telemetry">
        V-mínima sustentada + retomada cedo
      </text>
      <text x="355" y="186" textAnchor="middle" fontSize="10" fill="#fb7185" className="font-mono-telemetry">
        Coasting derruba V-mínima e atrasa saída
      </text>
      <text x="580" y="38" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--sector-3)" className="font-mono-telemetry">
        Ganho acumulado na reta ↑
      </text>
    </svg>
  );
}

export function TechniqueGuides() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const guiaParam = searchParams.get("guia") as TechniqueId | null;

  const activeGuide =
    TECHNIQUE_GUIDES.find((g) => g.id === guiaParam) ?? TECHNIQUE_GUIDES[0];

  const [completedSteps, setCompletedSteps] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRILL_STORAGE_KEY);
      if (raw) setCompletedSteps(JSON.parse(raw));
    } catch {
      // Ignora erro de localStorage
    }
  }, []);

  function selectGuide(id: TechniqueId) {
    router.replace(`/tecnica?guia=${id}`, { scroll: false });
  }

  function toggleStep(stepId: string) {
    setCompletedSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      try {
        window.localStorage.setItem(DRILL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora erro de quota
      }
      return next;
    });
  }

  const doneCount = activeGuide.drill.steps.filter((s) => completedSteps[s.id]).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 font-mono-telemetry text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            <GraduationCap className="h-3.5 w-3.5" />
            Fundamentos de Pilotagem // Sim Racing
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Guias Técnicos de Pilotagem e Telemetria
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
            Conceitos essenciais aplicados direto nas curvas do catálogo: linha ideal,
            trail braking, equilíbrio de carro e leitura de volta para GT3, Stock Car e F1.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline shrink-0"
        >
          Explorar pistas para treinar
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Seletor de guias */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {TECHNIQUE_GUIDES.map((g) => {
          const active = g.id === activeGuide.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => selectGuide(g.id)}
              className={cn(
                "flex flex-col items-start rounded-lg border p-3.5 text-left transition-all cursor-pointer",
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/50"
              )}
            >
              <span
                className={cn(
                  "font-mono-telemetry text-[10px] font-bold uppercase tracking-wider",
                  active ? "text-[var(--accent)]" : "text-[var(--muted)]"
                )}
              >
                {g.badge}
              </span>
              <span className="mt-1 font-display text-base font-bold leading-snug">
                {g.shortTitle}
              </span>
              <span className="mt-1 text-xs text-[var(--muted)] line-clamp-2">
                {g.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Conteúdo do guia selecionado */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Coluna principal */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="accent">{activeGuide.badge}</Badge>
                <span className="font-mono-telemetry text-[11px] text-[var(--muted)]">
                  Diagrama de Referência
                </span>
              </div>
              <CardTitle className="text-xl pt-1">{activeGuide.title}</CardTitle>
              <p className="text-sm text-[var(--muted)]">{activeGuide.subtitle}</p>
            </CardHeader>
            <CardContent>
              <TechniqueDiagram id={activeGuide.id} />
            </CardContent>
          </Card>

          {/* Por que funciona */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[var(--accent)]" />
                Por que funciona na pista
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {activeGuide.whyItWorks.map((item) => (
                <div
                  key={item.title}
                  className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3.5"
                >
                  <h3 className="font-display text-sm font-bold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                    {item.body}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Referência ideal */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[var(--status-ok)]" />
                {activeGuide.idealReference.headline}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm">
                {activeGuide.idealReference.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                    <span className="leading-relaxed text-[var(--text)]">{pt}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Erros comuns */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[var(--status-danger)]" />
                Erros Comuns e Como Corrigir
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeGuide.faults.map((f) => (
                <div
                  key={f.name}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 space-y-1.5"
                >
                  <div className="font-display text-sm font-bold text-[var(--status-danger)]">
                    {f.name}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text)]">
                    <strong className="text-[var(--muted-strong)]">Sintoma:</strong> {f.symptom}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--status-ok)]">
                    <strong>Correção:</strong> {f.fix}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Barra lateral: carros, drill e pistas */}
        <div className="space-y-5 lg:col-span-4">
          {/* Diferenças por carro / ABS */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Gauge className="h-4 w-4 text-[var(--accent)]" />
                Diferenças por Categoria
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed">
              <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  {activeGuide.carNotes.absOnLabel}
                </div>
                <p className="text-[var(--text)]">{activeGuide.carNotes.absOn}</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                <div className="mb-1 text-xs font-semibold text-[var(--muted-strong)]">
                  {activeGuide.carNotes.absOffLabel}
                </div>
                <p className="text-[var(--text)]">{activeGuide.carNotes.absOff}</p>
              </div>
            </CardContent>
          </Card>

          {/* Drill interativo */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">{activeGuide.drill.title}</CardTitle>
                <span className="font-mono-telemetry text-[11px] font-semibold text-[var(--accent)]">
                  {doneCount}/{activeGuide.drill.steps.length}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)]">{activeGuide.drill.goal}</p>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {activeGuide.drill.steps.map((step, idx) => {
                const checked = Boolean(completedSteps[step.id]);
                return (
                  <label
                    key={step.id}
                    className={cn(
                      "flex items-start gap-2.5 rounded-lg border p-3 text-xs cursor-pointer transition-colors",
                      checked
                        ? "border-[var(--status-ok-border)] bg-[var(--status-ok-bg)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent-border)]"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStep(step.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[var(--status-ok)] shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[var(--text)]">
                        {idx + 1}. {step.title}
                      </div>
                      <p className="leading-relaxed text-[var(--muted)]">
                        {step.instruction}
                      </p>
                    </div>
                  </label>
                );
              })}
            </CardContent>
          </Card>

          {/* Pistas recomendadas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Compass className="h-4 w-4 text-[var(--accent)]" />
                Onde Treinar no Catálogo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {activeGuide.recommendedTracks.map((tr) => (
                <Link
                  key={tr.href}
                  href={tr.href}
                  className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)]/50 p-3 text-xs hover:border-[var(--accent)] transition-colors"
                >
                  <div>
                    <div className="font-semibold text-[var(--text)]">{tr.label}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--muted)]">{tr.focus}</div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
