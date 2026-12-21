"""MCP server boc tach khoi luong tu ban ve CAD (DXF, DWG).

Cong cu:
  - cad_tong_quan: thong tin chung, don vi, danh sach layer va so doi tuong
  - cad_do_dai_theo_layer: tong chieu dai LINE/POLYLINE/ARC/SPLINE theo layer (boc ong)
  - cad_dem_block: dem block (phu kien: co, te, van...) theo ten va layer
  - cad_doc_text: doc TEXT/MTEXT (ghi chu DN, kich thuoc ong...)
  - cad_boc_khoi_luong: bang tong hop ong + phu kien, xuat CSV neu can

DWG: can ODA File Converter (mien phi) cai tren may; neu khong co, luu ban ve thanh DXF.
"""

from __future__ import annotations

import csv
import math
import re
from collections import defaultdict
from pathlib import Path

import ezdxf
from ezdxf import units
try:  # mcp 2.x
    from mcp.server.mcpserver import MCPServer as _Server
except ImportError:  # mcp 1.x
    from mcp.server.fastmcp import FastMCP as _Server

mcp = _Server("cad-boc-tach")

# Ma don vi INSUNITS -> he so doi sang met
_TO_METER = {
    units.MM: 0.001,
    units.CM: 0.01,
    units.M: 1.0,
    units.IN: 0.0254,
    units.FT: 0.3048,
}


def _open(path: str):
    p = Path(path).expanduser()
    if not p.exists():
        raise FileNotFoundError(f"Khong thay file: {p}")
    if p.suffix.lower() == ".dwg":
        from ezdxf.addons import odafc

        if not odafc.is_installed():
            raise RuntimeError(
                "File DWG can ODA File Converter (mien phi, opendesign.com). "
                "Hoac mo trong AutoCAD va Save As -> DXF roi goi lai."
            )
        return odafc.readfile(str(p))
    try:
        return ezdxf.readfile(str(p))
    except ezdxf.DXFStructureError:
        from ezdxf import recover

        doc, _ = recover.readfile(str(p))
        return doc


def _scale(doc, don_vi: str | None) -> tuple[float, str]:
    """He so doi chieu dai ve met. don_vi: mm|cm|m|auto."""
    if don_vi and don_vi != "auto":
        return {"mm": 0.001, "cm": 0.01, "m": 1.0}[don_vi], don_vi
    code = doc.header.get("$INSUNITS", 0)
    if code in _TO_METER:
        return _TO_METER[code], units.unit_name(code)
    return 0.001, "mm (mac dinh, ban ve khong khai bao don vi)"


def _length(e) -> float:
    t = e.dxftype()
    try:
        if t == "LINE":
            return e.dxf.start.distance(e.dxf.end)
        if t in ("LWPOLYLINE", "POLYLINE"):
            from ezdxf import path as ezpath

            return sum(
                a.distance(b)
                for a, b in _pairs(list(ezpath.make_path(e).flattening(0.5)))
            )
        if t == "ARC":
            span = (e.dxf.end_angle - e.dxf.start_angle) % 360 or 360
            return math.radians(span) * e.dxf.radius
        if t == "CIRCLE":
            return 2 * math.pi * e.dxf.radius
        if t in ("SPLINE", "ELLIPSE"):
            return sum(a.distance(b) for a, b in _pairs(list(e.flattening(0.5))))
    except Exception:
        return 0.0
    return 0.0


def _pairs(pts):
    return zip(pts, pts[1:])


def _entities(doc, layout: str | None):
    if layout:
        return doc.layouts.get(layout)
    return doc.modelspace()


def _match(layer: str, loc: str | None) -> bool:
    return not loc or re.search(loc, layer, re.IGNORECASE) is not None


@mcp.tool()
def cad_tong_quan(duong_dan: str) -> dict:
    """Thong tin chung ban ve: phien ban, don vi, layout, layer va so doi tuong moi loai."""
    doc = _open(duong_dan)
    msp = doc.modelspace()
    theo_layer: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for e in msp:
        theo_layer[e.dxf.layer][e.dxftype()] += 1
    return {
        "phien_ban": doc.dxfversion,
        "don_vi": _scale(doc, None)[1],
        "layouts": [l.name for l in doc.layouts],
        "so_block_dinh_nghia": len([b for b in doc.blocks if not b.name.startswith("*")]),
        "layers": {k: dict(v) for k, v in sorted(theo_layer.items())},
    }


