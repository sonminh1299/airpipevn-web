import json,subprocess,numpy as np,wave,sys;sys.path.insert(0,'/home/claude/vq/tools/anh_that/thang1')
from noidung import R
k=sys.argv[1];bpm,tp,po=R[k]['bpm']
tl=json.load(open(f'{k}/tl.json'));sr=44100;N=int(sr*tl['total'])
load=lambda f:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac','1','-f','f32le','-']),np.float32)
vo=np.zeros(N,np.float32)
for i,s0 in enumerate(tl['st']):
    v=load(f'{k}/v{i}.mp3');s=int((s0+tl['lead'])*sr);v=v[:N-s];vo[s:s+len(v)]+=v
subprocess.run(['python3','music.py',f'{k}/m.wav',str(tl['total']+.2),str(bpm),str(tp),str(po)],check=True);m=load(f'{k}/m.wav')[:N]
box=lambda x,n:(lambda c:(c[n:]-c[:-n])/n)(np.cumsum(np.pad(x,(n//2+1,n-n//2-1+0)).astype(np.float64)))[:N]
d=np.clip(box(np.abs(vo),int(.12*sr))/.03,0,1);d=box(d,int(.25*sr));d=np.resize(d,N)
fx=np.zeros(N,np.float32);rng=np.random.default_rng(3)
def add(x,t):
    s=max(0,int(t*sr));x=x[:max(0,N-s)];fx[s:s+len(x)]+=x
def wh():
    n=int(.55*sr);X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/sr);x=np.fft.irfft(X*np.exp(-((np.log(f+1)-np.log(1000))**2)/.7),n);x/=abs(x).max();return x*np.sin(np.pi*np.linspace(0,1,n))**2*.13
t=np.arange(int(.09*sr))/sr;pp=np.sin(2*np.pi*(420+4500*t)*t)*np.exp(-t*45)*.11
ev=json.load(open(f'{k}/ev.json'))
for s in ev['cuts']:add(wh(),s-.27)
for p in ev['pops']:add(pp,p)
if k=='ppr':
    ex=json.load(open('ppr/tl.json'));w=ex['w'][2];ti=[a for a,b in w if b.lower().startswith('ống')][1]
    n=int(.9*sr);x=np.convolve(rng.standard_normal(n),np.ones(12)/12,'same')*np.exp(-np.arange(n)/sr*6);bo=[a for j,(a,b) in enumerate(w[:-1]) if b.lower()=='ống' and w[j+1][1].lower()=='vỡ'][0];add(x/abs(x).max()*.4,ex['st'][2]+.35+bo+.13)
x=vo+m*(.22-.12*d)+fx;f=int(1.2*sr);x[-f:]*=np.linspace(1,0,f)
w=wave.open(f'{k}/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes());w.close()
subprocess.run(f'ffmpeg -y -v error -i {k}/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 44100 -ac 2 -c:a aac -b:a 192k {k}/mix.m4a',shell=True,check=True)
subprocess.run(f'ffmpeg -y -v error -i {k}/pic.mp4 -i {k}/mix.m4a -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 12M -c:a copy -shortest -movflags +faststart {k}/final2.mp4',shell=True,check=True);print('ok',k)
