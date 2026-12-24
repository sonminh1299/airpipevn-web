"""Viet hoa video Douyin khong co giong noi: dai chu Viet che chu Trung, logo AIRpipe, the ket lien he, giu nhac goc.
python3 build.py <ma> [still]   -> /home/claude/m1/<ma>.mp4 + .srt   (bang noi dung: specs.py)"""
import sys,subprocess,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from specs import V
k=sys.argv[1];s=V[k];still=len(sys.argv)>2
HERE=os.path.dirname(os.path.abspath(__file__));F=HERE+'/../reels/fonts/';O=f'/home/claude/m1/{k}_w';os.makedirs(O,exist_ok=True)
src=f"/home/claude/d2/{s['id']}/src.mp4";W,H=1920,1080;T=int(H*s['band']);a,b=s['cut'];END=4.5;sk=s.get('skip');U=lambda t:t-a-(sk[1]-sk[0] if sk and t>=sk[1] else 0);D=U(b)
AC=s.get('ac',(69,200,255));BG=(7,22,40)
ft=lambda n,z:ImageFont.truetype(F+f'Inter-{n}.otf',z)
def fit(d,t,n,z,w):
    while d.textlength(t,font=ft(n,z))>w:z-=2
    return ft(n,z)
logo=Image.open(HERE+'/../reels/logo.png').convert('RGB')
def chip(h):
    l=logo.resize((int(logo.width*h/logo.height),h),Image.LANCZOS);p=14;m=Image.new('RGBA',(l.width+2*p,h+2*p),(0,0,0,0))
    ImageDraw.Draw(m).rounded_rectangle([0,0,m.width-1,m.height-1],16,fill=(255,255,255,255));m.paste(l,(p,p));return m
# nen dai chu
base=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(base);d.rectangle([0,T,W,H],fill=BG+(255,));d.rectangle([0,T,W,T+7],fill=AC+(255,))
d.text((W-70,H-32),'Zalo 0399 926 695  ·  airpipevn.com',font=ft('SemiBold',34),fill=(196,214,232),anchor='rm')
if s.get('logo')=='r':
    c=Image.new('RGBA',(430,130),(0,0,0,0));ImageDraw.Draw(c).rounded_rectangle([0,0,429,129],18,fill=(255,255,255,255));l=chip(92);c.alpha_composite(l,(4,5));ImageDraw.Draw(c).text((l.width+8,65),'Airpipe Việt Nam',font=ft('ExtraBold',32),fill=(12,42,92),anchor='lm');base.alpha_composite(c,(1440,52))
elif s.get('logo')=='l':
    c=Image.new('RGBA',(470,130),(0,0,0,0));ImageDraw.Draw(c).rounded_rectangle([0,0,469,129],18,fill=(255,255,255,255));l=chip(92);c.alpha_composite(l,(10,5));ImageDraw.Draw(c).text((l.width+16,65),'Airpipe Việt Nam',font=ft('ExtraBold',35),fill=(12,42,92),anchor='lm');base.alpha_composite(c,(48,52))
