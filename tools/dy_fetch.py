"""Tai video Douyin khong watermark + phan tich giong noi.
python3 dy_fetch.py <aweme_id> <workdir>
Ra: <workdir>/src.mp4, <workdir>/info.json (desc, size, dur, speech_zh, transcript)"""
import sys, re, json, subprocess, os
import numpy as np
aid, wd = sys.argv[1], sys.argv[2]; os.makedirs(wd, exist_ok=True)
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
p = subprocess.run(["curl","-sS","-L","-A",UA,f"https://www.iesdouyin.com/share/video/{aid}/"],capture_output=True,text=True).stdout
desc = re.search(r'"desc":"([^"]*)"', p).group(1)
uri = re.search(r'play_addr":\{"uri":"([^"]+)"', p).group(1)
src = f"{wd}/src.mp4"
for r in ["1080p","720p"]:
    subprocess.run(["curl","-sS","-L","-A",UA,f"https://aweme.snssdk.com/aweme/v1/play/?video_id={uri}&ratio={r}&line=0","-o",src])
    wh = subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","csv=p=0",src]).decode().strip().split(",")
    w,h = int(wh[0]),int(wh[1])
    if max(w,h) >= 1280: break
dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",src]))
subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-ar","16000","-ac","1","-f","f32le",f"{wd}/a16.raw"])
a = np.fromfile(f"{wd}/a16.raw", dtype=np.float32)
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, inf = m.transcribe(a, vad_filter=True)
segs = [s for s in segs if s.no_speech_prob < 0.6 and len(s.text.strip()) > 1]
speech = sum(s.end - s.start for s in segs)
info = dict(id=aid, desc=desc, w=w, h=h, dur=dur, lang=inf.language, lang_p=round(inf.language_probability,2),
            speech_sec=round(speech,1), speech_zh=(inf.language=="zh" and speech>3),
            transcript=[dict(s=round(s.start,1), e=round(s.end,1), t=s.text.strip()) for s in segs])
json.dump(info, open(f"{wd}/info.json","w"), ensure_ascii=False, indent=1)
print(json.dumps({k:v for k,v in info.items() if k!="transcript"}, ensure_ascii=False)); print("\n".join(f"{x['s']}-{x['e']}: {x['t']}" for x in info["transcript"]))
