import { ProgressView } from "@/components/progress/progress-view";
import { getBaseTrackSummaries } from "@/lib/catalog";

export default function ProgressPage() {
  const baseTracks = getBaseTrackSummaries().map((t) => ({
    slug: t.slug,
    name: t.name,
    countryCode: t.countryCode,
    layouts: t.layouts.map((l) => ({ id: l.id, corners: l.corners })),
  }));
  return <ProgressView baseTracks={baseTracks} />;
}
