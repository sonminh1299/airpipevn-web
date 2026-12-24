"""Sinh v2/<ma>.html tu noidung.py (reels doc, anh that tren, chu duoi). Chay trong /home/claude/b5"""
import sys,json;sys.path.insert(0,'/home/claude/vq/tools/anh_that/thang1')
from noidung import R
from PIL import ImageFont
fz=lambda t,mx,w=952:next(z for z in range(mx,40,-2) if ImageFont.truetype('Inter-ExtraBold.otf',z).getlength(t)*.975<=w)
for n,(k,s) in enumerate(R.items()):
    ac=s['ac'];SH=[];SC=[];N=len(s['L'])
    for i,(t,im,hd) in enumerate(s['L']):
        for c,a,x,y,z in im:
            e=dict(s=i,i='m1'+a,f=[x,y],z=[z,round(z*1.1,2)],d=[1 if (i+len(SH))%2 else -1,.25])
            if c:e['c']=c
            if i==N-1:e['dim']=.7
            SH.append(e)
        h='<div class=b></div>'
        if hd is None:
            h+=f'''<h1 data-t=.1 data-fx=wipe style="top:900px;font-size:{fz('Gửi '+s['end'],116)}px">Gửi {s['end']}</h1><h1 data-t=.35 data-fx=wipe class=m style="top:1035px;font-size:104px">qua Zalo</h1><div data-c="Gia lô" data-fx=pop style="left:64px;top:1185px;width:952px;text-align:center;background:{ac}fa;color:#08110f;font-size:138px;font-weight:800;letter-spacing:-.03em;padding:26px 0">0399 926 695</div><div class=t data-c="Gia lô" style="top:1430px">Zalo, gọi: Mr. Minh Sơn</div><div class="t m" data-c="Bên em" style="top:1515px;font-size:76px;font-weight:800">airpipevn.com</div>'''
        else:
            for j,(c,a,b,big) in enumerate(hd):
                out=f' data-out="{hd[j+1][0]}"' if j+1<len(hd) else '';cu=f'data-c="{c}"' if c else 'data-t=.1';cu2=f'data-c="{c}" data-d=.18' if c else 'data-t=.28'
                if big==1:h+=f'<h1 {cu} data-fx=stamp class=m{out} style="top:1080px;font-size:340px">{a}</h1>'
                elif big==2:
                    z1,z2=fz(a,190),fz(b,190);h+=f'<h1 {cu} data-fx=stamp{out} style="top:{1050+(190-z1)//2}px;font-size:{z1}px">{a}</h1><h1 {cu2} data-fx=stamp class=m{out} style="top:{1265+(190-z2)//2}px;font-size:{z2}px">{b}</h1>'
                else:
                    z1,z2=fz(a,136),fz(b,136);y=1130;h+=f'<h1 {cu} data-fx=wipe{out} style="top:{y}px;font-size:{z1}px">{a}</h1><h1 {cu2} data-fx={"wipe" if j%2 else "left"} class=m{out} style="top:{y+int(z1*1.14)}px;font-size:{z2}px">{b}</h1>'
            h+='<div class=pg>'+''.join(f'<i{" class=on" if q<=i else ""}></i>' for q in range(N))+'</div>'
        SC.append(dict(h=h))
    html=f'''<style>
body{{color:#fff;background:#08110f}}#lg{{position:absolute;{"right" if n%2 else "left"}:64px;top:150px;background:#fffffffa;border-radius:20px;padding:12px 18px;z-index:9}}#lg img{{height:66px;display:block}}
#ft{{position:absolute;left:64px;top:1580px;z-index:9;font-size:42px;font-weight:700;text-shadow:0 2px 14px #000e}}
.b{{inset:0;background:linear-gradient(0deg,#08110f 0,#08110f 37%,#08110fcc 44%,#08110f00 62%)}}.m{{color:{ac}}}
h1{{left:62px;white-space:nowrap;text-shadow:0 4px 28px #000b}}.t{{left:66px;font-size:56px;font-weight:700;white-space:nowrap;text-shadow:0 2px 16px #000c}}
.pg{{left:64px;top:1510px;display:flex;gap:10px}}.pg i{{width:64px;height:8px;border-radius:4px;background:#ffffff33}}.pg i.on{{background:{ac}}}
</style><div id=lg><img src=logo.png></div><div id=ft>Zalo 0399 926 695 · airpipevn.com</div>
<script>/*TL*/
const DTR={json.dumps(s['tr']).replace('"',"'")},TROPT={{CrossZoom:{{strength:'0.25'}},WhipPan:{{blur:'0.3'}},LightWipe:{{width:'0.03'}},LensPush:{{strength:'0.4',fringe:'0.3'}}}};
const SHOTS={json.dumps(SH,ensure_ascii=False)};
const TR={{d:.4,f(s,inn,k){{s.style.opacity=inn?cl(k*2-1):cl(1-k*2)}}}};
const SC={json.dumps(SC,ensure_ascii=False)};
window.FRAME=(t,c)=>{{ft.style.opacity=c=={N-1}?0:1}};
/*ENGINE*/</script>'''
    open(f'v2/{k}.html','w').write(html)
print('ok',len(R))
