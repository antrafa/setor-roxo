import type {
  ApexType,
  Corner,
  CornerDirection,
  DangerLevel,
  TrackLayout,
} from "@/types/track";

type Coord = [number, number];

interface GeoJsonGeometry {
  type: string;
  coordinates: unknown;
}

interface GeoJsonFeature {
  type: string;
  geometry?: GeoJsonGeometry | null;
  properties?: Record<string, unknown> | null;
}

interface GeoJsonInput {
  type?: string;
  coordinates?: unknown;
  geometry?: GeoJsonGeometry | null;
  features?: GeoJsonFeature[];
}

function isCoord(val: unknown): val is Coord {
  return (
    Array.isArray(val) &&
    val.length >= 2 &&
    typeof val[0] === "number" &&
    typeof val[1] === "number" &&
    Number.isFinite(val[0]) &&
    Number.isFinite(val[1])
  );
}

function extractLineStrings(input: unknown): Coord[][] {
  if (!input || typeof input !== "object") {
    return [];
  }
  const obj = input as GeoJsonInput;
  const lines: Coord[][] = [];

  const fromGeometry = (geom: GeoJsonGeometry | null | undefined) => {
    if (!geom) return;
    if (geom.type === "LineString" && Array.isArray(geom.coordinates)) {
      const pts = geom.coordinates.filter(isCoord);
      if (pts.length >= 4) lines.push(pts);
    } else if (
      geom.type === "MultiLineString" &&
      Array.isArray(geom.coordinates)
    ) {
      for (const seg of geom.coordinates) {
        if (Array.isArray(seg)) {
          const pts = seg.filter(isCoord);
          if (pts.length >= 4) lines.push(pts);
        }
      }
    } else if (geom.type === "Polygon" && Array.isArray(geom.coordinates)) {
      const ring = geom.coordinates[0];
      if (Array.isArray(ring)) {
        const pts = ring.filter(isCoord);
        if (pts.length >= 4) lines.push(pts);
      }
    }
  };

  if (obj.type === "FeatureCollection" && Array.isArray(obj.features)) {
    for (const feature of obj.features) {
      fromGeometry(feature.geometry);
    }
  } else if (obj.type === "Feature") {
    fromGeometry(obj.geometry);
  } else if (obj.type && obj.coordinates) {
    fromGeometry({ type: obj.type, coordinates: obj.coordinates });
  }

  return lines;
}

function haversineMeters(a: Coord, b: Coord): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function dist2D(a: Coord, b: Coord): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function resamplePoints(points: Coord[], targetCount: number): Coord[] {
  if (points.length <= 2) return points;
  const cumulative: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + dist2D(points[i - 1], points[i]));
  }
  const total = cumulative[cumulative.length - 1];
  if (total <= 0) return points;

  const out: Coord[] = [];
  let segIdx = 0;
  for (let k = 0; k < targetCount; k++) {
    const targetDist = (k / (targetCount - 1)) * total;
    while (segIdx < cumulative.length - 2 && cumulative[segIdx + 1] < targetDist) {
      segIdx++;
    }
    const d0 = cumulative[segIdx];
    const d1 = cumulative[segIdx + 1];
    const t = d1 > d0 ? (targetDist - d0) / (d1 - d0) : 0;
    const p0 = points[segIdx];
    const p1 = points[segIdx + 1];
    out.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]);
  }
  return out;
}

function pointsToPath(points: Coord[], close = false): string {
  if (points.length === 0) return "";
  const fmt = (n: number) => n.toFixed(1);
  const cmds = [`M ${fmt(points[0][0])} ${fmt(points[0][1])}`];
  for (let i = 1; i < points.length; i++) {
    cmds.push(`L ${fmt(points[i][0])} ${fmt(points[i][1])}`);
  }
  if (close) cmds.push("Z");
  return cmds.join(" ");
}

function computeSignedArea(points: Coord[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    area += x1 * y2 - x2 * y1;
  }
  return area / 2;
}

