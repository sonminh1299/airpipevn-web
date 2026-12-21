"""Tao Reels/Shorts ban ong nhom khi nen theo form reels dau tien (04-ong-nhom-khi-nen).
python3 make_reel.py spec.json voice.wav out_youtube.mp4 [out_tiktok.mp4]

spec.json:
{
 "lines": [8 cau doc; cau 1-7 ung voi 7 slide, cau 8 ung voi endcard],
 "slides": [ {"img": "img/xxx.webp", "big": "Dong 1|Dong 2", "small": "phu de", "tag": "dia diem (co the rong)", "dir": 1}, ... 7 slide ]
}
- voice.wav: 1 file giong doc ca 8 cau (Adam VClip, moi cau 1 dong). Thoi gian tung cau duoc can bang whisper.
- Slide co the them "cx" (0-1: tam ngang can lay), "panel" (true/false), "panel_h". Anh nho tu dong dat trong khung de giu net.
- TRUOC KHI DUNG: chay check_anh.py <spec.json> (anh khong trung 2 reels truoc, khong vo net).
- Khong chay chu (khong caption), khong dai mau xanh tren/duoi, chu co bong mo.
"""
import sys, os, json, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

D = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, XF = 1080, 1920, 30, 8
FB, FX, FS = (f"{D}/fonts/Inter-{n}.otf" for n in ("Bold", "ExtraBold", "SemiBold"))
BLUE = (30, 143, 225)
LOGO = Image.open(f"{D}/logo.png").convert("RGB")

def font(p, s): return ImageFont.truetype(p, s)

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

def logo_chip(h):
    lg = LOGO.copy(); r = h / lg.height
    lg = lg.resize((int(lg.width * r), h), Image.LANCZOS); pad = int(h * .18)
    chip = Image.new("RGBA", (lg.width + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(chip).rounded_rectangle((0, 0, chip.width - 1, chip.height - 1), radius=pad * 2, fill="white")
    chip.paste(lg, (pad, pad)); return chip

def overlay(big_t, small_t, tag, cta):
    txt = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(txt)
    ft = font(FX, 76); lines = [l2 for part in big_t.split('|') for l2 in wrap(d, part, ft, W - 130)]
    y = 290
    for ln in lines:
        d.text((64, y), ln, font=ft, fill="white", stroke_width=3, stroke_fill=(10, 20, 40)); y += 92
    d.rounded_rectangle((64, y + 18, 184, y + 28), radius=5, fill=(63, 169, 245))
    fs2 = font(FS, 40); yy = y + 50
    for ln in wrap(d, small_t, fs2, W - 130):
        d.text((64, yy), ln, font=fs2, fill=(235, 245, 255), stroke_width=3, stroke_fill=(10, 20, 40)); yy += 52
    if tag:
        ft2 = font(FS, 32); tw = d.textlength(tag, font=ft2)
        d.rounded_rectangle((60, 1430, 60 + tw + 44, 1490), radius=30, fill=(0, 0, 0, 150))
        d.text((82, 1460), tag, font=ft2, fill="white", anchor="lm")
    if cta:
        fc = font(FB, 42); tw = d.textlength(cta, font=fc)
        d.rounded_rectangle((W / 2 - tw / 2 - 34, 1560, W / 2 + tw / 2 + 34, 1644), radius=42, fill=BLUE + (250,))
        d.text((W / 2, 1602), cta, font=fc, fill="white", anchor="mm")
    al = txt.split()[3].filter(ImageFilter.GaussianBlur(14)).point(lambda v: min(255, int(v * 1.6)))
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 255)); shadow.putalpha(al.point(lambda v: int(v * 0.75)))
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); im.alpha_composite(shadow); im.alpha_composite(txt)
    im.alpha_composite(logo_chip(54), (60, 150))
    a = np.array(im)
    return a[:, :, :3][:, :, ::-1].astype(np.float32), a[:, :, 3:4].astype(np.float32) / 255

