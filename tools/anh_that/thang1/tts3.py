import asyncio,json,certifi,os,subprocess
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts
import sys;sys.path.insert(0,'/home/claude/vq/tools/anh_that/thang1')
from noidung import L
async def one(k,i,l):
    os.makedirs(k,exist_ok=True);w=[]
    t=edge_tts.Communicate(l,'vi-VN-NamMinhNeural',rate='+3%' if k in('ppr','kaeser','chondn') else '+6%',pitch='-2Hz',boundary='WordBoundary')
    with open(f'{k}/v{i}.mp3','wb') as f:
        async for c in t.stream():
            if c['type']=='audio':f.write(c['data'])
            elif c['type']=='WordBoundary':w.append((round(c['offset']/1e7,2),c['text']))
    json.dump(w,open(f'{k}/w{i}.json','w'),ensure_ascii=False)
async def main():
    for k,ls in L.items():
        for i,l in enumerate(ls):
            for _ in range(40):
                try:
                    if os.path.exists(f'{k}/w{i}.json') and len(json.load(open(f'{k}/w{i}.json')))>8: break
                    await asyncio.wait_for(one(k,i,l),75);await asyncio.sleep(4);break
                except Exception as e: print(k,i,type(e).__name__,flush=True);await asyncio.sleep(12)
asyncio.run(main())
for k,ls in L.items():
    st=[];t=0;W=[]
    for i in range(len(ls)):
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{k}/v{i}.mp3']))
        st.append(round(t,2));W.append(json.load(open(f'{k}/w{i}.json')));t+=.35+d+(.25 if i<len(ls)-1 else 1.6)
    json.dump(dict(st=st,total=round(t,2),lead=.35,w=W),open(f'{k}/tl.json','w'),ensure_ascii=False);print(k,round(t,1),st)