function detectCorners(
  pts: Coord[],
  lengthM: number
): Corner[] {
  const n = pts.length;
  if (n < 24) return [];

  const step = Math.max(2, Math.floor(n / 60));
  const angles: number[] = new Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - step + n) % n];
    const curr = pts[i];
    const next = pts[(i + step) % n];

    const v1x = curr[0] - prev[0];
    const v1y = curr[1] - prev[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];

    const cross = v1x * v2y - v1y * v2x;
    const dot = v1x * v2x + v1y * v2y;
    // Em coords de tela (Y para baixo): cross > 0 significa curva à direita, cross < 0 à esquerda
    angles[i] = Math.atan2(cross, dot);
  }

  const minSpacing = Math.max(5, Math.floor(n / 26));
  const candidates: Array<{ idx: number; absAngle: number; signed: number }> = [];

  for (let i = 0; i < n; i++) {
    const absA = Math.abs(angles[i]);
    if (absA < 0.24) continue;
    const prevA = Math.abs(angles[(i - 1 + n) % n]);
    const nextA = Math.abs(angles[(i + 1) % n]);
    if (absA >= prevA && absA >= nextA) {
      candidates.push({ idx: i, absAngle: absA, signed: angles[i] });
    }
  }

  // Filtrar picos próximos mantendo o mais agudo
  const selected: Array<{ idx: number; absAngle: number; signed: number }> = [];
  for (const cand of candidates.sort((a, b) => b.absAngle - a.absAngle)) {
    const tooClose = selected.some((s) => {
      const diff = Math.abs(s.idx - cand.idx);
      const wrapDiff = Math.min(diff, n - diff);
      return wrapDiff < minSpacing;
    });
    if (!tooClose) {
      selected.push(cand);
    }
  }

  selected.sort((a, b) => a.idx - b.idx);

  return selected.slice(0, 24).map((c, order) => {
    const num = order + 1;
    const marker = Number((c.idx / n).toFixed(4));
    const direction: CornerDirection = c.signed > 0 ? "right" : "left";
    const deg = (c.absAngle * 180) / Math.PI;
    const severity: 1 | 2 | 3 | 4 =
      deg > 85 ? 4 : deg > 55 ? 3 : deg > 35 ? 2 : 1;
    const sector: 1 | 2 | 3 = marker < 0.333 ? 1 : marker < 0.666 ? 2 : 3;

    const { apexType, gearGt3, gearF1, dangerLevel } = TIP_BY_SEVERITY[severity];

    const dirPt = direction === "right" ? "à direita" : "à esquerda";
    const approxSegM = Math.round(lengthM / Math.max(selected.length, 6));

    return {
      id: `t${num}`,
      number: num,
      code: `${num}`,
      name: `Curva ${num}`,
      x: Number(pts[c.idx][0].toFixed(1)),
      y: Number(pts[c.idx][1].toFixed(1)),
      marker,
      direction,
      severity,
      apexType,
      gearGt3,
      gearF1,
      brakingPoint:
        severity >= 3
          ? `Frenagem forte ~90–120m antes do apex (aprox. ${approxSegM}m após trecho anterior)`
          : "Leve alívio ou toque curto de freio antes da entrada",
      kerbAdvice:
        severity >= 3
          ? "Use a zebra interna com moderação para rotacionar o carro e aproveite toda a área de saída."
          : "Ataque o apex suavemente evitando zebras altas que desestabilizem a carga aerodinâmica.",
      drivingTip: `Curva ${dirPt} de severidade ${severity}/4. Priorize entrada limpa e aceleração progressiva na saída.`,
      dangerLevel,
      sector,
      curated: false,
    };
  });
}

// Origem: build_corner_tip_from_geometry em scripts/build-catalog.py (referência; alterar lá primeiro).
// Sem raio aqui, a severidade 4 fica com perigo "Médio", como no Python quando não há raio.
const TIP_BY_SEVERITY: Record<
  1 | 2 | 3 | 4,
  { apexType: ApexType; gearGt3: string; gearF1: string; dangerLevel: DangerLevel }
> = {
  4: { apexType: "Tardio", gearGt3: "1ª–2ª", gearF1: "2ª", dangerLevel: "Médio" },
  3: { apexType: "Geométrico", gearGt3: "2ª–3ª", gearF1: "3ª–4ª", dangerLevel: "Médio" },
  2: { apexType: "Geométrico", gearGt3: "4ª", gearF1: "5ª–6ª", dangerLevel: "Médio" },
  1: { apexType: "Pé embaixo", gearGt3: "5ª–6ª", gearF1: "7ª–8ª", dangerLevel: "Baixo" },
};