@mcp.tool()
def cad_do_dai_theo_layer(
    duong_dan: str, loc_layer: str | None = None, don_vi: str = "auto", layout: str | None = None
) -> dict:
    """Tong chieu dai (met) cac duong LINE/POLYLINE/ARC/SPLINE theo layer.

    loc_layer: regex loc ten layer (vd 'ONG|PIPE|DN'). don_vi: auto|mm|cm|m.
    Duong ve ben trong block (INSERT) cung duoc tinh.
    """
    doc = _open(duong_dan)
    k, ten_dv = _scale(doc, don_vi)
    tong: dict[str, float] = defaultdict(float)
    dem: dict[str, int] = defaultdict(int)

    def walk(ents):
        for e in ents:
            if e.dxftype() == "INSERT":
                walk(e.virtual_entities())
                continue
            if not _match(e.dxf.layer, loc_layer):
                continue
            L = _length(e)
            if L > 0:
                tong[e.dxf.layer] += L * k
                dem[e.dxf.layer] += 1

    walk(_entities(doc, layout))
    return {
        "don_vi_ban_ve": ten_dv,
        "theo_layer_m": {l: round(v, 3) for l, v in sorted(tong.items())},
        "so_doan": dict(dem),
        "tong_m": round(sum(tong.values()), 3),
    }


@mcp.tool()
def cad_dem_block(duong_dan: str, loc_layer: str | None = None, loc_ten: str | None = None) -> dict:
    """Dem so block (phu kien, van, thiet bi) theo ten block va layer. Loc bang regex."""
    doc = _open(duong_dan)
    kq: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for e in doc.modelspace().query("INSERT"):
        name = e.dxf.name
        if _match(e.dxf.layer, loc_layer) and _match(name, loc_ten):
            kq[name][e.dxf.layer] += 1
    return {
        "blocks": {n: {"tong": sum(v.values()), "theo_layer": dict(v)} for n, v in sorted(kq.items())},
        "tong": sum(sum(v.values()) for v in kq.values()),
    }


@mcp.tool()
def cad_doc_text(duong_dan: str, loc_layer: str | None = None, loc_noi_dung: str | None = None, gioi_han: int = 500) -> list[dict]:
    """Doc TEXT/MTEXT/thuoc tinh block (ghi chu DN, cao do, ten thiet bi...)."""
    doc = _open(duong_dan)
    out = []
    for e in doc.modelspace().query("TEXT MTEXT INSERT"):
        if not _match(e.dxf.layer, loc_layer):
            continue
        if e.dxftype() == "INSERT":
            texts = [f"{a.dxf.tag}={a.dxf.text}" for a in e.attribs]
        else:
            texts = [e.plain_text() if e.dxftype() == "MTEXT" else e.dxf.text]
        for t in texts:
            if t and _match(t, loc_noi_dung):
                p = e.dxf.insert
                out.append({"layer": e.dxf.layer, "text": t, "x": round(p.x, 2), "y": round(p.y, 2)})
                if len(out) >= gioi_han:
                    return out
    return out


