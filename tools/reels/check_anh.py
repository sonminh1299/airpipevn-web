"""Kiem tra anh va noi dung reels truoc khi dung (yeu cau cua anh Son 21/12/2026).
python3 check_anh.py specs/rXX.json     -> thoat ma 1 neu KHONG DAT
- Toi da 2/7 anh trung voi 2 reels gan nhat; slide 1 va 2 phai la anh moi; khong lap anh trong cung reels.
- Anh khong bi phong to qua MAX_UP (vo net).
- Loi doc: cau 1-7 khong giong het cau trong 2 reels gan nhat; cau 8 (lien he) chi nhac nen doi cach noi.
Cac file cat/chup tu cung 1 anh goc khai bao trong img/nguon.json -> tinh la CUNG 1 anh.
"""
import sys, os, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_reel import D, W, H, MAX_UP, need_panel, panel_h
src = json.load(open(f"{D}/img/nguon.json"))
key = lambda p: src.get(os.path.basename(p), os.path.basename(p))
root = os.path.abspath(f"{D}/../.."); me = os.path.abspath(sys.argv[1])
q = json.load(open(f"{root}/queue.json"))
done = [r for r in q["reels"] if r["status"] in ("posted", "cho_duyet", "da_duyet") and os.path.abspath(f"{root}/{r['spec']}") != me]
prev = [os.path.abspath(f"{root}/{r['spec']}") for r in sorted(done, key=lambda r: r.get("ngay", ""))][-2:]
s = json.load(open(me)); P = [json.load(open(p)) for p in prev]
old = {key(x["img"]) for p in P for x in p["slides"]}; oldl = {l.strip().lower() for p in P for l in p["lines"]}
err = []; ks = [key(x["img"]) for x in s["slides"]]; rep = [i + 1 for i, k in enumerate(ks) if k in old]
print("So voi:", [os.path.basename(p) for p in prev], "| slide dung anh cu:", rep or "khong")
if len(rep) > 2: err.append(f"{len(rep)} anh cu (toi da 2)")
if set(rep) & {1, 2}: err.append("slide 1-2 phai la anh moi")
if len(set(ks)) < len(ks): err.append("lap anh trong cung reels")
for i, x in enumerate(s["slides"], 1):
    w, h = Image.open(f"{D}/{x['img']}").size; pan = need_panel(x, (w, h)); m = 1.08 if pan else 1.14
    up = max(W * m / w, (panel_h(x, (w, h)) if pan else H) * m / h)
    print(f"  slide {i}: {x['img']} {w}x{h} {'khung' if pan else 'tran man hinh'} phong to {up:.2f}x")
    if up > MAX_UP + 0.01: err.append(f"slide {i} phong to {up:.2f}x, vo net")
same = [i + 1 for i, l in enumerate(s["lines"]) if l.strip().lower() in oldl]
if same == [8]: print("  Nhac: cau 8 giong reels truoc, nen doi cach noi")
elif same: err.append(f"cau {same} giong het reels truoc")
print("KHONG DAT: " + "; ".join(err) if err else "DAT"); sys.exit(bool(err))