export function parseGeoJsonToLayout(
  rawText: string,
  layoutName = "Traçado Principal"
): { layout: TrackLayout; pointCount: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("O conteúdo informado não é um JSON válido.");
  }

  const lines = extractLineStrings(parsed);
  if (lines.length === 0) {
    throw new Error(
      "Nenhuma geometria LineString válida encontrada no GeoJSON. Exporte um caminho (LineString) do OpenStreetMap/Overpass Turbo."
    );
  }

  // Escolhe a linha mais longa caso haja múltiplas features
  let bestLine = lines[0];
  let bestLen = 0;
  for (const line of lines) {
    let l = 0;
    for (let i = 1; i < line.length; i++) {
      l += haversineMeters(line[i - 1], line[i]);
    }
    if (l > bestLen) {
      bestLen = l;
      bestLine = line;
    }
  }

  // Fecha o loop se estiver quase fechado e calcula comprimento total
  const closedDist = haversineMeters(
    bestLine[bestLine.length - 1],
    bestLine[0]
  );
  const lengthM = Math.round(bestLen + (closedDist < 200 ? closedDist : 0));

  // Projeção equiretangular centrada preservando proporção real
  const avgLat =
    bestLine.reduce((acc, p) => acc + p[1], 0) / bestLine.length;
  const cosLat = Math.cos((avgLat * Math.PI) / 180);

  const projected: Coord[] = bestLine.map(([lon, lat]) => [
    lon * cosLat,
    -lat,
  ]);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of projected) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const spanX = Math.max(maxX - minX, 1e-6);
  const spanY = Math.max(maxY - minY, 1e-6);
  const padding = 64;
  const targetWidth = 1000;
  const innerWidth = targetWidth - padding * 2;
  const scale = innerWidth / spanX;
  const innerHeight = spanY * scale;
  const targetHeight = Math.min(
    860,
    Math.max(460, Math.round(innerHeight + padding * 2))
  );
  const finalScale = Math.min(
    (targetWidth - padding * 2) / spanX,
    (targetHeight - padding * 2) / spanY
  );

  const offsetX = (targetWidth - spanX * finalScale) / 2;
  const offsetY = (targetHeight - spanY * finalScale) / 2;

  const normalized: Coord[] = projected.map(([x, y]) => [
    (x - minX) * finalScale + offsetX,
    (y - minY) * finalScale + offsetY,
  ]);

  const resampled = resamplePoints(normalized, 220);
  const svgPath = pointsToPath(resampled, true);

  const s1End = Math.floor(resampled.length / 3);
  const s2End = Math.floor((resampled.length * 2) / 3);
  const sector1 = pointsToPath(resampled.slice(0, s1End + 1), false);
  const sector2 = pointsToPath(resampled.slice(s1End, s2End + 1), false);
  const sector3 = pointsToPath(
    [...resampled.slice(s2End), resampled[0]],
    false
  );

  const p0 = resampled[0];
  const p1 = resampled[1] ?? resampled[0];
  const angleDeg = Number(
    ((Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180) / Math.PI).toFixed(1)
  );

  // Área assinada em coords de tela (Y para baixo): > 0 = sentido horário
  const area = computeSignedArea(resampled);
  const direction = area >= 0 ? "clockwise" : "counterclockwise";

  const corners = detectCorners(resampled, lengthM);

  return {
    pointCount: bestLine.length,
    layout: {
      id: "custom-main",
      name: layoutName,
      lengthM: lengthM > 0 ? lengthM : 3500,
      direction,
      svgPath,
      sectorPaths: [sector1, sector2, sector3],
      viewBox: `0 0 ${targetWidth} ${targetHeight}`,
      startFinish: {
        x: Number(p0[0].toFixed(1)),
        y: Number(p0[1].toFixed(1)),
        angleDeg,
      },
      corners,
      source: "GeoJSON importado localmente",
    },
  };
}
