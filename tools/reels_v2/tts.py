import asyncio,json,certifi,sys
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import ssl,edge_tts
from edge_tts import communicate as c
async def main():
    for i,l in enumerate(json.load(open('lines.json'))):
        t=edge_tts.Communicate(l,'vi-VN-NamMinhNeural',rate='+4%',pitch='-2Hz',boundary='WordBoundary');w=[]
        with open(f'v{i}.mp3','wb') as f:
            async for ch in t.stream():
                if ch['type']=='audio':f.write(ch['data'])
                elif ch['type']=='WordBoundary':w.append((round(ch['offset']/1e7,2),ch['text']))
        json.dump(w,open(f'w{i}.json','w'),ensure_ascii=False);print(i,w)
asyncio.run(main())
