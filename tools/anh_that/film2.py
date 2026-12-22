import sys,json,base64,subprocess,re,os
from playwright.sync_api import sync_playwright
k,mode=sys.argv[1:3];P=k in('boctach','rori');W,H=(1080,1920) if P else (1920,1080)
eng=open('engine.js').read();tl=open(f'{k}/tl.json').read();sc=open(f'v2/{k}.html').read()
names=re.search(r'DTR=(\[.*?\])',sc).group(1);trs=set(json.loads(names.replace("'",'"')))|set(re.findall(r"tr:'(\w+)'",sc))
src={t:open(f'gh/gl-transitions/transitions/{t}.glsl').read() for t in trs}
body=sc.replace('/*ENGINE*/',eng+'\nconst TRSRC='+json.dumps(src)+';\n'+open('bg.js').read()).replace('/*TL*/','const TL='+tl+";const IMG=n=>'hd/'+n+'.jpg';")
html='<!doctype html><meta charset=utf-8><style>'+open('base.css').read()+f'html,body{{width:{W}px;height:{H}px}}#gl{{position:absolute;inset:0}}.s{{background:none!important}}</style><body><canvas id=gl width={W} height={1240 if P else H}></canvas><div id=root></div>'+body
open(f'{k}.out.html','w').write(html)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=br.new_page(viewport=dict(width=W,height=H));pg.on('pageerror',lambda e:print('ERR',e));pg.on('requestfailed',lambda r:print('MISS',r.url))
    pg.goto(f'file:///home/claude/b5/{k}.out.html');pg.evaluate("document.fonts.ready");pg.evaluate("BGREADY")
    c=pg.context.new_cdp_session(pg);shot=lambda t:(pg.evaluate(f'void seek({t})'),base64.b64decode(c.send('Page.captureScreenshot',dict(format='jpeg',quality=92))['data']))[1]
    if mode=='still':
        json.dump(dict(pops=pg.evaluate('POPS'),cuts=pg.evaluate('CUTS')),open(f'{k}/ev.json','w'))
        ts=[x-.35 for x in pg.evaluate('CUTS')]+[json.loads(tl)['total']-.3] if sys.argv[3]=='cuts' else [float(x) for x in sys.argv[3].split(',')]
        import cv2,numpy as np,time
        t0=time.time();im=[cv2.resize(cv2.imdecode(np.frombuffer(shot(t),np.uint8),1),(640,360) if not P else (324,576),interpolation=3) for t in ts];print(k,len(ts),'frames',round((time.time()-t0)/len(ts),2),'s/f')
        for i,t in zip(im,ts):cv2.putText(i,f'{t:.1f}',(5,20),0,.6,(0,0,255),2)
        n=3 if not P else 6
        while len(im)%n: im.append(im[0]*0)
        cv2.imwrite(f'{k}/sheet.jpg',np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
    else:
        a,b,out=int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        for f in range(a,b): ff.stdin.write(shot(f/30))
        ff.stdin.close();ff.wait()
