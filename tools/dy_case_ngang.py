"""Case may nen khi (Douyin doc, canh quay ngang o giua): cat canh quay, dung khung ngang 1920x1080 tieng Viet, giu nhac goc.
python3 dy_case_ngang.py <workdir> <out.mp4> <ten hang may> <giay bat dau logo cuoi> [crop=720:404:0:423]"""
import sys, json, subprocess, os
from PIL import Image, ImageDraw, ImageFont
T = os.path.dirname(os.path.abspath(__file__))
wd, out, brand, tend = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
crop = sys.argv[5] if len(sys.argv) > 5 else "720:404:0:423"
dur = json.load(open(f"{wd}/info.json"))["dur"]
F = lambda n, s: ImageFont.truetype(f"{T}/reels/fonts/Inter-{n}.otf", s)
NAVY, YEL, WH, LB = (15,42,68), (255,214,10), (255,255,255), (150,205,245)
logo = Image.open(f"{T}/logo-chip.png").convert("RGBA"); bar = Image.open(f"{T}/contact-bar.png").convert("RGBA")
im = Image.new("RGB", (1920,1080), NAVY); d = ImageDraw.Draw(im)
d.text((60,44), "CASE THỰC TẾ · ỐNG NHÔM KHÍ NÉN AIRpipe", font=F("Bold",38), fill=YEL)
d.text((60,94), f"Kết nối máy nén khí {brand}", font=F("ExtraBold",62), fill=WH)
im.paste(logo, (1710,36), logo); im.paste(bar, (60,985), bar)
x, y = 1465, 215
for a, b in [("Không hàn, không ren","Khớp nối nhanh, không keo"),("Cỡ DN20 – DN200","Đủ tê, cút, van, mặt bích"),("Tới 16 bar *","Áp suất làm việc"),("Khí nén, khí trơ","Phòng máy và nhà xưởng")]:
    d.rectangle((x,y,x+8,y+120), fill=(35,140,220))
    d.text((x+28,y+14), a, font=F("Bold",36), fill=WH); d.text((x+28,y+68), b, font=F("SemiBold",27), fill=LB); y += 185
d.text((905,1003), "* Theo catalogue, ở −20 đến 45 °C; DN200: 13 bar", font=F("SemiBold",26), fill=LB)
im.save(f"{wd}/bg.png")
e = Image.new("RGB", (1920,1080), WH); d = ImageDraw.Draw(e); L = logo.crop((12,12,138,118)).resize((504,424), Image.LANCZOS); e.paste(L, (708,110), L)
c = lambda y,t,f,col: d.text((960,y), t, font=f, fill=col, anchor="mm")
c(610, "Tư vấn & báo giá ống nhôm khí nén", F("ExtraBold",64), NAVY)
c(705, "Gửi bản vẽ hoặc BOQ để được bóc tách vật tư", F("SemiBold",38), (70,90,110))
d.rounded_rectangle((460,790,1460,910), 60, fill=(35,140,220)); c(850, "Zalo/Hotline 0399 926 695", F("Bold",58), WH); c(970, "airpipevn.com", F("Bold",46), (35,110,190))
e.save(f"{wd}/end.png")
fc = (f"[1:v]crop={crop},scale=1360:764:flags=lanczos,unsharp=5:5:0.5,fps=30[f];[0:v][f]overlay=60:195:eof_action=repeat[a];"
      f"[2:v]format=rgba,fade=in:st={tend-.35}:d=0.35:alpha=1[e];[a][e]overlay=0:0:enable='gte(t,{tend-.35})'[v]")
subprocess.run(["ffmpeg","-v","error","-y","-loop","1","-framerate","30","-i",f"{wd}/bg.png","-i",f"{wd}/src.mp4","-loop","1","-framerate","30","-i",f"{wd}/end.png",
  "-filter_complex",fc,"-map","[v]","-map","1:a?","-c:a","aac","-b:a","192k","-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-t",str(dur),"-movflags","+faststart",out], check=True)
print("ok", out)
