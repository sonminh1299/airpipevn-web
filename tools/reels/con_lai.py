"""Liet ke anh trong img/ CHUA dung o bai YouTube nao (kho anh con lai cho reels moi).
python3 con_lai.py            -> in danh sach anh con dung duoc, kem loai (nhom/thep/khac) tu img/kho_anh.json
Anh da dung = anh trong moi reels posted/cho_duyet/da_duyet + img/da_dung_khac.json, so theo anh goc va dHash.
"""
import os, json, glob
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(f"{D}/../..")
src = json.load(open(f"{D}/img/nguon.json")); key = lambda p: src.get(os.path.basename(p), os.path.basename(p))
kho = json.load(open(f"{D}/img/kho_anh.json")) if os.path.exists(f"{D}/img/kho_anh.json") else {}
def dhash(p):
    a = np.asarray(Image.open(p).convert("L").resize((9, 8), Image.LANCZOS), dtype=np.int16); return (a[:, 1:] > a[:, :-1]).flatten()
q = json.load(open(f"{root}/queue.json")); used = []
for r in q["reels"]:
    if r["status"] in ("posted", "cho_duyet", "da_duyet"):
        used += [x["img"] for x in json.load(open(f"{root}/{r['spec']}"))["slides"]]
if os.path.exists(f"{D}/img/da_dung_khac.json"): used += [x["img"] for x in json.load(open(f"{D}/img/da_dung_khac.json"))]
uk = {key(u) for u in used}; uh = [dhash(f"{D}/{u}") for u in used if os.path.exists(f"{D}/{u}")]
n = 0
for f in sorted(glob.glob(f"{D}/img/*.*")):
    b = os.path.basename(f)
    if b.endswith(".json"): continue
    if key(b) in uk or any((dhash(f) != h).sum() <= 10 for h in uh): continue
    info = kho.get(b, {}); w, h = Image.open(f).size; n += 1
    print(f"{b:48s} {w}x{h:<5} {info.get('loai','?'):5s} {info.get('mo_ta','')}")
print(f"-- con {n} anh chua dung")
