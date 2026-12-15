import { CustomTrackResolver } from "@/components/track/custom-track-resolver";
import { TrackStudyView } from "@/components/track/track-study-view";
import { getAllBaseTracks, getBaseTrackBySlug } from "@/lib/catalog";

export function generateStaticParams() {
  return getAllBaseTracks().map((t) => ({ slug: t.slug }));
}

export default async function TrackDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ corner?: string; layout?: string }>;
}) {
  const { slug } = await params;
  const { corner, layout } = await searchParams;

  const baseTrack = getBaseTrackBySlug(slug);
  if (baseTrack) {
    return (
      <TrackStudyView
        track={baseTrack}
        initialCornerId={corner}
        initialLayoutId={layout}
      />
    );
  }

  return (
    <CustomTrackResolver
      slug={slug}
      initialCornerId={corner}
      initialLayoutId={layout}
    />
  );
}
