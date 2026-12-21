"""Kiem tra anh va noi dung reels truoc khi dung.
python3 check_anh.py specs/rXX.json     -> thoat ma 1 neu KHONG DAT

Quy tac (anh Son yeu cau 22/12/2026, thay quy tac 21/12):
- KHONG anh nao duoc trung voi anh da dung o BAT KY bai YouTube nao truoc do
  (moi reels da dang / cho duyet / da duyet + anh ghi trong img/da_dung_khac.json: anh bia, video dai...).
- So trung theo 2 cach: cung anh goc (img/nguon.json) VA giong nhau ve hinh (dHash, sai khac <= 10/64 bit),
  nen anh cat/phong to/doi ten tu cung 1 anh van bi bat.
- Khong lap anh trong cung reels. Anh khong bi phong to qua MAX_UP (vo net).
- Loi doc cau 1-7 khong giong het cau cua cac reels truoc.
"""
import sys, os, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_reel import D, W, H, MAX_UP, need_panel, panel_h

src = json.load(open(f"{D}/img/nguon.json"))
key = lambda p: src.get(os.path.basename(p), os.path.basename(p))

def dhash(path):
    g = Image.open(path).convert("L").resize((9, 8), Image.LANCZOS)
    a = np.asarray(g, dtype=np.int16); return (a[:, 1:] > a[:, :-1]).flatten()

root = os.path.abspath(f"{D}/../.."); me = os.path.abspath(sys.argv[1])
q = json.load(open(f"{root}/queue.json"))
done = [r for r in q["reels"] if r["status"] in ("posted", "cho_duyet", "da_duyet") and os.path.abspath(f"{root}/{r['spec']}") != me]
used = []   # (img, nguon bai)
oldl = set()
for r in done:
    p = json.load(open(f"{root}/{r['spec']}"))
    used += [(x["img"], os.path.basename(r["spec"])) for x in p["slides"]]
    oldl |= {l.strip().lower() for l in p["lines"][:7]}
khac = f"{D}/img/da_dung_khac.json"
if os.path.exists(khac):
    used += [(x["img"], x.get("bai", "khac")) for x in json.load(open(khac))]
ukeys = {key(u): b for u, b in used}
uh = [(dhash(f"{D}/{u}"), u, b) for u, b in used if os.path.exists(f"{D}/{u}")]

s = json.load(open(me)); err = []
print(f"So voi {len(set(u for u,_ in used))} anh da dung o {len(done)} reels + bai khac")
ks = [key(x["img"]) for x in s["slides"]]
if len(set(ks)) < len(ks): err.append("lap anh trong cung reels")
for i, x in enumerate(s["slides"], 1):
    f = f"{D}/{x['img']}"; w, h = Image.open(f).size
    pan = need_panel(x, (w, h)); m = 1.08 if pan else 1.14
    up = max(W * m / w, (panel_h(x, (w, h)) if pan else H) * m / h)
    note = ""
    if key(x["img"]) in ukeys: note = f"TRUNG anh goc voi {ukeys[key(x['img'])]}"; err.append(f"slide {i} {note}")
    else:
        hx = dhash(f); near = [(int((hx != hu).sum()), u, b) for hu, u, b in uh]
        near = [n for n in near if n[0] <= 10]
        if near: d, u, b = min(near); note = f"GIONG HINH {u} ({b}, lech {d})"; err.append(f"slide {i} {note}")
    print(f"  slide {i}: {x['img']} {w}x{h} {'khung' if pan else 'tran'} x{up:.2f} {note or 'moi'}")
    if up > MAX_UP + 0.01: err.append(f"slide {i} phong to {up:.2f}x, vo net")
same = [i + 1 for i, l in enumerate(s["lines"][:7]) if l.strip().lower() in oldl]
if same: err.append(f"cau {same} giong het reels truoc")
print("KHONG DAT: " + "; ".join(err) if err else "DAT"); sys.exit(bool(err))
