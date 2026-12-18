"""Gan logo + Zalo/web, thay tieng Trung bang giong Viet.
python3 dy_render.py <workdir> <out.mp4> [vo.wav|vo.mp3]
Neu co vo: tat tieng goc, dung nhac tu tao (music.py) + giong doc. Neu khong: giu tieng goc."""
import sys, json, subprocess, os
T = os.path.dirname(os.path.abspath(__file__))
wd, out = sys.argv[1], sys.argv[2]; vo = sys.argv[3] if len(sys.argv) > 3 else None
info = json.load(open(f"{wd}/info.json")); W,H,dur = info["w"],info["h"],info["dur"]
vert = H > W
if vert: tw,th = 1080,1920
else: tw,th = 1920,1080
s = tw/1080 if vert else 1.0
chip_h = 150 if not vert else 130
vf = (f"[0:v]scale={tw}:{th}:force_original_aspect_ratio=decrease:flags=lanczos,pad={tw}:{th}:(ow-iw)/2:(oh-ih)/2,setsar=1[v];"
      f"[1]format=rgba,colorchannelmixer=aa=0.92[l];[v][l]overlay=W-w-40:{36 if not vert else 200}[a];")
bar_scale = "" if not vert else ",scale=iw*0.95:-1"
vf += f"[2]format=rgba{bar_scale}[b];[a][b]overlay={'W-w-40' if not vert else '(W-w)/2'}:{'H-h-40' if not vert else 'H-h-260'}[vo]"
cmd = ["ffmpeg","-v","error","-y","-i",f"{wd}/src.mp4","-i",f"{T}/logo-chip.png","-i",f"{T}/contact-bar.png"]
if vo:
    subprocess.run(["python3",f"{T}/music.py",f"{wd}/music.wav",str(dur+1)], check=True)
    cmd += ["-i",f"{wd}/music.wav","-i",vo]
    vd = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",vo]))
    tempo = min(1.15, max(1.0, vd/(dur-1.0)))
    af = (f";[3:a]volume=0.20,atrim=0:{dur},afade=t=out:st={dur-1.5}:d=1.5[m];"
          f"[4:a]aresample=44100,atempo={tempo:.3f},volume=1.0,adelay=500|500,apad[v2];"
          f"[m][v2]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[ao]")
    cmd += ["-filter_complex", vf+af, "-map","[vo]","-map","[ao]","-c:a","aac","-b:a","192k"]
else:
    cmd += ["-filter_complex", vf, "-map","[vo]","-map","0:a?","-c:a","aac","-b:a","192k"]
cmd += ["-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-t",str(dur),"-movflags","+faststart",out]
subprocess.run(cmd, check=True); print("ok", out, "vertical" if vert else "horizontal")