else: l=chip(96);base.alpha_composite(l,(W-l.width-60,52)) if s.get('logo')!='no' else None
base.save(f'{O}/base.png')
P=[]
n=len(s['cap'])
for i,(t,x,y) in enumerate(s['cap']):
    e=s['cap'][i+1][0] if i+1<n else b
    m=Image.new('RGBA',(W,H-T),(0,0,0,0));q=ImageDraw.Draw(m);h=H-T
    q.text((70,h*.27),x,font=fit(q,x,'ExtraBold',76,W-140),fill=(255,255,255),anchor='lm')
    q.text((70,h*.27+78),y,font=fit(q,y,'SemiBold',44,W-140),fill=AC,anchor='lm')
    q.rounded_rectangle([70,h-34,70+110*n//n*6,h-26],4,fill=(38,62,88));q.rounded_rectangle([70,h-34,70+660*(i+1)//n,h-26],4,fill=AC)
    m.save(f'{O}/c{i}.png');P.append((U(t),U(e),x,y))
# the ket
g=f'{O}/last.png';subprocess.run(['ffmpeg','-v','error','-y','-ss',str(b-.6),'-i',src,'-frames:v','1','-vf',(s.get('crop','')+f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}'),g],check=True)
e=Image.open(g).convert('RGB').filter(ImageFilter.GaussianBlur(26));e=Image.blend(e,Image.new('RGB',(W,H),BG),.74).convert('RGBA');q=ImageDraw.Draw(e);l=chip(150);e.alpha_composite(l,(W//2-l.width//2,110))
q.text((W/2,400),s['end'][0],font=fit(q,s['end'][0],'ExtraBold',84,W-200),fill='white',anchor='mm');q.text((W/2,500),s['end'][1],font=fit(q,s['end'][1],'SemiBold',46,W-260),fill=AC,anchor='mm')
q.rounded_rectangle([W/2-520,585,W/2+520,765],26,fill=AC+(255,));q.text((W/2,675),'0399 926 695',font=ft('ExtraBold',132),fill=BG,anchor='mm')
q.text((W/2,835),'Zalo, gọi: Mr. Minh Sơn',font=ft('SemiBold',48),fill='white',anchor='mm');q.text((W/2,920),'airpipevn.com',font=ft('ExtraBold',62),fill=AC,anchor='mm');e.convert('RGB').save(f'{O}/end.png')
if 'box' in s: # che dong chu Trung giua hinh
    x,y,w,h,t0,t1,tx=s['box'];m=Image.new('RGBA',(w,h),BG+(255,));q=ImageDraw.Draw(m);q.text((w/2,h/2),tx,font=fit(q,tx,'Bold',46,w-40),fill='white',anchor='mm');m.save(f'{O}/box.png')
fps=30;Z=s.get('panel')
v=(f"[0:v]split[y1][y2];[y1]trim={a}:{sk[0]},setpts=PTS-STARTPTS[z1];[y2]trim={sk[1]}:{b},setpts=PTS-STARTPTS[z2];[z1][z2]concat=n=2:v=1:a=0,fps={fps}," if sk else f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps={fps},")
if Z: fc=v+f"{s['crop']}split[p][q];[q]scale=480:270,gblur=12,scale={W}:{H},eq=brightness=-0.18[bg];[p]scale={Z}:-2:flags=lanczos,unsharp=5:5:0.6[pp];[bg][pp]overlay=(W-w)/2:{s['py']}[v0]"
else: fc=v+f"scale={W}:{H}:flags=lanczos,unsharp=5:5:0.5,setsar=1[v0]"
inp=['-i',src,'-i',f'{O}/base.png'];cur='v1';fc+=';[v0][1:v]overlay[v1]';ix=2
if 'box' in s: inp+=['-i',f'{O}/box.png'];fc+=f";[{cur}][{ix}:v]overlay={x}:{y}:enable='between(t,{t0-a},{t1-a})'[vb]";cur='vb';ix+=1
for i,(p,q_,_,_) in enumerate(P):
    inp+=['-loop','1','-t',str(q_-p),'-r',str(fps),'-i',f'{O}/c{i}.png']
    fc+=f";[{ix}:v]format=rgba,fade=in:st=0:d=0.3:alpha=1,fade=out:st={q_-p-.2}:d=0.2:alpha=1,setpts=PTS+{p}/TB[k{i}];[{cur}][k{i}]overlay=x='-60*pow(max(0,1-(t-{p})/0.35),3)':y={T}:eof_action=pass[m{i}]";cur=f'm{i}';ix+=1
inp+=['-loop','1','-t',str(END),'-r',str(fps),'-i',f'{O}/end.png']
fc+=f";[{cur}]format=yuv420p,settb=1/{fps}[x0];[{ix}:v]format=yuv420p,setsar=1,settb=1/{fps}[x1];[x0]setsar=1[x2];[x2][x1]xfade=fade:duration=0.5:offset={D-.5}[vo]"
tot=D+END-.5
fc+=f";[0:a]atrim={a}:{min(b+END,s.get('dur',b))},asetpts=PTS-STARTPTS,apad,atrim=0:{tot},afade=in:d=0.4,afade=out:st={tot-2}:d=2,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100[ao]"
out=f'/home/claude/m1/{k}.mp4'
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',fc,'-map','[vo]','-map','[ao]','-r',str(fps),'-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','8M','-bufsize','16M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(tot),'-movflags','+faststart',out],check=True)
f=lambda t:f'{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(t%1*1000):03d}'
open(out[:-4]+'.srt','w').write('\n'.join(f'{i+1}\n{f(p)} --> {f(q-.05)}\n{x}\n{y}\n' for i,(p,q,x,y) in enumerate(P)))
print(k,round(tot,1),os.path.getsize(out)>>20,'MB')