@mcp.tool()
def cad_boc_khoi_luong(
    duong_dan: str,
    loc_layer_ong: str | None = None,
    loc_layer_phu_kien: str | None = None,
    don_vi: str = "auto",
    hao_hut_phan_tram: float = 0.0,
    xuat_csv: str | None = None,
) -> dict:
    """Bang boc tach: chieu dai ong theo layer (co hao hut) + so luong phu kien (block).

    Quy uoc nen dung: moi duong kinh ong mot layer (vd ONG_DN25), phu kien la block.
    xuat_csv: duong dan file .csv de luu bang khoi luong.
    """
    ong = cad_do_dai_theo_layer(duong_dan, loc_layer_ong, don_vi)
    pk = cad_dem_block(duong_dan, loc_layer_phu_kien)
    he_so = 1 + hao_hut_phan_tram / 100
    rows = [
        ["Ong", layer, "m", round(L, 2), round(L * he_so, 2)]
        for layer, L in ong["theo_layer_m"].items()
    ] + [["Phu kien", name, "cai", v["tong"], v["tong"]] for name, v in pk["blocks"].items()]
    if xuat_csv:
        with open(Path(xuat_csv).expanduser(), "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["Loai", "Hang muc", "Don vi", "Khoi luong", f"KL co hao hut {hao_hut_phan_tram}%"])
            w.writerows(rows)
    return {"don_vi_ban_ve": ong["don_vi_ban_ve"], "bang": rows, "csv": xuat_csv}


# ---------------------------------------------------------------------------
# Doc truc tiep ban ve dang mo trong AutoCAD (chi Windows, can: pip install pywin32)
# ---------------------------------------------------------------------------

_ACAD_TO_METER = {4: 0.001, 5: 0.01, 6: 1.0, 1: 0.0254, 2: 0.3048}


def _acad():
    try:
        import win32com.client
    except ImportError as exc:
        raise RuntimeError(
            "Doc truc tiep AutoCAD chi chay tren Windows co AutoCAD; can 'pip install pywin32'."
        ) from exc
    try:
        return win32com.client.GetActiveObject("AutoCAD.Application")
    except Exception as exc:
        raise RuntimeError("Chua mo AutoCAD, hoac AutoCAD dang ban lenh (bam Esc roi thu lai).") from exc


def _acad_doc(app, ten_ban_ve: str | None):
    if not ten_ban_ve:
        return app.ActiveDocument
    for d in app.Documents:
        if d.Name.lower() == ten_ban_ve.lower():
            return d
    raise ValueError(f"Khong thay ban ve dang mo ten '{ten_ban_ve}'.")


def _acad_length(o) -> float:
    n = o.ObjectName
    try:
        if n in ("AcDbLine", "AcDbPolyline", "AcDb2dPolyline", "AcDb3dPolyline"):
            return float(o.Length)
        if n == "AcDbArc":
            return float(o.ArcLength)
        if n == "AcDbCircle":
            return float(o.Circumference)
    except Exception:
        return 0.0
    return 0.0


@mcp.tool()
def autocad_ban_ve_dang_mo() -> dict:
    """Danh sach ban ve dang mo trong AutoCAD tren may nay (Windows)."""
    app = _acad()
    return {
        "dang_lam_viec": app.ActiveDocument.Name,
        "ban_ve": [{"ten": d.Name, "duong_dan": d.FullName} for d in app.Documents],
    }


@mcp.tool()
def autocad_boc_truc_tiep(
    ten_ban_ve: str | None = None,
    chi_vung_chon: bool = False,
    loc_layer_ong: str | None = None,
    loc_layer_phu_kien: str | None = None,
    don_vi: str = "auto",
    hao_hut_phan_tram: float = 0.0,
    xuat_csv: str | None = None,
) -> dict:
    """Boc khoi luong ngay tren ban ve dang mo trong AutoCAD, khong can luu file.

    ten_ban_ve: bo trong = ban ve dang lam viec. chi_vung_chon: chi tinh cac doi tuong
    dang chon (chon truoc trong AutoCAD). Ong = LINE/POLYLINE/ARC theo layer,
    phu kien = block (lay ten that cua dynamic block). Chi doc, khong sua ban ve.
    """
    app = _acad()
    doc = _acad_doc(app, ten_ban_ve)
    if don_vi != "auto":
        k = {"mm": 0.001, "cm": 0.01, "m": 1.0}[don_vi]
    else:
        k = _ACAD_TO_METER.get(int(doc.GetVariable("INSUNITS")), 0.001)

    if chi_vung_chon:
        ss = doc.PickfirstSelectionSet
        objs = [ss.Item(i) for i in range(ss.Count)]
        if not objs:
            ss = doc.ActiveSelectionSet
            objs = [ss.Item(i) for i in range(ss.Count)]
        if not objs:
            raise ValueError("Chua chon doi tuong nao trong AutoCAD.")
    else:
        objs = list(doc.ModelSpace)

    ong: dict[str, float] = defaultdict(float)
    pk: dict[str, int] = defaultdict(int)
    for o in objs:
        layer = o.Layer
        if o.ObjectName == "AcDbBlockReference":
            if _match(layer, loc_layer_phu_kien):
                try:
                    name = o.EffectiveName
                except Exception:
                    name = o.Name
                pk[name] += 1
        elif _match(layer, loc_layer_ong):
            L = _acad_length(o)
            if L > 0:
                ong[layer] += L * k

    he_so = 1 + hao_hut_phan_tram / 100
    rows = [["Ong", l, "m", round(v, 2), round(v * he_so, 2)] for l, v in sorted(ong.items())]
    rows += [["Phu kien", n, "cai", c, c] for n, c in sorted(pk.items())]
    if xuat_csv:
        with open(Path(xuat_csv).expanduser(), "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["Loai", "Hang muc", "Don vi", "Khoi luong", f"KL co hao hut {hao_hut_phan_tram}%"])
            w.writerows(rows)
    return {"ban_ve": doc.Name, "so_doi_tuong_da_doc": len(objs), "bang": rows, "csv": xuat_csv}


if __name__ == "__main__":
    mcp.run()
