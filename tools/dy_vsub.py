import subprocess, sys, json
wd = sys.argv[1]
F = "/home/claude/vq/tools/reels/fonts/Inter-Bold.otf"
# (start, end, blur region x,y,w,h, text lines, text y-center, size)
S = [
 (1.0, 4.05, (170,170,990,400), ["QUY TRÌNH SẢN XUẤT ỐNG INOX", "Dây chuyền tự động hóa"], 360, 46),
 (4.0, 9.6, (540,575,740,125), ["AIRpipe – dây chuyền sản xuất ống inox tự động"], 610, 32),
 (10.0,13.1,(640,515,640,95), ["Cán định hình ống hoàn toàn tự động"], 562, 34),
 (14.0,17.1,(640,515,640,95), ["Điều khiển số hóa toàn tuyến"], 562, 34),
 (18.2,22.8,(640,515,640,95), ["Hàn laser độ chính xác cao"], 562, 34),
 (23.5,27.6,(640,515,640,95), ["Làm phẳng mối hàn bên trong ngay trên dây chuyền"], 562, 34),
 (28.5,31.8,(640,515,640,95), ["Ủ sáng (xử lý nhiệt) theo tiêu chuẩn GB"], 562, 34),
 (33.0,36.9,(640,515,640,95), ["Nắn chỉnh định hướng linh hoạt"], 562, 34),
 (38.0,41.6,(640,515,640,95), ["Cắt ống CNC độ chính xác cao"], 562, 34),
 (41.8,48.4,(540,575,740,125), ["AIRpipe – bảo vệ nguồn nước sạch cho bạn"], 610, 32),
]
fc = "[0:v]null[v0]"; cur = "v0"; srt = []
def esc(s): return s.replace("\\","\\\\").replace(":","\\:").replace("'","\u2019").replace(",","\\,").replace("%","\\%")
def ts(t): h=int(t//3600); m=int(t%3600//60); s=t%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}"
for i,(a,b,(x,y,w,h),lines,yc,fs) in enumerate(S):
    en = f"between(t\\,{a}\\,{b})"
    fc += f";[{cur}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},boxblur=18:3[b{i}];[m{i}][b{i}]overlay={x}:{y}:enable='{en}'[o{i}]"
    al = f"if(lt(t\\,{a}+0.3)\\,(t-{a})/0.3\\,if(gt(t\\,{b}-0.3)\\,({b}-t)/0.3\\,1))"
    dt = []
    n = len(lines); lh = fs*1.9
    for k,L in enumerate(lines):
        sz = fs if k==0 else int(fs*0.72)
        ty = yc - (n*lh)/2 + k*lh
        xx = "(w-text_w)/2" if n>1 else "min(1225-text_w\\,(w-text_w)/2+300)"
        dt.append(f"drawtext=fontfile={F}:text='{esc(L)}':fontsize={sz}:fontcolor=white:x={xx}:y={ty:.0f}:box=1:boxcolor=0x0b2a4a@0.72:boxborderw=14:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='{al}':enable='{en}'")
    fc += f";[o{i}]" + ",".join(dt) + f"[t{i}]"; cur = f"t{i}"
    srt.append(f"{i+1}\n{ts(a)} --> {ts(b)}\n" + "\n".join(lines) + "\n")
open(f"{wd}/vi.srt","w").write("\n".join(srt))
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{wd}/src.mp4","-filter_complex",fc,"-map",f"[{cur}]","-map","0:a","-c:v","libx264","-preset","veryfast","-crf","15","-c:a","copy",f"{wd}/src_vi.mp4"],check=True)
print("ok")
