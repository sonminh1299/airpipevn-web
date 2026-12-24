import sys,json,subprocess
sys.path.insert(0,'/home/claude/vq/tools/anh_that/thang1')
from noidung import L
for k in sys.argv[1:]:
    st=[];t=0;W=[];n=len(L[k])
    for i in range(n):
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{k}/v{i}.mp3']));st.append(round(t,2));W.append(json.load(open(f'{k}/w{i}.json')));t+=.35+d+(.25 if i<n-1 else 1.6)
    json.dump(dict(st=st,total=round(t,2),lead=.35,w=W),open(f'{k}/tl.json','w'),ensure_ascii=False);print(k,round(t,1))
