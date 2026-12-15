import { TrackComparator } from "@/components/compare/track-comparator";
import { getBaseTrackSummaries } from "@/lib/catalog";

export default function ComparePage() {
  const baseTracks = getBaseTrackSummaries();
  return <TrackComparator baseTracks={baseTracks} />;
}
