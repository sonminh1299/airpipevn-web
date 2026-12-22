import sys,json,base64,subprocess
from playwright.sync_api import sync_playwright
# film.py <key> still t1,t2..   |  film.py <key> v a b out
k,mode=sys.argv[1:3]
W,H=(1080,1920) if k in('boctach','rori') else (1920,1080)
eng=open('engine.js').read();tl=open(f'{k}/tl.json').read()
sc=open(f'{k}.html').read()
html=open('base.css').read().join(['<!doctype html><meta charset=utf-8><style>','</style>'])+f'<style>html,body{{width:{W}px;height:{H}px}}</style><body><div id=root></div>'+sc.replace('/*ENGINE*/',eng).replace('/*TL*/','const TL='+tl+';')
open(f'{k}.out.html','w').write(html)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=br.new_page(viewport=dict(width=W,height=H));pg.on('pageerror',lambda e:print('ERR',e));pg.on('requestfailed',lambda r:print('MISS',r.url))
    pg.goto(f'file:///home/claude/b5/{k}.out.html');pg.evaluate("document.fonts.ready");pg.wait_for_timeout(700)
    if mode=='still':
        json.dump(pg.evaluate('POPS'),open(f'{k}/pops.json','w'))
        ts=sys.argv[3]
        ts=[float(x) for x in ts.split(',')] if ts!='ends' else [ (tl_['st']+[tl_['total']])[i+1]-.25 for tl_ in [json.loads(tl)] for i in range(len(tl_['st']))]
        fs=[]
        for t in ts: pg.evaluate(f'seek({t})');f=f'{k}/s{t:.2f}.jpg';pg.screenshot(path=f,type='jpeg',quality=85);fs.append(f)
        n=2 if W>H else 4
        import cv2,numpy as np
        im=[cv2.resize(cv2.imread(f),(960,540) if W>H else (486,864),interpolation=cv2.INTER_AREA) for f in fs]
        while len(im)%n: im.append(im[0]*0)
        cv2.imwrite(f'{k}/sheet.jpg',np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
    else:
        a,b,out=int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
        c=pg.context.new_cdp_session(pg)
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        for f in range(a,b):
            pg.evaluate(f'seek({f/30})');ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',dict(format='jpeg',quality=93))['data']))
        ff.stdin.close();ff.wait()
