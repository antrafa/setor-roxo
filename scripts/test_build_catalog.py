#!/usr/bin/env python3
"""Checagem mínima das funções do build-catalog.py: `python3 scripts/test_build_catalog.py`."""

import importlib.util
import math
from pathlib import Path

spec = importlib.util.spec_from_file_location("build_catalog", Path(__file__).with_name("build-catalog.py"))
bc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bc)


def test_deep_merge():
    base = {"a": {"b": 1, "c": 2}, "l": [1, 2], "x": 1}
    merged = bc.deep_merge(base, {"a": {"c": 3}, "l": [9], "n": {"k": 1}})
    assert merged == {"a": {"b": 1, "c": 3}, "l": [9], "x": 1, "n": {"k": 1}}, merged
    assert base == {"a": {"b": 1, "c": 2}, "l": [1, 2], "x": 1}, "base não pode ser alterada"


def test_orientation():
    # Tela com y para baixo: direita e depois para baixo = horário.
    square = [(0, 0), (10, 0), (10, 10), (0, 10)]
    assert bc.geometry_direction(square) == "clockwise"
    assert bc.orient_loop(square, "clockwise") == square
    ccw = bc.orient_loop(square, "counterclockwise")
    assert ccw == list(reversed(square))
    assert bc.geometry_direction(ccw) == "counterclockwise"


def circle(n=100, r=100.0):
    # Horário na tela (y para baixo), começando à direita do centro.
    return [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def test_anchor_projection():
    loop = circle()
    identity = lambda p: p  # âncora já em coordenadas de tela
    anchors = [
        {"number": 1, "name": "Primeira", "lon": 0.0, "lat": 103.0},  # perto do índice 25
        {"number": 2, "lon": -98.0, "lat": 1.0},  # perto do índice 50
    ]
    c1, c2 = bc.corners_from_anchors(loop, identity, anchors)
    assert (c1["id"], c1["number"], c1["code"], c1["name"], c1["officialName"]) == ("t1", 1, "1", "Primeira", "Primeira")
    assert c1["marker"] == 0.25 and (c1["x"], c1["y"]) == (round(loop[25][0], 1), round(loop[25][1], 1)), c1
    assert c2["marker"] == 0.5 and c2["name"] == "Curva 2" and "officialName" not in c2, c2
    assert c1["direction"] == "right", "laço horário só vira à direita"
    rev = list(reversed(loop))
    assert bc.corners_from_anchors(rev, identity, anchors[:1])[0]["direction"] == "left"
    assert bc.severity_from_turn(-2.0) == bc.severity_from_turn(2.0) == 4, "curva à esquerda tem ângulo negativo"


def test_distance_to_line():
    line = [(0.0, 0.0), (0.01, 0.0), (0.01, 0.01), (0.0, 0.01)]
    d = bc.distance_to_line_m((0.005, 0.0002), line)  # 0,0002° de latitude ≈ 22 m do segmento
    assert 21 < d < 23, d


def test_validate_length_and_more():
    layout = {"corners": [{"marker": 0.1}, {"marker": 0.4}, {"marker": 0.8}]}
    facts = {"lengthM": 5000, "direction": "clockwise", "corners": 3}
    assert bc.validate_layout("x/gp", layout, facts, 5140, "clockwise") == []  # +2,8%
    errs = bc.validate_layout("x/gp", layout, facts, 5200, "clockwise")  # +4%
    assert len(errs) == 1 and "comprimento" in errs[0], errs
    errs = bc.validate_layout("x/gp", layout, facts, 4840, "counterclockwise")  # -3,2% e sentido
    assert len(errs) == 2, errs
    shown = dict(facts, cornersShown=2)
    assert any("curvas desenhadas" in e for e in bc.validate_layout("x/gp", layout, shown, 5000, "clockwise"))
    bad_order = {"corners": [{"marker": 0.5}, {"marker": 0.2}, {"marker": 0.8}]}
    assert any("ordem" in e for e in bc.validate_layout("x/gp", bad_order, facts, 5000, "clockwise"))
    assert len(bc.validate_layout("x/gp", layout, {}, 5000, "clockwise")) == 3  # faltam os três fatos


def test_curated_flag():
    corners = [{"number": 1, "id": "t1"}, {"number": 2, "id": "t2"}, {"number": 3, "id": "t3"}]
    ed = {"cornersOverride": {"1": {"name": "S do Senna", "drivingTip": "...", "isPriority": True, "trap": "Perder o apex da T2"}, "2": {"name": "só nome"}}}
    out = bc.apply_editorial_corners([dict(c) for c in corners], ed)
    assert [c["curated"] for c in out] == [True, False, False]
    assert out[0].get("isPriority") is True and out[0].get("trap") == "Perder o apex da T2"
    assert out[1]["name"] == "só nome"

    # Traçado secundário não herda overrides do traçado principal
    sec_out = bc.apply_editorial_corners([dict(c) for c in corners], ed, is_primary=False)
    assert all(not c["curated"] and "isPriority" not in c for c in sec_out)

    # Override explícito do layout secundário funciona isolado
    lay_ov = {"2": {"name": "McLaren", "drivingTip": "Freada curta", "isPriority": True}}
    sec_custom = bc.apply_editorial_corners([dict(c) for c in corners], ed, layout_overrides=lay_ov, is_primary=False)
    assert [c["curated"] for c in sec_custom] == [False, True, False]
    assert sec_custom[1]["name"] == "McLaren" and sec_custom[1]["isPriority"] is True


def test_sector_bounds_and_classification():
    bounds = bc.parse_sector_bounds([[0.0, 0.32], [0.32, 0.72], [0.72, 1.0]], "test/gp")
    assert bounds == [(0.0, 0.32), (0.32, 0.72), (0.72, 1.0)]
    assert bc.sector_of(0.31, bounds) == 1
    assert bc.sector_of(0.35, bounds) == 2  # sem bounds seria setor 2 também, mas 0.70 muda!
    assert bc.sector_of(0.70, bounds) == 2
    assert bc.sector_of(0.70, None) == 3
    assert bc.sector_of(0.75, bounds) == 3

    assert bc.infer_circuit_status("Autódromo permanente (desativado em 2022)") == "historico"
    assert bc.infer_circuit_status("Circuito de rua") == "temporario"
    assert bc.infer_circuit_status("Autódromo permanente") == "ativo"
    assert bc.infer_circuit_kind("Roval (Oval + Infield)") == "Roval"
    assert bc.infer_circuit_kind("Autódromo permanente em antigo aeródromo") == "Aeródromo"
    assert bc.infer_circuit_kind("Circuito semipermanente em parque") == "Semipermanente"
    assert bc.infer_circuit_kind("Autódromo permanente") == "Permanente"


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print(f"ok  {name}")
