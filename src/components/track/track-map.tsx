"use client";

import * as React from "react";
import {
  Crosshair,
  Layers,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Corner, CornerNoteRecord, TrackLayout } from "@/types/track";

export type LabelMode = "numbered" | "names";

interface TrackMapProps {
  layout: TrackLayout;
  selectedCornerId: string;
  onSelectCorner: (corner: Corner) => void;
  cornerNotesMap: Map<string, CornerNoteRecord>;
}

export function TrackMap({
  layout,
  selectedCornerId,
  onSelectCorner,
  cornerNotesMap,
}: TrackMapProps) {
  const [showSectors, setShowSectors] = React.useState(true);
  const [labelMode, setLabelMode] = React.useState<LabelMode>("names");
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const dragStartRef = React.useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  React.useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [layout.id]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-corner-node='true']")) {
      return;
    }
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  }

  function handlePointerUp() {
    setDragging(false);
    dragStartRef.current = null;
  }

  function resetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function focusSelectedCorner() {
    const corner = layout.corners.find((c) => c.id === selectedCornerId);
    const container = containerRef.current;
    if (!corner || !container) return;

    const parts = layout.viewBox.split(/\s+/).map(Number);
    const vbW = parts[2] || 1000;
    const vbH = parts[3] || 700;

    const rect = container.getBoundingClientRect();
    const targetZoom = 1.9;
    // Escala efetiva do SVG dentro do box preservando aspect ratio
    const scale = Math.min(rect.width / vbW, rect.height / vbH);
    const dxSvg = vbW / 2 - corner.x;
    const dySvg = vbH / 2 - corner.y;

    setZoom(targetZoom);
    setPan({
      x: dxSvg * scale * targetZoom,
      y: dySvg * scale * targetZoom,
    });
  }

  function getCornerTag(c: Corner): string {
    if (labelMode === "numbered") return `Curva ${c.code}`;
    return c.name || c.officialName || `Curva ${c.code}`;
  }

  const sectorColor = (sector: 1 | 2 | 3) =>
    sector === 1
      ? "var(--sector-1)"
      : sector === 2
        ? "var(--sector-2)"
        : "var(--sector-3)";

  const isDense = layout.corners.length > 20;
  const baseNodeR = isDense ? 8.5 : 11;
  const activeNodeR = isDense ? 12 : 14;
  const baseFontSize = isDense ? "8.5" : "9.5";
  const hasPriorityCorners = layout.corners.some((c) => c.isPriority);
  const bounds = layout.sectorBounds;
  const fmtPct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div className="flex flex-col rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {/* Barra de controles do mapa */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant={showSectors ? "default" : "outline"}
            size="sm"
            onClick={() => setShowSectors((v) => !v)}
            className="h-7 px-2.5 text-xs"
          >
            <Layers className="h-3.5 w-3.5" />
            Setores
          </Button>

          <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11px]">
            {(
              [
                { id: "numbered", label: "Números" },
                { id: "names", label: "Nomes" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLabelMode(opt.id)}
                className={cn(
                  "rounded px-2 py-0.5 font-medium transition-colors cursor-pointer",
                  labelMode === opt.id
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] font-semibold"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={focusSelectedCorner}
            className="h-7 px-2.5 text-xs"
            title="Dar zoom na curva selecionada"
          >
            <Crosshair className="h-3.5 w-3.5 text-[var(--accent)]" />
            Focar curva
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() =>
              setZoom((z) => Math.max(0.8, Number((z - 0.3).toFixed(2))))
            }
            aria-label="Diminuir zoom"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="w-11 text-center font-mono-telemetry text-[11px] text-[var(--muted)]">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() =>
              setZoom((z) => Math.min(3.5, Number((z + 0.3).toFixed(2))))
            }
            aria-label="Aumentar zoom"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={resetView}
            aria-label="Centralizar mapa"
            title="Centralizar mapa"
          >
            {zoom === 1 && pan.x === 0 && pan.y === 0 ? (
              <Maximize2 className="h-3.5 w-3.5" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>

      {/* Área SVG interativa */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={cn(
          "telemetry-grid relative h-[380px] sm:h-[460px] w-full overflow-hidden select-none touch-none bg-[var(--bg)]",
          dragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <div
          className="h-full w-full flex items-center justify-center transition-transform duration-100"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <svg
            viewBox={layout.viewBox}
            className="h-full w-full max-h-full max-w-full p-2"
            role="img"
            aria-label={`Mapa interativo de ${layout.name}`}
          >
            {/* Halo externo do asfalto */}
            <path
              d={layout.svgPath}
              fill="none"
              stroke="var(--track-halo)"
              strokeWidth="26"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Linha principal ou setores coloridos */}
            {showSectors ? (
              <>
                <path
                  d={layout.sectorPaths[0]}
                  fill="none"
                  stroke="var(--sector-1)"
                  strokeWidth="9"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <path
                  d={layout.sectorPaths[1]}
                  fill="none"
                  stroke="var(--sector-2)"
                  strokeWidth="9"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <path
                  d={layout.sectorPaths[2]}
                  fill="none"
                  stroke="var(--sector-3)"
                  strokeWidth="9"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <path
                d={layout.svgPath}
                fill="none"
                stroke="currentColor"
                className="text-slate-700 dark:text-slate-200"
                strokeWidth="9"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}

            {/* Marcador de Start / Finish e direção */}
            <g
              transform={`translate(${layout.startFinish.x}, ${layout.startFinish.y}) rotate(${layout.startFinish.angleDeg})`}
            >
              <line
                x1="0"
                y1="-16"
                x2="0"
                y2="16"
                stroke="var(--text)"
                strokeWidth="4"
              />
              <polygon
                points="18,0 6,-7 6,7"
                fill="var(--accent)"
                stroke="var(--bg)"
                strokeWidth="1.5"
              />
            </g>

            {/* Nós clicáveis das curvas */}
            {layout.corners.map((corner) => {
              const isSelected = corner.id === selectedCornerId;
              const note = cornerNotesMap.get(corner.id);
              const hasFocus = Boolean(note?.focus_flag);
              const hasNote = Boolean(
                note && (note.notes || note.braking_ref || note.gear_override)
              );
              const flipBelow = corner.y < 75;
              const labelOffsetY = flipBelow ? 28 : -20;

              return (
                <g
                  key={corner.id}
                  data-corner-node="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCorner(corner);
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      cx={corner.x}
                      cy={corner.y}
                      r={activeNodeR + 6}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="3"
                      className="apex-pulse"
                    />
                  )}

                  {!isSelected && corner.isPriority && (
                    <circle
                      cx={corner.x}
                      cy={corner.y}
                      r={baseNodeR + 4.5}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                    />
                  )}

                  {/* Área de clique ampliada transparente */}
                  <circle cx={corner.x} cy={corner.y} r="20" fill="transparent" />

                  <circle
                    cx={corner.x}
                    cy={corner.y}
                    r={isSelected ? activeNodeR : baseNodeR}
                    fill={
                      isSelected
                        ? "var(--accent)"
                        : showSectors
                          ? sectorColor(corner.sector)
                          : "var(--surface)"
                    }
                    stroke={isSelected ? "var(--bg)" : "var(--text)"}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />

                  <text
                    x={corner.x}
                    y={corner.y + 3.2}
                    textAnchor="middle"
                    fontSize={isSelected ? "10.5" : baseFontSize}
                    fontWeight="700"
                    className="font-mono-telemetry pointer-events-none"
                    fill={
                      isSelected
                        ? "var(--accent-foreground)"
                        : showSectors
                          ? "#0b0e14"
                          : "var(--text)"
                    }
                  >
                    {corner.code}
                  </text>

                  {/* Indicador de curva marcada para treinar / com nota */}
                  {(hasFocus || hasNote) && (
                    <circle
                      cx={corner.x + (isDense ? 8.5 : 11)}
                      cy={corner.y - (isDense ? 8.5 : 11)}
                      r="4.2"
                      fill={hasFocus ? "#ef4444" : "#10b981"}
                      stroke="var(--bg)"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Rótulo da curva ativa com flip inteligente no topo */}
                  {isSelected && (
                    <g
                      transform={`translate(${Math.min(910, Math.max(90, corner.x))}, ${corner.y + labelOffsetY})`}
                      className="pointer-events-none"
                    >
                      <rect
                        x="-80"
                        y="-15"
                        width="160"
                        height="19"
                        rx="4"
                        fill="var(--surface)"
                        stroke="var(--accent)"
                        strokeWidth="1.2"
                      />
                      <text
                        x="0"
                        y="-2"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="600"
                        fill="var(--text)"
                      >
                        {getCornerTag(corner).slice(0, 24)}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legenda de setores e fonte */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)]/90 px-2.5 py-1 backdrop-blur-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--sector-1)]" />
              {bounds ? `S1 ${fmtPct(bounds[0][0])}–${fmtPct(bounds[0][1])}` : "S1"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--sector-2)]" />
              {bounds ? `S2 ${fmtPct(bounds[1][0])}–${fmtPct(bounds[1][1])}` : "S2"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--sector-3)]" />
              {bounds ? `S3 ${fmtPct(bounds[2][0])}–${fmtPct(bounds[2][1])}` : "S3"}
            </span>
            {hasPriorityCorners && (
              <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                <span className="h-2.5 w-2.5 rounded-full border border-dashed border-[var(--accent)]" />
                Chave
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[var(--muted)]">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Treinar
            </span>
          </div>
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface)]/85 px-2 py-1 font-mono-telemetry text-[10px] text-[var(--muted)]">
            Arraste para mover · Clique numa curva ou use ← →
          </div>
        </div>
      </div>

      {layout.straights && layout.straights.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)]/40 px-3 py-2 text-[11px]">
          <span className="font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Retas principais:
          </span>
          {layout.straights.map((st) => (
            <span
              key={st.name}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: sectorColor(st.sector) }}
              />
              <span className="font-medium text-[var(--text)]">{st.name}</span>
              <span className="font-mono-telemetry text-[10px] text-[var(--muted)]">
                {fmtPct(st.startMarker)}–{fmtPct(st.endMarker)}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
