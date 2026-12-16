#!/usr/bin/env python3
"""
Constrói o catálogo de pistas (`src/data/tracks.json` e `public/data/tracks-odbl.json`).

De onde vem cada coisa:
  - Geometria: tobi/track-atlas num commit fixo (camadas OSM ODbL + pontos de curva; sem
    labels de terceiros sem licença) e, para as pistas fora do atlas, a API OpenStreetMap
    v0.6 (/way, /relation, /map), descrita em `osmLayouts` de `scripts/tracks/<slug>.json`.
  - Fatos por traçado (extensão, sentido, número de curvas, recorde, largada, âncoras das
    curvas): `scripts/tracks/<slug>.json`, conferidos em fontes listadas no próprio arquivo.
  - Texto: `scripts/editorial-ptbr.json`, com o campo `editorial` do arquivo da pista
    mesclado por cima.
A geometria é validada contra os fatos; com qualquer erro nada é gravado.
"""

import io
import json
import math
import os
import sys
import tarfile
import time
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent.parent
EDITORIAL_PATH = ROOT / "scripts" / "editorial-ptbr.json"
TRACKS_DIR = Path(os.environ.get("SETOR_ROXO_TRACKS_DIR") or os.environ.get("LINHA_IDEAL_TRACKS_DIR") or ROOT / "scripts" / "tracks")
OUT_PATH = ROOT / "src" / "data" / "tracks.json"
PUBLIC_ODBL_PATH = ROOT / "public" / "data" / "tracks-odbl.json"
# Versionado de propósito: o build roda sem rede e não quebra se o OSM apagar um traçado (ex.: Curitiba, demolida).
CACHE_DIR = ROOT / "scripts" / "osm-cache"

# Commit fixo: o cache é indexado pelo SHA, então trocar o SHA força novo download.
TRACK_ATLAS_SHA = "8c12ac414ea74ffe4a3ef74b294a2eafab7ee60d"
TRACK_ATLAS_TAR = f"https://github.com/tobi/track-atlas/archive/{TRACK_ATLAS_SHA}.tar.gz"

LENGTH_TOLERANCE = 0.03
ANCHOR_MAX_DIST_M = 30.0

# Traçados ovais extras buscados diretamente da API OpenStreetMap v0.6 para circuitos multi-layout
EXTRA_OSM_LAYOUTS = {
    "indianapolis": [
        {
            "id": "oval",
            "name": "Oval 2,5 mi (Indy 500)",
            "kind": "relation",
            "osm_id": 20573682,
            "start_coord": (-86.23886, 39.79316),
            "length_m": 4023,
            "banking": "9°12'",
            "tip_style": "indy",
        }
    ],
    "daytona": [
        {
            "id": "oval",
            "name": "Tri-Oval 2,5 mi (Daytona 500)",
            "kind": "relation",
            "osm_id": 5254137,
            "start_coord": (-81.07265, 29.18786),
            "length_m": 4023,
            "banking": "31°",
            "tip_style": "nascar",
        }
    ],
}

def deep_merge(base: Dict[str, Any], over: Dict[str, Any]) -> Dict[str, Any]:
    """Mescla `over` sobre `base` sem alterar nenhum dos dois; lista substitui inteira; null remove a chave."""
    out = dict(base)
    for k, v in over.items():
        if v is None:
            out.pop(k, None)
            continue
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def load_track_files(tracks_dir: Path, errors: List[str]) -> Dict[str, Dict[str, Any]]:
    files: Dict[str, Dict[str, Any]] = {}
    for p in sorted(tracks_dir.glob("*.json")):
        try:
            files[p.stem] = json.loads(p.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            errors.append(f"{p.stem}: {p.name} não é JSON válido ({e})")
    return files


def fetch_bytes(url: str, cache_name: Optional[str] = None) -> bytes:
    if cache_name:
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        cache_file = CACHE_DIR / cache_name
        if cache_file.exists():
            return cache_file.read_bytes()

    req = urllib.request.Request(
<<<<<<< Updated upstream
        url, headers={"User-Agent": "SetorRoxo-OSM-CatalogBuilder/1.1 (+https://github.com/antrafa/setor-roxo)"}
=======
        url, headers={"User-Agent": "SetorRoxo-OSM-CatalogBuilder/1.1 (contato@setorroxo.local)"}
>>>>>>> Stashed changes
    )
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = resp.read()
            break
        except OSError as e:
            # A API do OSM derruba ou atrasa conexões quando há muitas requisições seguidas.
            if attempt == 3:
                raise RuntimeError(f"falha ao baixar {url}: {e}") from e
            time.sleep(5 * (attempt + 1))

    if cache_name:
        (CACHE_DIR / cache_name).write_bytes(data)
        time.sleep(0.4)
    return data


def haversine_m(p1: Tuple[float, float], p2: Tuple[float, float]) -> float:
    r = 6371000.0
    lon1, lat1 = math.radians(p1[0]), math.radians(p1[1])
    lon2, lat2 = math.radians(p2[0]), math.radians(p2[1])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 2.0 * r * math.asin(min(1.0, math.sqrt(a)))


def path_length_m_geo(coords: List[Tuple[float, float]]) -> int:
    total = sum(haversine_m(coords[i - 1], coords[i]) for i in range(1, len(coords)))
    if len(coords) > 2:
        gap = haversine_m(coords[-1], coords[0])
        if gap < 250:
            total += gap
    return max(500, int(round(total)))


def resample_2d(pts: List[Tuple[float, float]], target_count: int = 220) -> List[Tuple[float, float]]:
    if len(pts) <= 2:
        return pts
    cum = [0.0]
    for i in range(1, len(pts)):
        d = math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
        cum.append(cum[-1] + d)
    total = cum[-1]
    if total <= 0:
        return pts
    out: List[Tuple[float, float]] = []
    idx = 0
    for k in range(target_count):
        target_d = (k / (target_count - 1)) * total
        while idx < len(cum) - 2 and cum[idx + 1] < target_d:
            idx += 1
        d0, d1 = cum[idx], cum[idx + 1]
        t = (target_d - d0) / (d1 - d0) if d1 > d0 else 0.0
        x = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * t
        y = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * t
        out.append((x, y))
    return out


def to_svg_path(pts: List[Tuple[float, float]], close: bool = False) -> str:
    if not pts:
        return ""
    parts = [f"M {pts[0][0]:.1f} {pts[0][1]:.1f}"]
    for x, y in pts[1:]:
        parts.append(f"L {x:.1f} {y:.1f}")
    if close:
        parts.append("Z")
    return " ".join(parts)


def make_project_transform(raw_pts: List[Tuple[float, float]]):
    avg_lat = sum(p[1] for p in raw_pts) / len(raw_pts)
    cos_lat = math.cos(math.radians(avg_lat))
    proj = [(p[0] * cos_lat, -p[1]) for p in raw_pts]

    xs = [p[0] for p in proj]
    ys = [p[1] for p in proj]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)

    span_x = max(max_x - min_x, 1e-6)
    span_y = max(max_y - min_y, 1e-6)
    padding = 64.0
    target_w = 1000.0
    inner_w = target_w - padding * 2
    scale_est = inner_w / span_x
    inner_h = span_y * scale_est
    target_h = int(min(820, max(450, round(inner_h + padding * 2))))

    final_scale = min(
        (target_w - padding * 2) / span_x,
        (target_h - padding * 2) / span_y,
    )
    offset_x = (target_w - span_x * final_scale) / 2.0
    offset_y = (target_h - span_y * final_scale) / 2.0

    def transform_point(p: Tuple[float, float]) -> Tuple[float, float]:
        px = p[0] * cos_lat
        py = -p[1]
        sx = (px - min_x) * final_scale + offset_x
        sy = (py - min_y) * final_scale + offset_y
        return (sx, sy)

    return transform_point, f"0 0 {int(target_w)} {target_h}", [transform_point(p) for p in raw_pts]


