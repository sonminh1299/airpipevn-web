import json,subprocess
D=[float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'v{i}.mp3'])) for i in range(8)]
gap=[.05,.1,.1,.1,.15,.1,.1,1.6]; lead=.25; st=[];t=0
for i in range(8): st.append(round(t,3)); t+=lead+D[i]+gap[i]
W=[json.load(open(f'w{i}.json')) for i in range(8)]
json.dump(dict(st=st,total=round(t,3),lead=lead,D=D),open('tl.json','w'))
def at(i,k): return round(lead+W[i][k][0],2)
cue=dict(s2=[at(1,9),at(1,12)],s3=[at(2,4),at(2,5),at(2,7),at(2,12)],s4=at(3,3),s4b=at(3,5),s4c=at(3,10),s5=[at(4,6),at(4,9)],s6=[at(5,6),at(5,9),at(5,12)],s7=[at(6,2),at(6,7),at(6,13)],s8=[at(7,3),at(7,12)])
h=open('tpl.html').read().replace('/*TL*/','const ST=%s,TOTAL=%s,CUE=%s;'%(json.dumps(st),round(t,3),json.dumps(cue)))
open('index.html','w').write(h); print(st,t,cue)
