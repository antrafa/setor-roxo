import { ImportTrackForm } from "@/components/import/import-track-form";
import { getAllBaseTracks } from "@/lib/catalog";

export default function ImportPage() {
  const baseSlugs = getAllBaseTracks().map((t) => t.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <div className="mb-1 inline-flex items-center gap-2 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-mono-telemetry font-semibold uppercase tracking-wider text-[var(--accent)]">
          Expansão no Navegador // GeoJSON → SVG
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Importar Nova Pista via GeoJSON
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">
          Adicione qualquer circuito extra exportando o caminho{" "}
          <code className="font-mono-telemetry text-[var(--text)]">
            highway=raceway
          </code>{" "}
          no Overpass Turbo / OpenStreetMap como GeoJSON. O sistema projeta a
          geometria real, calcula a extensão, detecta as curvas e salva no seu
          navegador.
        </p>
      </div>

      <ImportTrackForm baseSlugs={baseSlugs} />
    </div>
  );
}
