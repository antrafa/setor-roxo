import { TrackCatalog } from "@/components/catalog/track-catalog";
import { getBaseCatalogStats, getCatalogTrackSummaries } from "@/lib/catalog";

export default function HomePage() {
  const baseTracks = getCatalogTrackSummaries();
  const stats = getBaseCatalogStats();

  return (
    <TrackCatalog
      baseTracks={baseTracks}
      baseCornersCount={stats.totalCorners}
    />
  );
}
