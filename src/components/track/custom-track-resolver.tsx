"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TrackStudyView } from "@/components/track/track-study-view";
import { Button } from "@/components/ui/button";
import { useLocalStudyState } from "@/lib/browser-storage";

export function CustomTrackResolver({
  slug,
  initialCornerId,
  initialLayoutId,
}: {
  slug: string;
  initialCornerId?: string;
  initialLayoutId?: string;
}) {
  const { state, hydrated } = useLocalStudyState();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
          Carregando circuito salvo no navegador...
        </div>
      </div>
    );
  }

  const customTrack = state.customTracks.find((t) => t.slug === slug);
  if (!customTrack) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold">
          Circuito não encontrado
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          O circuito <code className="font-mono-telemetry">{slug}</code> não
          consta no catálogo base nem nas pistas importadas neste navegador.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              Voltar ao Catálogo
            </Button>
          </Link>
          <Link href="/import">
            <Button>Importar GeoJSON</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TrackStudyView
      track={customTrack}
      initialCornerId={initialCornerId}
      initialLayoutId={initialLayoutId}
    />
  );
}
