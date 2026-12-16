import baseTracksData from "@/data/tracks.json";
import { isCuratedCorner } from "@/lib/utils";
import type { ComparableTrack, MajorEvent, Track, TrackLayout, TrackSummary } from "@/types/track";

export const BASE_TRACKS = baseTracksData as unknown as Track[];

export function getAllBaseTracks(): Track[] {
  return BASE_TRACKS;
}

/** Só o que comparador e progresso usam: evita mandar o catálogo inteiro ao navegador. */
export function getBaseTrackSummaries(): ComparableTrack[] {
  return BASE_TRACKS.map((t) => ({
    slug: t.slug,
    name: t.name,
    aka: t.aka,
    countryCode: t.countryCode,
    countryNamePt: t.countryNamePt,
    city: t.city,
    region: t.region,
    elevationM: t.elevationM,
    circuitStatus: t.circuitStatus,
    circuitKind: t.circuitKind,
    fiaGrade: t.fiaGrade,
    difficulty: t.difficulty,
    guideMaturity: t.guideMaturity,
    categories: t.categories,
    simulators: t.simulators,
    lapRecord: t.lapRecord,
    technicalProfile: {
      downforce: t.technicalProfile.downforce,
      braking: t.technicalProfile.braking,
      tyreWear: t.technicalProfile.tyreWear,
    },
    majorEvents: t.majorEvents?.map((e) => ({
      name: e.name,
      series: e.series,
      category: e.category,
      tripleCrown: e.tripleCrown,
    })),
    layouts: t.layouts.map((l) => ({
      id: l.id,
      name: l.name,
      lengthM: l.lengthM,
      direction: l.direction,
      svgPath: l.svgPath,
      sectorPaths: l.sectorPaths,
      viewBox: l.viewBox,
      startFinish: l.startFinish,
      corners: l.corners.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        officialName: c.officialName,
        curated: isCuratedCorner(c),
      })),
    })),
  }));
}

/** Catálogo da home: sem setores e com o traçado reduzido para a miniatura do card. */
export function getCatalogTrackSummaries(): TrackSummary[] {
  return getBaseTrackSummaries().map((t) => ({
    ...t,
    layouts: t.layouts.map((l) => ({
      id: l.id,
      name: l.name,
      lengthM: l.lengthM,
      direction: l.direction,
      svgPath: simplifySvgPath(l.svgPath),
      viewBox: l.viewBox,
      startFinish: l.startFinish,
      // A busca só lê o nome oficial quando ele difere do nome; repetido, só pesa no HTML.
      corners: l.corners.map(({ officialName, ...corner }) =>
        !officialName || officialName === corner.name ? corner : { ...corner, officialName }
      ),
    })),
  }));
}

type Point = [number, number];

/**
 * Reduz um path "M x y L x y ... [Z]" para miniatura: Douglas-Peucker com tolerância
 * em unidades do viewBox (largura 1000, card com ~0,25 px por unidade) e coordenadas inteiras.
 */
function simplifySvgPath(d: string, tolerance = 2): string {
  const numbers = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const points: Point[] = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) points.push([numbers[i], numbers[i + 1]]);
  if (points.length < 3) return d;

  const coords = douglasPeucker(points, tolerance).map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`);
  const closed = /Z\s*$/i.test(d);
  // Pares depois do M viram "lineto" implícito pela especificação do SVG.
  return `M${coords.join(" ")}${closed ? "Z" : ""}`;
}

function douglasPeucker(points: Point[], tolerance: number): Point[] {
  const keep = points.map((_, i) => i === 0 || i === points.length - 1);
  const pending: [number, number][] = [[0, points.length - 1]];

  while (pending.length > 0) {
    const [start, end] = pending.pop()!;
    let farthest = -1;
    let farthestDistance = tolerance;
    for (let i = start + 1; i < end; i++) {
      const distance = distanceToSegment(points[i], points[start], points[end]);
      if (distance > farthestDistance) {
        farthest = i;
        farthestDistance = distance;
      }
    }
    if (farthest === -1) continue;
    keep[farthest] = true;
    pending.push([start, farthest], [farthest, end]);
  }

  return points.filter((_, i) => keep[i]);
}

function distanceToSegment([px, py]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t =
    lengthSquared === 0
      ? 0
      : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function getBaseTrackBySlug(slug: string): Track | null {
  return BASE_TRACKS.find((t) => t.slug === slug) ?? null;
}

export function getBaseCatalogStats(): {
  totalTracks: number;
  totalLayouts: number;
  totalCorners: number;
  brazilianTracks: number;
  verifiedTracks: number;
} {
  let totalLayouts = 0;
  let totalCorners = 0;
  let brazilianTracks = 0;
  let verifiedTracks = 0;

  for (const t of BASE_TRACKS) {
    totalLayouts += t.layouts.length;
    if (t.countryCode === "BR") brazilianTracks++;
    if (t.guideMaturity === "verificado") verifiedTracks++;
    for (const l of t.layouts) {
      totalCorners += l.corners.length;
    }
  }

  return {
    totalTracks: BASE_TRACKS.length,
    totalLayouts,
    totalCorners,
    brazilianTracks,
    verifiedTracks,
  };
}

/** Só o que a página de provas mostra, com o traçado reduzido para miniatura. */
export interface MajorEventEntry {
  event: MajorEvent;
  track: Pick<Track, "slug" | "name" | "countryCode" | "countryNamePt" | "city">;
  layout: Pick<
    TrackLayout,
    "name" | "lengthM" | "direction" | "viewBox" | "svgPath" | "sectorPaths" | "startFinish"
  > & { cornerCount: number };
}

const CATEGORY_ORDER: Record<MajorEvent["category"], number> = {
  "Tríplice Coroa": 0,
  Endurance: 1,
  Ovais: 2,
  "Fórmula 1": 3,
  Brasil: 4,
};

export function getAllMajorEvents(): MajorEventEntry[] {
  const entries: MajorEventEntry[] = [];

  for (const track of BASE_TRACKS) {
    for (const event of track.majorEvents ?? []) {
      const layout =
        track.layouts.find((l) => l.id === event.layoutId) ?? track.layouts[0];
      entries.push({
        event,
        track: {
          slug: track.slug,
          name: track.name,
          countryCode: track.countryCode,
          countryNamePt: track.countryNamePt,
          city: track.city,
        },
        layout: {
          name: layout.name,
          lengthM: layout.lengthM,
          direction: layout.direction,
          viewBox: layout.viewBox,
          svgPath: simplifySvgPath(layout.svgPath),
          sectorPaths: [
            simplifySvgPath(layout.sectorPaths[0]),
            simplifySvgPath(layout.sectorPaths[1]),
            simplifySvgPath(layout.sectorPaths[2]),
          ],
          startFinish: layout.startFinish,
          cornerCount: layout.corners.length,
        },
      });
    }
  }

  entries.sort((a, b) => {
    const tcA = a.event.tripleCrown ? 0 : 1;
    const tcB = b.event.tripleCrown ? 0 : 1;
    if (tcA !== tcB) return tcA - tcB;

    const catDiff =
      (CATEGORY_ORDER[a.event.category] ?? 9) -
      (CATEGORY_ORDER[b.event.category] ?? 9);
    if (catDiff !== 0) return catDiff;

    return a.event.name.localeCompare(b.event.name, "pt-BR");
  });

  return entries;
}
