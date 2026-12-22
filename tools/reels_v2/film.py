import sys,json
from playwright.sync_api import sync_playwright
import subprocess
mode,a,b,out,q=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],sys.argv[5] if len(sys.argv)>5 else ''
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=br.new_page(viewport=dict(width=1080,height=1920));errs=[];pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('file:///home/claude/r04/index.html'+q);pg.evaluate("document.fonts.ready");pg.wait_for_timeout(600)
    if mode=='still':
        for t in sys.argv[6].split(','): pg.evaluate(f'seek({t})');pg.screenshot(path=f'{out}{t}.jpg',type='jpeg',quality=80)
    else:
        c=pg.context.new_cdp_session(pg);import base64
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        for f in range(int(a),int(b)):
            pg.evaluate(f'seek({f/30})');ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',dict(format='jpeg',quality=94))['data']))
        ff.stdin.close();ff.wait()