def parse_sector_bounds(
    raw: Any, where: str, errors: Optional[List[str]] = None
) -> Optional[List[Tuple[float, float]]]:
    """Valida e normaliza 3 intervalos percentuais crescentes [[s0,e0],[s1,e1],[s2,e2]] em [0, 1]."""
    if raw is None:
        return None
    if not isinstance(raw, list) or len(raw) != 3:
        if errors is not None:
            errors.append(f"{where}: sectorBounds deve ter exatamente 3 intervalos [start, end]")
        return None
    parsed: List[Tuple[float, float]] = []
    prev_end = 0.0
    for idx, pair in enumerate(raw):
        if not isinstance(pair, (list, tuple)) or len(pair) != 2:
            if errors is not None:
                errors.append(f"{where}: sectorBounds[{idx}] inválido")
            return None
        s, e = float(pair[0]), float(pair[1])
        if not (0.0 <= s < e <= 1.0) or s + 1e-6 < prev_end:
            if errors is not None:
                errors.append(f"{where}: sectorBounds[{idx}] fora de ordem ou fora de [0, 1]: {pair}")
            return None
        parsed.append((s, e))
        prev_end = e
    return parsed


def parse_straights(
    raw: Any, where: str, errors: Optional[List[str]] = None
) -> Optional[List[Dict[str, Any]]]:
    """Valida retas nomeadas do traçado: [{name, startMarker, endMarker, sector}]."""
    if not raw:
        return None
    if not isinstance(raw, list):
        if errors is not None:
            errors.append(f"{where}: straights deve ser uma lista")
        return None
    out: List[Dict[str, Any]] = []
    for idx, item in enumerate(raw):
        if not isinstance(item, dict):
            if errors is not None:
                errors.append(f"{where}: straights[{idx}] deve ser objeto")
            continue
        name = str(item.get("name", "")).strip()
        s = float(item.get("startMarker", -1))
        e = float(item.get("endMarker", -1))
        sec = int(item.get("sector", 0) or 0)
        if not name or not (0.0 <= s < e <= 1.0) or sec not in (1, 2, 3):
            if errors is not None:
                errors.append(f"{where}: reta inválida em straights[{idx}]: {item}")
            continue
        out.append({
            "name": name,
            "startMarker": round(s, 4),
            "endMarker": round(e, 4),
            "sector": sec,
        })
    return out or None


def infer_circuit_status(track_type: str) -> str:
    low = track_type.lower()
    if any(k in low for k in ("desativado", "fechado", "histórico", "demolido")):
        return "historico"
    if any(k in low for k in ("rua", "temporário")):
        return "temporario"
    return "ativo"


def infer_circuit_kind(track_type: str) -> str:
    low = track_type.lower()
    if "roval" in low:
        return "Roval"
    if "oval" in low:
        return "Oval"
    if "rua" in low:
        return "Rua"
    if "aeródromo" in low:
        return "Aeródromo"
    if any(k in low for k in ("semipermanente", "misto", "públicas", "parque")):
        return "Semipermanente"
    return "Permanente"


def slice_sectors(
    pts: List[Tuple[float, float]],
    sector_bounds: Optional[List[Tuple[float, float]]] = None,
) -> Tuple[str, str, str]:
    n = len(pts)
    if n < 6:
        p = to_svg_path(pts, True)
        return (p, p, p)

    if not sector_bounds or len(sector_bounds) != 3:
        b1, b2, b3 = (0.0, 0.333), (0.333, 0.666), (0.666, 1.0)
    else:
        b1, b2, b3 = sector_bounds

    def seg(start_f: float, end_f: float) -> str:
        i0 = max(0, min(n - 1, int(round(start_f * (n - 1)))))
        i1 = max(i0 + 1, min(n - 1, int(round(end_f * (n - 1)))))
        sub = pts[i0 : i1 + 1]
        if end_f >= 0.999:
            sub = sub + [pts[0]]
        return to_svg_path(sub, False)

    return (seg(*b1), seg(*b2), seg(*b3))


def signed_area(pts: List[Tuple[float, float]]) -> float:
    area = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        area += x1 * y2 - x2 * y1
    return area / 2.0


def geometry_direction(loop: List[Tuple[float, float]]) -> str:
    # Coordenadas de tela (y para baixo): área assinada positiva = sentido horário.
    return "clockwise" if signed_area(loop) >= 0 else "counterclockwise"


def orient_loop(loop: List[Tuple[float, float]], direction: str) -> List[Tuple[float, float]]:
    return loop if geometry_direction(loop) == direction else list(reversed(loop))


def nearest_index(loop: List[Tuple[float, float]], pt: Tuple[float, float]) -> int:
    return min(range(len(loop)), key=lambda i: math.hypot(loop[i][0] - pt[0], loop[i][1] - pt[1]))


def distance_to_line_m(pt: Tuple[float, float], coords: List[Tuple[float, float]]) -> float:
    """Distância em metros de um [lon, lat] ao traçado fechado (segmento a segmento, não só aos nós)."""
    kx = 111320.0 * math.cos(math.radians(pt[1]))
    ky = 110540.0
    ring = coords + [coords[0]]
    best = math.inf
    for a, b in zip(ring, ring[1:]):
        ax, ay = (a[0] - pt[0]) * kx, (a[1] - pt[1]) * ky
        dx, dy = (b[0] - a[0]) * kx, (b[1] - a[1]) * ky
        seg2 = dx * dx + dy * dy
        t = 0.0 if seg2 == 0 else max(0.0, min(1.0, -(ax * dx + ay * dy) / seg2))
        best = min(best, math.hypot(ax + t * dx, ay + t * dy))
    return best


def turn_angles(pts: List[Tuple[float, float]], step: int) -> List[float]:
    """Ângulo assinado de mudança de rumo em cada ponto do laço (positivo = à direita na tela)."""
    n = len(pts)
    angles = [0.0] * n
    for i in range(n):
        prev, curr, nxt = pts[(i - step) % n], pts[i], pts[(i + step) % n]
        v1x, v1y = curr[0] - prev[0], curr[1] - prev[1]
        v2x, v2y = nxt[0] - curr[0], nxt[1] - curr[1]
        angles[i] = math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y)
    return angles


def severity_from_turn(angle: float) -> int:
    deg = abs(math.degrees(angle))
    return 4 if deg > 85 else 3 if deg > 55 else 2 if deg > 35 else 1


def sector_of(
    marker: float,
    sector_bounds: Optional[List[Tuple[float, float]]] = None,
) -> int:
    if sector_bounds and len(sector_bounds) == 3:
        return 1 if marker < sector_bounds[0][1] else 2 if marker < sector_bounds[1][1] else 3
    return 1 if marker < 0.333 else 2 if marker < 0.666 else 3