def prep_parallax(path, PH=H, m=1.14):
    name = os.path.basename(path).rsplit(".", 1)[0]
    dpath = f"{D}/depth/{name}.png"
    if not os.path.exists(dpath): subprocess.run(["python3", f"{D}/depth.py", path], check=True)
    im = Image.open(path).convert("RGB"); dp = Image.open(dpath).convert("L").resize(im.size)
    r = max(W * m / im.width, PH * m / im.height)
    sz = (int(im.width * r) + 2, int(im.height * r) + 2)
    big = im.resize(sz, Image.LANCZOS)
    if r > 1.2: big = big.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
    big = ImageEnhance.Color(ImageEnhance.Contrast(big).enhance(1.06)).enhance(1.1)
    dbig = dp.resize(sz, Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
    return np.array(big)[:, :, ::-1].copy(), np.array(dbig).astype(np.float32) / 255

MAX_UP = 1.6   # phong to qua muc nay thi vo net -> tu chuyen sang kieu "khung"

def need_panel(s, size):
    """Anh qua nho de tran man hinh doc -> dat trong khung ngang net, nen mo cung anh."""
    if "panel" in s: return bool(s["panel"])
    return max(W * 1.14 / size[0], H * 1.14 / size[1]) > MAX_UP

def panel_h(s, size):
    """Chieu cao khung: lon nhat co the ma khong phong to qua MAX_UP (toi da 915)."""
    return int(min(915, s.get("panel_h", 915), size[1] * MAX_UP / 1.08))

def slide_frames(s, dur, cta):
    path = s["img"] if s["img"].startswith("/") else f"{D}/{s['img']}"
    size = Image.open(path).size; pan = need_panel(s, size)
    ov, al = overlay(s["big"], s.get("small", ""), s.get("tag", ""), cta)
    PH = panel_h(s, size) if pan else H
    B, Dm = prep_parallax(path, PH, 1.08 if pan else 1.14)
    bh, bw = B.shape[:2]; cy = bh / 2
    m = W / 2 + (30 if pan else 40); cx = min(max(bw * s.get("cx", 0.5), m), bw - m) if bw > 2 * m else bw / 2
    if pan:
        im = Image.open(path).convert("RGB"); r = max(W / size[0], H / size[1]) * 1.05
        g = im.resize((int(size[0] * r) + 1, int(size[1] * r) + 1)); x0 = (g.width - W) // 2; y0 = (g.height - H) // 2
        g = g.crop((x0, y0, x0 + W, y0 + H)).filter(ImageFilter.GaussianBlur(45))
        bg = np.array(g)[:, :, ::-1].astype(np.float32) * 0.42 + np.array([70, 38, 12], np.float32) * 0.35
        top = 610 + (915 - PH) // 2
    u, v = np.meshgrid(np.arange(W, dtype=np.float32) - W / 2, np.arange(PH, dtype=np.float32) - PH / 2)
    Dg = cv2.remap(Dm, cx + u, cy + v, cv2.INTER_LINEAR)
    nf = int(dur * FPS); dirn = s.get("dir", 1)
    for f in range(nf):
        t = f / max(1, nf - 1); e = t * t * (3 - 2 * t)
        zoom = 1 + (0.035 + 0.075 * Dg) * e
        shift = dirn * (e - 0.5) * (18 + 46 * Dg)
        mx = cx + u / zoom - shift; my = cy + v / zoom - (e - 0.5) * 10 * Dg
        fr = cv2.remap(B, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        if pan:
            full = bg.copy(); full[top - 6:top] = 255; full[top + PH:top + PH + 6] = 255; full[top:top + PH] = fr; fr = full
        k = min(1, (f + 1) / 10)
        yield fr * (1 - al * k) + ov * al * k

def align(wav, lines):
    """Tra ve thoi diem bat dau cau 2..8 (giay) bang whisper word timestamps."""
    raw = wav + ".16k.raw"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ar", "16000", "-ac", "1", "-f", "f32le", raw], check=True)
    from faster_whisper import WhisperModel
    a = np.fromfile(raw, dtype=np.float32)
    ws = [w for s in WhisperModel("small", device="cpu", compute_type="int8").transcribe(a, language="vi", word_timestamps=True)[0] for w in s.words]
    import re, unicodedata
    def L(t):  # do dai "am" xap xi: chu cai, moi chu so ~4 ky tu
        t = unicodedata.normalize("NFC", t.lower())
        return len(re.sub(r"[^\w]", "", re.sub(r"\d", "", t))) + 4 * len(re.findall(r"\d", t))
    wl = [max(1, L(w.word)) for w in ws]; cw = np.cumsum(wl)
    cl = np.cumsum([L(l) for l in lines]); scale = cw[-1] / cl[-1]
    bounds = []
    for k in range(len(lines) - 1):
        idx = int(np.searchsorted(cw, cl[k] * scale)) + 1
        best, bg = idx, -1
        for j in range(max(1, idx - 6), min(len(ws) - 1, idx + 6) + 1):
            g = ws[j].start - ws[j - 1].end - 0.03 * abs(j - idx)
            if ws[j - 1].word.strip()[-1:] in ".?!": g += 0.6   # uu tien diem ket cau
            if g > bg: bg, best = g, j
        bounds.append((ws[best - 1].end + ws[best].start) / 2)
    # chinh lai theo khoang lang thuc te (silencedetect) trong pham vi 0.6 s
    import re as _re
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "silencedetect=noise=-40dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
    ss = [float(x) for x in _re.findall(r"silence_start: ([\d.]+)", log)]; se = [float(x) for x in _re.findall(r"silence_end: ([\d.]+)", log)]
    mids = [(a + b) / 2 for a, b in zip(ss, se)]
    out = []
    for x in bounds:
        near = [m for m in mids if abs(m - x) < 0.6]
        out.append(float(min(near, key=lambda m: abs(m - x))) if near else float(x))
    return out

def render(spec, wav, out, cta, endcard):
    lines, slides = spec["lines"], spec["slides"]
    vdur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    b = spec.get("_bounds") or align(wav, lines); spec["_bounds"] = b
    lead = 0.2
    starts = [0.0] + [x + lead for x in b]               # 8 moc: 7 slide + endcard
    segs = [max(2.6, starts[i + 1] - starts[i]) for i in range(7)]
    st = list(np.cumsum([0] + segs))
    end = (vdur + lead - starts[7]) + 1.2
    total = st[7] + end
    shift = st[7] - starts[7]                            # neu slide bi keo dai toi thieu, day giong cau 8
    mus = out + ".music.wav"; aud = out + ".audio.wav"
    subprocess.run(["python3", f"{D}/../music.py", mus, str(total + 0.3)], check=True)
    # giong: cat theo cau, dat dung moc cua slide
    fc = ["[0:a]volume=0.20[m]"]; lab = ["[m]"]
    cuts = [0.0] + b + [vdur]
    for i in range(8):
        ms = int((st[i] + lead) * 1000)
        fc.append(f"[1:a]atrim={cuts[i]}:{cuts[i+1]},asetpts=PTS-STARTPTS,aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[a{i}]")
        lab.append(f"[a{i}]")
    fc.append("".join(lab) + f"amix=inputs=9:normalize=0:duration=first,afade=t=out:st={total-1.2}:d=1.2,alimiter=limit=0.95[o]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mus, "-i", wav, "-filter_complex", ";".join(fc), "-map", "[o]", aud], check=True)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", aud, "-map", "0:v", "-map", "1:a", "-shortest", "-c:v", "libx264", "-preset", "veryfast",
                           "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    prev = None; n = 0
    for i, s in enumerate(slides):
        target = int(round(st[i + 1] * FPS))
        for k, fr in enumerate(slide_frames(s, segs[i] + 0.4, cta)):
            if n >= target: break
            if prev is not None and k < XF:
                a = (k + 1) / (XF + 1); fr = fr * a + prev * (1 - a)
            prev = fr; ff.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes()); n += 1
        while n < target: ff.stdin.write(np.clip(prev, 0, 255).astype(np.uint8).tobytes()); n += 1
    ec = cv2.imread(endcard).astype(np.float32)
    for f in range(int(end * FPS)):
        a = min(1, (f + 1) / XF); ff.stdin.write(np.clip(ec * a + prev * (1 - a), 0, 255).astype(np.uint8).tobytes())
    ff.stdin.close(); ff.wait()
    for p in (mus, aud): os.remove(p)
    print("ok", out, round(total, 1), "s; segs", [round(x, 1) for x in segs])

if __name__ == "__main__":
    spec = json.load(open(sys.argv[1])); wav = sys.argv[2]
    assert len(spec["lines"]) == 8 and len(spec["slides"]) == 7, "can 8 cau va 7 slide"
    render(spec, wav, sys.argv[3], "Zalo 0399 926 695  ·  airpipevn.com", f"{D}/endcard.png")
    if len(sys.argv) > 4:
        render(spec, wav, sys.argv[4], "", f"{D}/endcard_tiktok.png")
