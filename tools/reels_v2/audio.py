import json,subprocess,numpy as np,wave
tl=json.load(open('tl.json'));sr=44100;N=int(sr*tl['total'])
def load(f,ac=1): 
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac',str(ac),'-f','f32le','-']),np.float32)
vo=np.zeros(N,np.float32)
for i in range(8):
    v=load(f'v{i}.mp3');s=int((tl['st'][i]+tl['lead'])*sr);v=v[:N-s];vo[s:s+len(v)]+=v
subprocess.run(['python3','/home/claude/vq/tools/music.py','m.wav',str(tl['total']+.2)],check=True)
m=load('m.wav')[:N].copy()
e=np.abs(vo);w=int(.12*sr);e=np.convolve(e,np.ones(w)/w,'same');duck=np.clip(e/.03,0,1);k=int(.25*sr);duck=np.convolve(duck,np.ones(k)/k,'same')
fx=np.zeros(N,np.float32);rng=np.random.default_rng(3)
def add(x,t):
    s=int(t*sr); 
    if s<0: x=x[-s:];s=0
    x=x[:max(0,N-s)];fx[s:s+len(x)]+=x
def whoosh():
    n=int(.6*sr);x=rng.standard_normal(n);X=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/sr);X*=np.exp(-((np.log(f+1)-np.log(1100))**2)/.7);x=np.fft.irfft(X,n);x/=abs(x).max();return x*np.sin(np.pi*np.linspace(0,1,n))**2*.16
def pop():
    t=np.arange(int(.09*sr))/sr;return np.sin(2*np.pi*(420+900*t/.09*.5)*t)*np.exp(-t*45)*.13
for i in range(1,8): add(whoosh(),tl['st'][i]-.15)
idx=open('index.html').read();cue=json.loads(idx.split('CUE=')[1].split(';')[0]);s=tl['st']
for j in range(9): add(pop(),-.75+j*.13)
for c in cue['s2']:add(pop(),s[1]+c-.12)
for c in cue['s3']:add(pop(),s[2]+c-.1)
add(pop(),s[3]+1.6);add(pop(),s[3]+cue['s4c']-.33)
for c in cue['s5']:add(pop(),s[4]+c-.12)
for c in cue['s6']:add(pop(),s[5]+c-.12)
for j in range(6):add(pop(),s[6]+cue['s7'][1]-.1+j*.26)
add(pop(),s[7]+.7)
x=vo*1.0+m*(.24-.13*duck)+fx
f=int(1.2*sr);x[-f:]*=np.linspace(1,0,f)
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes());w.close()
subprocess.run('ffmpeg -y -v error -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 44100 -ac 2 -c:a aac -b:a 192k mix.m4a',shell=True,check=True)