def corners_from_anchors(
    loop: List[Tuple[float, float]],
    transform,
    anchors: List[Dict[str, Any]],
    sector_bounds: Optional[List[Tuple[float, float]]] = None,
) -> List[Dict[str, Any]]:
    """Uma curva por âncora oficial, projetada no ponto mais próximo do laço já orientado e girado."""
    n = len(loop)
    angles = turn_angles(loop, max(2, n // 64))
    out = []
    for a in anchors:
        num = int(a["number"])
        idx = nearest_index(loop, transform((float(a["lon"]), float(a["lat"]))))
        marker = round(idx / n, 4)
        # `direction` na âncora só quando a linha central não desenha a curva (ex.: perna curta de chicane).
        direction = a.get("direction") or ("right" if angles[idx] > 0 else "left")
        name = a.get("name")
        out.append({
            "id": f"t{num}",
            "number": num,
            "code": str(num),
            "name": name or f"Curva {num}",
            **({"officialName": name} if name else {}),
            "x": round(loop[idx][0], 1),
            "y": round(loop[idx][1], 1),
            "marker": marker,
            "direction": direction,
            **build_corner_tip_from_geometry(
                num, direction, None, severity_from_turn(angles[idx]), sector_of(marker, sector_bounds)
            ),
        })
    return out


def build_corner_tip_from_geometry(
    number: int,
    direction: str,
    radius_m: Optional[float],
    severity: int,
    sector: int,
) -> Dict[str, Any]:
    dir_pt = "à direita" if direction == "right" else "à esquerda" if direction == "left" else "em chicane"
    if radius_m is not None:
        if radius_m < 32:
            sev = 4
        elif radius_m < 65:
            sev = 3
        elif radius_m < 130:
            sev = 2
        else:
            sev = 1
    else:
        sev = max(1, min(4, severity))

    if sev == 4:
        apex_type = "Tardio"
        gear_gt3 = "1ª–2ª"
        gear_f1 = "2ª"
        danger = "Alto" if radius_m and radius_m < 25 else "Médio"
        braking = "Estimativa geométrica: frenagem forte antes da entrada (placa de ~100 m), modulando até o apex tardio."
        kerb = "Use a zebra interna com firmeza para ajudar na rotação e priorize tração reta na saída."
        tip = f"Curva fechada {dir_pt}" + (f" (raio ~{int(round(radius_m))} m)" if radius_m else "") + ". Sacrifique a entrada se necessário para acelerar cedo e reto."
    elif sev == 3:
        apex_type = "Geométrico"
        gear_gt3 = "2ª–3ª"
        gear_f1 = "3ª–4ª"
        danger = "Médio"
        braking = "Estimativa geométrica: frenagem progressiva (trail braking) entrando até o primeiro terço da curva."
        kerb = "Tangencie a zebra interna sem montar nos limitadores altos; aproveite toda a largura na saída."
        tip = f"Curva técnica {dir_pt} de velocidade média-baixa" + (f" (raio ~{int(round(radius_m))} m)" if radius_m else "") + ". Evite acelerar antes de o carro apontar para a saída."
    elif sev == 2:
        apex_type = "Geométrico"
        gear_gt3 = "4ª"
        gear_f1 = "5ª–6ª"
        danger = "Médio"
        braking = "Estimativa geométrica: toque curto de freio ou redução rápida de marcha antes de apontar."
        kerb = "Toque limpo na zebra interna; atenção aos limites de pista na zebra externa de saída."
        tip = f"Curva média-alta {dir_pt}" + (f" (raio ~{int(round(radius_m))} m)" if radius_m else "") + ". Mantenha velocidade mínima alta com movimentos suaves de volante."
    else:
        apex_type = "Pé embaixo"
        gear_gt3 = "5ª–6ª"
        gear_f1 = "7ª–8ª"
        danger = "Baixo"
        braking = "Estimativa geométrica: pé embaixo ou leve alívio dependendo da carga de combustível."
        kerb = "Linha suave abraçando o lado interno para encurtar a trajetória."
        tip = f"Curva rápida {dir_pt}" + (f" (raio ~{int(round(radius_m))} m)" if radius_m else "") + ". Priorize fluidez e mínimo arrasto de direção."

    return {
        "severity": sev,
        "apexType": apex_type,
        "gearGt3": gear_gt3,
        "gearF1": gear_f1,
        "brakingPoint": braking,
        "kerbAdvice": kerb,
        "drivingTip": tip,
        "dangerLevel": danger,
        "sector": sector,
    }


def detect_corners_from_points(
    pts: List[Tuple[float, float]],
    max_corners: int = 24,
    sector_bounds: Optional[List[Tuple[float, float]]] = None,
) -> List[Dict[str, Any]]:
    n = len(pts)
    angles = turn_angles(pts, max(2, n // 64))

    min_spacing = max(5, n // (max_corners + 4))
    candidates = []
    for i in range(n):
        abs_a = abs(angles[i])
        if abs_a < 0.24:
            continue
        if abs_a >= abs(angles[(i - 1) % n]) and abs_a >= abs(angles[(i + 1) % n]):
            candidates.append((i, abs_a, angles[i]))

    selected = []
    for cand in sorted(candidates, key=lambda c: c[1], reverse=True):
        idx = cand[0]
        if not any(min(abs(idx - s[0]), n - abs(idx - s[0])) < min_spacing for s in selected):
            selected.append(cand)
            if len(selected) >= max_corners:
                break

    selected.sort(key=lambda c: c[0])
    out = []
    for order, (idx, abs_a, signed_a) in enumerate(selected, start=1):
        marker = round(idx / n, 4)
        direction = "right" if signed_a > 0 else "left"
        gen = build_corner_tip_from_geometry(
            order, direction, None, severity_from_turn(abs_a), sector_of(marker, sector_bounds)
        )
        out.append({
            "id": f"t{order}",
            "number": order,
            "code": str(order),
            "name": f"Curva {order}",
            "x": round(pts[idx][0], 1),
            "y": round(pts[idx][1], 1),
            "marker": marker,
            "direction": direction,
            **gen,
        })
    return out


def apply_editorial_corners(
    corners: List[Dict[str, Any]],
    ed: Dict[str, Any],
    layout_overrides: Optional[Dict[str, Any]] = None,
    is_primary: bool = True,
) -> List[Dict[str, Any]]:
    if layout_overrides is not None:
        overrides = layout_overrides
    elif is_primary:
        overrides = ed.get("cornersOverride", {})
    else:
        overrides = {}

    for c in corners:
        ov = overrides.get(str(c["number"])) or overrides.get(c["id"]) or {}
        c.update(ov)
        if ov.get("name") and "officialName" in c:
            c["officialName"] = ov["name"]
        c["curated"] = bool(ov.get("drivingTip"))
    return corners


def stitch_osm_ways(ways: List[Dict[str, Any]], nodes_by_id: Dict[int, Dict[str, Any]], prefer_closed: bool = True) -> List[Tuple[float, float]]:
    filtered = [
        w for w in ways
        if w.get("tags", {}).get("service") not in ("pit_lane", "service")
        and "pit lane" not in w.get("tags", {}).get("name", "").lower()
        and "pitlane" not in w.get("tags", {}).get("name", "").lower()
        and "kart" not in (w.get("tags", {}).get("name", "") + " " + w.get("tags", {}).get("sport", "")).lower()
        and len(w.get("nodes", [])) >= 2
    ]
    if not filtered:
        filtered = [w for w in ways if len(w.get("nodes", [])) >= 2]

    # Se houver um único way fechado grande com mais de 40 nós e for o traçado principal
    if len(filtered) == 1:
        ns = filtered[0]["nodes"]
        return [(nodes_by_id[nid]["lon"], nodes_by_id[nid]["lat"]) for nid in ns if nid in nodes_by_id]

    remaining = [list(w["nodes"]) for w in filtered]
    chains: List[List[int]] = []

    while remaining:
        chain = remaining.pop(0)
        changed = True
        while changed:
            changed = False
            start_n, end_n = chain[0], chain[-1]
            if start_n == end_n and len(chain) > 12:
                break
            for i, seg in enumerate(remaining):
                if seg[0] == end_n:
                    chain.extend(seg[1:])
                    remaining.pop(i)
                    changed = True
                    break
                elif seg[-1] == end_n:
                    chain.extend(reversed(seg[:-1]))
                    remaining.pop(i)
                    changed = True
                    break
                elif seg[-1] == start_n:
                    chain = seg[:-1] + chain
                    remaining.pop(i)
                    changed = True
                    break
                elif seg[0] == start_n:
                    chain = list(reversed(seg[1:])) + chain
                    remaining.pop(i)
                    changed = True
                    break
        chains.append(chain)

    # Prioriza cadeia fechada mais longa; se nenhuma fechou, pega a maior cadeia e conecta por proximidade se < 150m
    closed_chains = [c for c in chains if len(c) > 10 and c[0] == c[-1]]
    if prefer_closed and closed_chains:
        best = max(closed_chains, key=len)
    else:
        best = max(chains, key=len)
        # Tenta acoplar outras cadeias se ponta ficar muito perto (<120m)
        others = [c for c in chains if c is not best]
        changed = True
        while changed and others:
            changed = False
            p_end = (nodes_by_id[best[-1]]["lon"], nodes_by_id[best[-1]]["lat"])
            p_start = (nodes_by_id[best[0]]["lon"], nodes_by_id[best[0]]["lat"])
            if haversine_m(p_end, p_start) < 60 and len(best) > 40:
                break
            best_idx = -1
            best_dist = 120.0
            reverse_seg = False
            for idx, seg in enumerate(others):
                s0 = (nodes_by_id[seg[0]]["lon"], nodes_by_id[seg[0]]["lat"])
                s1 = (nodes_by_id[seg[-1]]["lon"], nodes_by_id[seg[-1]]["lat"])
                d0 = haversine_m(p_end, s0)
                d1 = haversine_m(p_end, s1)
                if d0 < best_dist:
                    best_dist, best_idx, reverse_seg = d0, idx, False
                if d1 < best_dist:
                    best_dist, best_idx, reverse_seg = d1, idx, True
            if best_idx >= 0:
                seg = others.pop(best_idx)
                best.extend(reversed(seg) if reverse_seg else seg)
                changed = True

    return [(nodes_by_id[nid]["lon"], nodes_by_id[nid]["lat"]) for nid in best if nid in nodes_by_id]


def coords_from_segments(segments, way_nodes: Dict[int, List[int]], nodes_by_id: Dict[int, Dict[str, Any]]) -> List[Tuple[float, float]]:
    """Percurso explícito [way, nó inicial, nó final] em ordem de corrida, para traçados cujos
    ways se juntam no meio de outros ways e a costura pelas pontas não fecha (ex.: Gálvez)."""
    path: List[int] = []
    for way_id, start, end in segments:
        ns = way_nodes[way_id]
        i, j = ns.index(start), ns.index(end)
        piece = ns[i : j + 1] if i <= j else ns[j : i + 1][::-1]
        path.extend(piece if not path or path[-1] != piece[0] else piece[1:])
    return [(nodes_by_id[n]["lon"], nodes_by_id[n]["lat"]) for n in path]


def fetch_osm_layout_coords(spec: Dict[str, Any]) -> List[Tuple[float, float]]:
    kind = spec["kind"]
    if kind == "way":
        oid = spec["osm_id"]
        d = json.loads(fetch_bytes(f"https://api.openstreetmap.org/api/0.6/way/{oid}/full.json", f"way-{oid}.json").decode("utf-8"))
        els = d["elements"]
        nodes = {e["id"]: e for e in els if e["type"] == "node"}
        ways = [e for e in els if e["type"] == "way"]
        return stitch_osm_ways(ways, nodes)
    elif kind == "ways":
        els = []
        for oid in spec["osm_ids"]:
            d = json.loads(fetch_bytes(f"https://api.openstreetmap.org/api/0.6/way/{oid}/full.json", f"way-{oid}.json").decode("utf-8"))
            els.extend(d["elements"])
        nodes = {e["id"]: e for e in els if e["type"] == "node"}
        ways = [e for e in els if e["type"] == "way"]
        if spec.get("segments"):
            return coords_from_segments(spec["segments"], {w["id"]: w["nodes"] for w in ways}, nodes)
        return stitch_osm_ways(ways, nodes)
    elif kind == "relation":
        oid = spec["osm_id"]
        d = json.loads(fetch_bytes(f"https://api.openstreetmap.org/api/0.6/relation/{oid}/full.json", f"rel-{oid}.json").decode("utf-8"))
        els = d["elements"]
        nodes = {e["id"]: e for e in els if e["type"] == "node"}
        ways = [e for e in els if e["type"] == "way"]
        return stitch_osm_ways(ways, nodes)
    elif kind == "bbox":
        bbox = spec["bbox"]
        safe = bbox.replace(",", "_")
        d = json.loads(fetch_bytes(f"https://api.openstreetmap.org/api/0.6/map.json?bbox={bbox}", f"bbox-{safe}.json").decode("utf-8"))
        els = d["elements"]
        nodes = {e["id"]: e for e in els if e["type"] == "node"}
        ways = [
            e for e in els
            if e["type"] == "way"
            and e.get("tags", {}).get("highway") == "raceway"
            and e.get("tags", {}).get("oneway") == "yes"
        ]
        return stitch_osm_ways(ways, nodes, prefer_closed=False)
    raise ValueError(f"Tipo OSM desconhecido: {kind}")


def detect_oval_corners(pts: List[Tuple[float, float]], banking: str, tip_style: str) -> List[Dict[str, Any]]:
    n = len(pts)
    windows = [
        (1, "Turn 1", (0.10, 0.24), 1),
        (2, "Turn 2", (0.25, 0.39), 1),
        (3, "Turn 3", (0.60, 0.74), 3),
        (4, "Turn 4", (0.75, 0.90), 3),
    ]
    step = max(3, n // 45)
    angles = [0.0] * n
    for i in range(n):
        prev = pts[(i - step) % n]
        curr = pts[i]
        nxt = pts[(i + step) % n]
        v1x, v1y = curr[0] - prev[0], curr[1] - prev[1]
        v2x, v2y = nxt[0] - curr[0], nxt[1] - curr[1]
        angles[i] = abs(math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y))

    corners = []
    for num, name, (f0, f1), sec in windows:
        i0 = max(0, int(f0 * n))
        i1 = min(n - 1, int(f1 * n))
        best_i = max(range(i0, i1 + 1), key=lambda idx: angles[idx])
        marker = round(best_i / n, 4)
        if tip_style == "indy":
            braking = "Pé embaixo em classificação; na corrida, leve alívio no acelerador (lift) antes da entrada para poupar o dianteiro direito no vácuo."
            kerb = "Evite morder a linha branca/apron interno para não perder sustentação aerodinâmica na transição."
            tip = f"Curva à esquerda de alta velocidade (~370 km/h) com {banking} de inclinação. Em ar sujo (dirty air) atrás de outro carro, antecipe o ponto de entrada."
            gear_gt3, gear_f1 = "6ª", "6ª (IndyCar)"
        else:
            braking = "Pé embaixo constante (superspeedway). Controle o carro apenas com pequenas correções de volante."
            kerb = "Nunca cruze a linha amarela dupla pelo apron em disputa por posição (penalidade em NASCAR/iRacing)."
            tip = f"Curva inclinada de {banking} à esquerda em pelotão (pack racing). Mantenha linha firme (baixa, média ou alta) para não provocar efeito chicote no vácuo."
            gear_gt3, gear_f1 = "4ª–5ª (Stock/NASCAR)", "8ª"

        corners.append({
            "id": f"t{num}",
            "number": num,
            "code": str(num),
            "name": name,
            "x": round(pts[best_i][0], 1),
            "y": round(pts[best_i][1], 1),
            "marker": marker,
            "direction": "left",
            "severity": 1,
            "apexType": "Pé embaixo",
            "gearGt3": gear_gt3,
            "gearF1": gear_f1,
            "brakingPoint": braking,
            "kerbAdvice": kerb,
            "drivingTip": tip,
            "dangerLevel": "Médio",
            "sector": sec,
            "curated": False,
        })
    return corners


def build_extra_osm_layout(
    spec: Dict[str, Any],
    facts: Dict[str, Any],
    ed: Optional[Dict[str, Any]] = None,
    where: str = "",
    errors: Optional[List[str]] = None,
) -> Tuple[Dict[str, Any], int, str]:
    raw_coords = fetch_osm_layout_coords(spec)
    if len(raw_coords) < 10:
        raise RuntimeError(f"Poucos pontos para layout extra {spec['id']}")

    transform, view_box, proj_pts = make_project_transform(raw_coords)
    if math.hypot(proj_pts[-1][0] - proj_pts[0][0], proj_pts[-1][1] - proj_pts[0][1]) > 1.5:
        proj_pts.append(proj_pts[0])
    smooth_pts = resample_2d(proj_pts, 220)
    loop = smooth_pts[:-1]
    if signed_area(loop) > 0:
        loop = list(reversed(loop))

    sf_target = transform(spec["start_coord"])
    sf_idx = min(range(len(loop)), key=lambda i: math.hypot(loop[i][0] - sf_target[0], loop[i][1] - sf_target[1]))
    loop = loop[sf_idx:] + loop[:sf_idx]
    closed_loop = loop + [loop[0]]

    sector_bounds = parse_sector_bounds(facts.get("sectorBounds"), where, errors)
    straights = parse_straights(facts.get("straights"), where, errors)
    svg_path = to_svg_path(closed_loop, close=True)
    sector_paths = slice_sectors(closed_loop, sector_bounds)
    corners_out = detect_oval_corners(loop, spec["banking"], spec["tip_style"])
    if sector_bounds:
        for c in corners_out:
            c["sector"] = sector_of(c["marker"], sector_bounds)
    layout_overrides = facts.get("cornersOverride") if "cornersOverride" in facts else None
    corners_out = apply_editorial_corners(corners_out, ed or {}, layout_overrides=layout_overrides, is_primary=False)
    sf_pt = loop[0]
    sf_next = loop[2]
    angle_deg = round(math.degrees(math.atan2(sf_next[1] - sf_pt[1], sf_next[0] - sf_pt[0])), 1)

    layout = {
        "id": spec["id"],
        "name": facts.get("name") or spec["name"],
        "lengthM": facts.get("lengthM") or spec.get("length_m") or path_length_m_geo(raw_coords),
        "direction": facts.get("direction") or "counterclockwise",
        **({"lapRecord": facts["lapRecord"]} if facts.get("lapRecord") else {}),
        "svgPath": svg_path,
        "sectorPaths": list(sector_paths),
        **({"sectorBounds": [[round(a, 4), round(b, 4)] for a, b in sector_bounds]} if sector_bounds else {}),
        **({"straights": straights} if straights else {}),
        "viewBox": view_box,
        "startFinish": {
            "x": round(sf_pt[0], 1),
            "y": round(sf_pt[1], 1),
            "angleDeg": angle_deg,
        },
        "corners": corners_out,
        "source": "OpenStreetMap API v0.6 (ODbL)",
    }
    return layout, path_length_m_geo(raw_coords), geometry_direction(loop)


def build_osm_direct_layout(
    lspec: Dict[str, Any], facts: Dict[str, Any], ed: Dict[str, Any], where: str, errors: List[str],
    raw_coords: Optional[List[Tuple[float, float]]] = None,
    is_primary: bool = True,
) -> Optional[Tuple[Dict[str, Any], int, str]]:
    """Traçado buscado direto do OSM: orientado pelo sentido oficial, girado para a largada real
    e com as curvas nas âncoras oficiais (sem âncoras, detecção automática no laço já orientado).
    `raw_coords` vem pronto quando a geometria é do track-atlas mas os pontos de curva dele não servem."""
    if raw_coords is None:
        raw_coords = fetch_osm_layout_coords(lspec)
    if len(raw_coords) < 10:
        errors.append(f"{where}: poucos pontos OSM ({len(raw_coords)})")
        return None

    transform, view_box, proj_pts = make_project_transform(raw_coords)
    if math.hypot(proj_pts[-1][0] - proj_pts[0][0], proj_pts[-1][1] - proj_pts[0][1]) > 1.5:
        proj_pts.append(proj_pts[0])
    loop = resample_2d(proj_pts, lspec.get("resample", 220))[:-1]

    if facts.get("direction"):
        loop = orient_loop(loop, facts["direction"])
    if facts.get("startFinish"):
        sf_idx = nearest_index(loop, transform(tuple(facts["startFinish"])))
        loop = loop[sf_idx:] + loop[:sf_idx]
    else:
        errors.append(f"{where}: falta startFinish")
    closed_loop = loop + [loop[0]]

    sector_bounds = parse_sector_bounds(facts.get("sectorBounds"), where, errors)
    straights = parse_straights(facts.get("straights"), where, errors)

    anchors = facts.get("cornerAnchors") or []
    for a in anchors:
        dist = distance_to_line_m((float(a["lon"]), float(a["lat"])), raw_coords)
        if dist > ANCHOR_MAX_DIST_M:
            errors.append(f"{where}: âncora da curva {a['number']} a {dist:.0f} m da linha central (> {ANCHOR_MAX_DIST_M:.0f} m)")
    if anchors:
        corners_out = corners_from_anchors(loop, transform, anchors, sector_bounds=sector_bounds)
    else:
        corners_out = detect_corners_from_points(
            loop,
            max_corners=facts.get("cornersShown", facts.get("corners", 18)),
            sector_bounds=sector_bounds,
        )
    layout_overrides = facts.get("cornersOverride") if "cornersOverride" in facts else None
    corners_out = apply_editorial_corners(corners_out, ed, layout_overrides=layout_overrides, is_primary=is_primary)

    sf_pt, sf_next = loop[0], loop[2]
    layout = {
        "id": lspec["id"],
        "name": facts.get("name") or lspec["name"],
        "lengthM": facts.get("lengthM") or path_length_m_geo(raw_coords),
        "direction": facts.get("direction") or geometry_direction(loop),
        **({"lapRecord": facts["lapRecord"]} if facts.get("lapRecord") else {}),
        "svgPath": to_svg_path(closed_loop, close=True),
        "sectorPaths": list(slice_sectors(closed_loop, sector_bounds)),
        **({"sectorBounds": [[round(a, 4), round(b, 4)] for a, b in sector_bounds]} if sector_bounds else {}),
        **({"straights": straights} if straights else {}),
        "viewBox": view_box,
        "startFinish": {
            "x": round(sf_pt[0], 1),
            "y": round(sf_pt[1], 1),
            "angleDeg": round(math.degrees(math.atan2(sf_next[1] - sf_pt[1], sf_next[0] - sf_pt[0])), 1),
        },
        "corners": corners_out,
        "source": lspec.get("source", "OpenStreetMap API v0.6 (ODbL)"),
    }
    return layout, path_length_m_geo(raw_coords), geometry_direction(loop)


def validate_layout(where: str, layout: Dict[str, Any], facts: Dict[str, Any], measured_len_m: int, geo_direction: str) -> List[str]:
    """Confere a geometria desenhada contra os fatos oficiais do arquivo da pista."""
    errors = []
    official_len = facts.get("lengthM")
    if not official_len:
        errors.append(f"{where}: falta lengthM")
    elif abs(measured_len_m - official_len) / official_len > LENGTH_TOLERANCE:
        pct = 100.0 * (measured_len_m - official_len) / official_len
        errors.append(f"{where}: comprimento medido {measured_len_m} m difere de lengthM {official_len} m em {pct:+.1f}% (limite 3%)")
    if not facts.get("direction"):
        errors.append(f"{where}: falta direction")
    elif geo_direction != facts["direction"]:
        errors.append(f"{where}: geometria corre em {geo_direction}, oficial é {facts['direction']}")
    expected = facts.get("cornersShown", facts.get("corners"))
    if expected is None:
        errors.append(f"{where}: falta corners")
    elif len(layout["corners"]) != expected:
        errors.append(f"{where}: {len(layout['corners'])} curvas desenhadas, esperado {expected}")
    markers = [c["marker"] for c in layout["corners"]]
    if any(b <= a for a, b in zip(markers, markers[1:])):
        errors.append(f"{where}: markers das curvas fora de ordem crescente {markers}")
    return errors


def default_editorial(slug: str, raw_name: str, country_code: str, city: str, region: str) -> Dict[str, Any]:
    return {
        "name": raw_name,
        "aka": [city] if city else [],
        "countryCode": country_code,
        "countryNamePt": country_code,
        "city": city,
        "region": region,
        "trackType": "Autódromo permanente",
        "difficulty": "Intermediário",
        "categories": ["F1", "GT3"],
        "simulators": ["iRacing", "Assetto Corsa", "AMS2"],
        "summary": f"{raw_name} em {city}, circuito com geometria real do OpenStreetMap para estudo de sim racing.",
        "history": [
            f"Localizado em {city} ({region}), o circuito integra o catálogo internacional de pistas de corrida."
        ],
        "trivia": [
            f"Traçado gerado a partir de geometria real de GPS do OpenStreetMap em {city}."
        ],
        "technicalProfile": {
            "downforce": "Médio",
            "braking": "Médio",
            "tyreWear": "Médio",
            "overtaking": "Concentrado nas freadas após as principais retas",
            "weatherNote": "Acompanhe temperatura de asfalto para ajustar pressão dos pneus.",
        },
        "classGuides": {
            "gt3": "Foque em referências visuais consistentes de frenagem e tração limpa na saída das curvas lentas.",
            "f1": "Carregue velocidade mínima nas curvas de média/alta e aproveite vácuo/DRS nas retas.",
        },
        "commonMistakes": [
            "Frear tarde demais em freadas longas após retas rápidas.",
            "Acelerar cedo antes de completar a rotação no apex.",
        ],
    }


EDITORIAL_REQUIRED = (
    "name", "countryCode", "countryNamePt", "city", "region", "trackType", "difficulty", "categories",
    "simulators", "summary", "history", "trivia", "technicalProfile", "classGuides", "commonMistakes",
)


def append_track(
    catalog: List[Dict[str, Any]],
    slug: str,
    ed: Dict[str, Any],
    layouts_out: List[Dict[str, Any]],
    errors: List[str],
    facts_by_layout: Optional[Dict[str, Any]] = None,
) -> None:
    missing = [k for k in EDITORIAL_REQUIRED if k not in ed]
    if missing:
        errors.append(f"{slug}: editorial sem {', '.join(missing)}")
        return
    first_corners = layouts_out[0]["corners"] if layouts_out else []
    known_primary = {str(c["number"]) for c in first_corners} | {c["id"] for c in first_corners}
    orphans = sorted(k for k in ed.get("cornersOverride", {}) if k not in known_primary)
    if orphans:
        errors.append(f"{slug}: cornersOverride aponta para curva que não existe no traçado principal: {', '.join(orphans)}")
    if facts_by_layout:
        for lay in layouts_out:
            lay_ov = (facts_by_layout.get(lay["id"]) or {}).get("cornersOverride") or {}
            known_lay = {str(c["number"]) for c in lay["corners"]} | {c["id"] for c in lay["corners"]}
            lay_orphans = sorted(k for k in lay_ov if k not in known_lay)
            if lay_orphans:
                errors.append(f"{slug}/{lay['id']}: cornersOverride aponta para curva que não existe: {', '.join(lay_orphans)}")

    curated = sum(1 for c in first_corners if c["curated"])
    guide_maturity = "verificado" if first_corners and curated * 2 >= len(first_corners) else "base_tecnica"
    lap_record = (layouts_out[0].get("lapRecord") if layouts_out else None) or ed.get("lapRecord")
    circuit_status = ed.get("circuitStatus") or infer_circuit_status(ed["trackType"])
    circuit_kind = ed.get("circuitKind") or infer_circuit_kind(ed["trackType"])

    catalog.append({
        "slug": slug,
        "name": ed["name"],
        "aka": ed.get("aka", []),
        "countryCode": ed["countryCode"],
        "countryNamePt": ed["countryNamePt"],
        "city": ed["city"],
        "region": ed["region"],
        **({"openedYear": ed["openedYear"]} if ed.get("openedYear") else {}),
        **({"elevationM": ed["elevationM"]} if ed.get("elevationM") is not None else {}),
        "trackType": ed["trackType"],
        "circuitStatus": circuit_status,
        "circuitKind": circuit_kind,
        **({"fiaGrade": ed["fiaGrade"]} if ed.get("fiaGrade") else {}),
        "difficulty": ed["difficulty"],
        "guideMaturity": guide_maturity,
        "categories": ed["categories"],
        "simulators": ed["simulators"],
        **({"lapRecord": lap_record} if lap_record else {}),
        "summary": ed["summary"],
        "history": ed["history"],
        **({"historyTimeline": ed["historyTimeline"]} if ed.get("historyTimeline") else {}),
        "trivia": ed["trivia"],
        "technicalProfile": ed["technicalProfile"],
        "classGuides": ed["classGuides"],
        "commonMistakes": ed["commonMistakes"],
        **({"majorEvents": ed["majorEvents"]} if ed.get("majorEvents") else {}),
        "layouts": layouts_out,
    })


def validate_catalog(catalog: List[Dict[str, Any]]) -> List[str]:
    errors = []
    for t in catalog:
        slug = t["slug"]
        if not t["layouts"]:
            errors.append(f"{slug}: sem layouts")
        if not t["history"]:
            errors.append(f"{slug}: sem history")
        if not t["trivia"]:
            errors.append(f"{slug}: sem trivia")
        layout_ids = {l["id"] for l in t["layouts"]}
        for ev in t.get("majorEvents", []):
            if ev["layoutId"] not in layout_ids:
                errors.append(f"{slug}: evento {ev['id']} aponta para layout inexistente {ev['layoutId']}")
        for l in t["layouts"]:
            if not l["svgPath"] or "NaN" in l["svgPath"] or "Infinity" in l["svgPath"]:
                errors.append(f"{slug}/{l['id']}: SVG inválido")
            if not l["corners"]:
                errors.append(f"{slug}/{l['id']}: sem curvas")
            if any(math.isnan(c["x"]) or math.isnan(c["y"]) for c in l["corners"]):
                errors.append(f"{slug}/{l['id']}: curva com coordenada NaN")
    return errors


def main():
    with open(EDITORIAL_PATH, "r", encoding="utf-8") as f:
        editorial_map: Dict[str, Dict[str, Any]] = json.load(f)
    errors: List[str] = []
    track_files = load_track_files(TRACKS_DIR, errors)
    print(f"Fatos por traçado: {len(track_files)} arquivos em {TRACKS_DIR}")

    print(f"1/2 Geometria do tobi/track-atlas @ {TRACK_ATLAS_SHA[:12]} (camadas OSM + pontos de curva, sem lovely-track-data)...")
    ta_bytes = fetch_bytes(TRACK_ATLAS_TAR, f"track-atlas-{TRACK_ATLAS_SHA}.tar.gz")
    ta_files: Dict[str, bytes] = {}
    with tarfile.open(fileobj=io.BytesIO(ta_bytes), mode="r:gz") as tf:
        for member in tf.getmembers():
            if not member.isfile():
                continue
            parts = member.name.split("/", 1)
            rel = parts[1] if len(parts) > 1 else member.name
            if rel == "tracks.jsonl" or (rel.startswith("tracks/") and "/raw/layers/" in rel):
                extracted = tf.extractfile(member)
                if extracted:
                    ta_files[rel] = extracted.read()

    tracks_jsonl = ta_files["tracks.jsonl"].decode("utf-8").splitlines()
    catalog: List[Dict[str, Any]] = []
    seen_slugs = set()

    for line in tracks_jsonl:
        if not line.strip():
            continue
        item = json.loads(line)
        slug = item["slug"]
        if track_files.get(slug, {}).get("osmLayouts"):
            continue  # o arquivo da pista traz geometria própria do OSM: substitui a do atlas (ex.: Portimão)
        seen_slugs.add(slug)
        ed = editorial_map.get(
            slug,
            default_editorial(
                slug,
                item["name"],
                item.get("country", "US"),
                item.get("location", {}).get("locality", ""),
                item.get("location", {}).get("region", ""),
            ),
        )
        track_file = track_files.get(slug, {})
        ed = deep_merge(ed, track_file.get("editorial", {}))
        facts_by_layout = track_file.get("layouts", {})

        layouts_out = []
        for lay_idx, lay in enumerate(item.get("layouts", [])):
            is_primary = len(layouts_out) == 0
            center_rel = f"tracks/{slug}/raw/{lay['geometry']['centerline']}"
            if center_rel not in ta_files:
                continue
            geo = json.loads(ta_files[center_rel].decode("utf-8"))
            feat = geo["features"][0]
            raw_coords = [(float(c[0]), float(c[1])) for c in feat["geometry"]["coordinates"]]
            if len(raw_coords) < 6:
                continue

            where = f"{slug}/{lay['id']}"
            anchored_facts = facts_by_layout.get(lay["id"]) or {}
            if anchored_facts.get("cornerAnchors"):
                # Pontos de curva do atlas não servem nesta pista: usa largada e âncoras do arquivo da pista.
                lspec = {"id": lay["id"], "name": lay.get("name", "GP"), "source": "OpenStreetMap (ODbL)"}
                built = build_osm_direct_layout(lspec, anchored_facts, ed, where, errors, raw_coords, is_primary=is_primary)
                if built:
                    layout, measured_len_m, geo_direction = built
                    errors.extend(validate_layout(where, layout, anchored_facts, measured_len_m, geo_direction))
                    layouts_out.append(layout)
                continue

            transform, view_box, proj_pts = make_project_transform(raw_coords)
            if math.hypot(proj_pts[-1][0] - proj_pts[0][0], proj_pts[-1][1] - proj_pts[0][1]) > 1.0:
                proj_pts.append(proj_pts[0])
            smooth_pts = resample_2d(proj_pts, 220)
            svg_path = to_svg_path(smooth_pts, close=True)
            if any(l["svgPath"] == svg_path for l in layouts_out):
                print(f"   {slug}/{lay['id']}: mesma geometria de um traçado anterior, descartado")
                continue

            facts = facts_by_layout.get(lay["id"])
            sector_bounds = parse_sector_bounds(facts.get("sectorBounds"), where, errors) if facts and facts.get("sectorBounds") is not None else None
            if sector_bounds is None:
                for rl in lay.get("range_layers", []):
                    if rl.get("id") == "timing_sectors" and len(rl.get("items", [])) == 3:
                        sector_bounds = [(float(s["start"]), float(s["end"])) for s in rl["items"]]
                        break
            sector_paths = slice_sectors(smooth_pts, sector_bounds)
            straights = parse_straights(facts.get("straights"), where, errors) if facts else None

            sf_pt = smooth_pts[0]
            sf_next = smooth_pts[2]
            for pl in lay.get("point_layers", []):
                if pl.get("id") == "layout_points":
                    for pt_item in pl.get("items", []):
                        if pt_item.get("id") == "start_finish" and pt_item.get("location"):
                            loc = pt_item["location"]
                            sf_pt = transform((float(loc[0]), float(loc[1])))
                            break
            angle_deg = round(math.degrees(math.atan2(sf_next[1] - smooth_pts[0][1], sf_next[0] - smooth_pts[0][0])), 1)

            corners_out = []
            raw_corners = []
            for pl in lay.get("point_layers", []):
                if pl.get("id") == "corners":
                    raw_corners = pl.get("items", [])
                    break

            for idx, c in enumerate(raw_corners, start=1):
                loc = c.get("location")
                if not loc or len(loc) < 2:
                    continue
                cx, cy = transform((float(loc[0]), float(loc[1])))
                marker = float(c.get("marker", idx / max(1, len(raw_corners))))
                sec = sector_of(marker, sector_bounds)

                direction = c.get("direction", "right")
                if direction not in ("left", "right", "chicane"):
                    direction = "right"
                placement = c.get("placement") or {}
                radius_m = placement.get("radius_m")
                scale = int(c.get("scale", 2) or 2)
                labels = c.get("labels") or {}
                num = int(c.get("number", idx) or idx)
                # NÃO usa labels.driver (evita herdar dado sem licença de lovely-track-data)
                official_lbl = labels.get("official")
                label_main = official_lbl or f"Curva {num}"
                gen = build_corner_tip_from_geometry(num, direction, radius_m, scale, sec)

                corner_obj = {
                    "id": c.get("id") or f"t{num}",
                    "number": num,
                    "code": str(c.get("code") or num),
                    "name": label_main,
                    **({"officialName": official_lbl} if official_lbl else {}),
                    "x": round(cx, 1),
                    "y": round(cy, 1),
                    "marker": round(marker, 4),
                    "direction": direction,
                    **({"radiusM": round(float(radius_m), 1)} if radius_m else {}),
                    **gen,
                }
                corners_out.append(corner_obj)

            if not corners_out:
                corners_out = detect_corners_from_points(smooth_pts, sector_bounds=sector_bounds)
            layout_overrides = facts.get("cornersOverride") if facts and "cornersOverride" in facts else None
            corners_out = apply_editorial_corners(corners_out, ed, layout_overrides=layout_overrides, is_primary=is_primary)

            raw_dir = lay.get("direction", "clockwise")
            direction_norm = "counterclockwise" if raw_dir in ("anticlockwise", "counterclockwise") else "clockwise"
            if facts is None:
                errors.append(f"{where}: falta layouts.{lay['id']} em scripts/tracks/{slug}.json")
                facts = {}

            layout = {
                "id": lay["id"],
                "name": facts.get("name") or ("Traçado IMSA" if lay["id"] == "imsa" else "Traçado WEC" if lay["id"] == "wec" else ("Road Course" if slug == "daytona" else lay.get("name", "GP"))),
                "lengthM": int(facts.get("lengthM") or lay.get("length_m") or path_length_m_geo(raw_coords)),
                "direction": facts.get("direction") or direction_norm,
                **({"lapRecord": facts["lapRecord"]} if facts.get("lapRecord") else {}),
                "svgPath": svg_path,
                "sectorPaths": list(sector_paths),
                **({"sectorBounds": [[round(a, 4), round(b, 4)] for a, b in sector_bounds]} if sector_bounds else {}),
                **({"straights": straights} if straights else {}),
                "viewBox": view_box,
                "startFinish": {
                    "x": round(sf_pt[0], 1),
                    "y": round(sf_pt[1], 1),
                    "angleDeg": angle_deg,
                },
                "corners": corners_out,
                "source": "OpenStreetMap (ODbL)",
            }
            if facts:
                errors.extend(validate_layout(where, layout, facts, path_length_m_geo(raw_coords), geometry_direction(smooth_pts)))
            layouts_out.append(layout)

        if not layouts_out:
            continue

        for extra_spec in EXTRA_OSM_LAYOUTS.get(slug, []):
            where = f"{slug}/{extra_spec['id']}"
            facts = facts_by_layout.get(extra_spec["id"])
            if facts is None:
                errors.append(f"{where}: falta layouts.{extra_spec['id']} em scripts/tracks/{slug}.json")
                facts = {}
            layout, measured_len, geo_dir = build_extra_osm_layout(extra_spec, facts, ed=ed, where=where, errors=errors)
            if facts:
                errors.extend(validate_layout(where, layout, facts, measured_len, geo_dir))
            layouts_out.append(layout)

        for lspec in track_file.get("extraOsmLayouts", []):
            where = f"{slug}/{lspec['id']}"
            facts = facts_by_layout.get(lspec["id"])
            if facts is None:
                errors.append(f"{where}: falta layouts.{lspec['id']} em scripts/tracks/{slug}.json")
                facts = {}
            built = build_osm_direct_layout(lspec, facts, ed, where, errors, is_primary=False)
            if not built:
                continue
            layout, measured_len, geo_dir = built
            if facts:
                errors.extend(validate_layout(where, layout, facts, measured_len, geo_dir))
            layouts_out.append(layout)

        append_track(catalog, slug, ed, layouts_out, errors, facts_by_layout=facts_by_layout)

    print("2/2 Pistas fora do atlas: geometria direto da API OpenStreetMap v0.6, conforme osmLayouts de scripts/tracks/...")
    osm_direct = {s: f for s, f in track_files.items() if f.get("osmLayouts") and s not in seen_slugs}
    for slug in sorted(set(editorial_map) | set(track_files)):
        if slug not in seen_slugs and slug not in osm_direct:
            errors.append(f"{slug}: fora do track-atlas e sem osmLayouts em scripts/tracks/{slug}.json (sem geometria)")

    for slug, track_file in osm_direct.items():
        seen_slugs.add(slug)
        ed = deep_merge(editorial_map.get(slug, {}), track_file.get("editorial", {}))
        facts_by_layout = track_file.get("layouts", {})
        layouts_out = []
        for lay_idx, lspec in enumerate(track_file["osmLayouts"]):
            where = f"{slug}/{lspec['id']}"
            facts = facts_by_layout.get(lspec["id"])
            if facts is None:
                errors.append(f"{where}: falta layouts.{lspec['id']} em scripts/tracks/{slug}.json")
                facts = {}
            built = build_osm_direct_layout(lspec, facts, ed, where, errors, is_primary=(lay_idx == 0))
            if not built:
                continue
            layout, measured_len, geo_dir = built
            if facts:
                errors.extend(validate_layout(where, layout, facts, measured_len, geo_dir))
            layouts_out.append(layout)
        append_track(catalog, slug, ed, layouts_out, errors, facts_by_layout=facts_by_layout)

    priority = [
        "interlagos", "velocitta", "goiania", "cascavel", "taruma", "londrina",
        "spa-francorchamps", "monza", "silverstone", "suzuka", "imola",
        "daytona", "circuit-de-la-sarthe", "bathurst", "nurburgring",
        "laguna-seca", "red-bull-ring", "barcelona", "sebring", "road-atlanta",
        "watkins-glen", "monaco",
    ]
    prio_idx = {s: i for i, s in enumerate(priority)}
    catalog.sort(key=lambda t: (0 if t["slug"] in prio_idx else 1, prio_idx.get(t["slug"], 999), t["name"]))

    errors.extend(validate_catalog(catalog))
    if errors:
        print(f"\nFALHOU: {len(errors)} erro(s) de validação; nada foi gravado.", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        sys.exit(1)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=2)

    # Exportação ODbL pública (Share-Alike) com atribuição explícita
    odbl_export = {
        "license": "Open Database License (ODbL) v1.0",
        "attribution": "© OpenStreetMap contributors",
        "licenseUrl": "https://opendatacommons.org/licenses/odbl/1-0/",
        "tracks": [
            {
                "slug": t["slug"],
                "name": t["name"],
                "countryCode": t["countryCode"],
                "city": t["city"],
                "layouts": [
                    {
                        "id": l["id"],
                        "name": l["name"],
                        "lengthM": l["lengthM"],
                        "direction": l["direction"],
                        "viewBox": l["viewBox"],
                        "svgPath": l["svgPath"],
                        "sectorPaths": l["sectorPaths"],
                        "startFinish": l["startFinish"],
                        "corners": [
                            {
                                "id": c["id"],
                                "number": c["number"],
                                "name": c["name"],
                                "x": c["x"],
                                "y": c["y"],
                                "direction": c["direction"],
                                "sector": c["sector"],
                            }
                            for c in l["corners"]
                        ],
                        "source": l["source"],
                    }
                    for l in t["layouts"]
                ],
            }
            for t in catalog
        ],
    }
    PUBLIC_ODBL_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(PUBLIC_ODBL_PATH, "w", encoding="utf-8") as f:
        json.dump(odbl_export, f, ensure_ascii=False)

    total_corners = sum(len(l["corners"]) for t in catalog for l in t["layouts"])
    total_layouts = sum(len(t["layouts"]) for t in catalog)
    br_count = sum(1 for t in catalog if t["countryCode"] == "BR")
    verified_count = sum(1 for t in catalog if t["guideMaturity"] == "verificado")
    print(
        f"OK! {len(catalog)} circuitos ({br_count} brasileiros, {verified_count} guias verificados), "
        f"{total_layouts} traçados e {total_corners} curvas. Geometria OpenStreetMap (ODbL, via track-atlas "
        f"@ {TRACK_ATLAS_SHA[:12]} e API OSM v0.6); fatos de scripts/tracks/; texto de scripts/editorial-ptbr.json."
    )


if __name__ == "__main__":
    main()
