import numpy as np, wave, sys
sr=44100; bpm=int(sys.argv[3]) if len(sys.argv)>3 else 104; TP=int(sys.argv[4]) if len(sys.argv)>4 else 0; PO=int(sys.argv[5]) if len(sys.argv)>5 else 0; beat=60/bpm; dur=float(sys.argv[2])
t=np.arange(int(sr*dur))/sr
def note(f): return 440*2**((f-69)/12)
# progression Am F C G (midi roots)
prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
prog=[[n+TP for n in c] for c in prog[PO:]+prog[:PO]]
bar=beat*4; out=np.zeros_like(t)
for i in range(int(dur/bar)+1):
    s=int(i*bar*sr); e=min(len(t),int((i+1)*bar*sr))
    if s>=len(t): break
    tt=t[s:e]-t[s]; env=np.minimum(1,tt*4)*np.exp(-tt*0.35)
    for m in prog[i%4]:
        f=note(m); out[s:e]+=0.10*env*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt)+0.15*np.sin(2*np.pi*3*f*tt))
    # bass
    f=note(prog[i%4][0]-12)
    for b in range(4):
        bs=s+int(b*beat*sr); be=min(e,bs+int(beat*0.9*sr))
        if bs>=e: break
        tb=t[bs:be]-t[bs]; out[bs:be]+=0.18*np.exp(-tb*3)*np.sin(2*np.pi*f*tb)
# arpeggio pluck on 8ths
for k in range(int(dur/(beat/2))):
    s=int(k*beat/2*sr); e=min(len(t),s+int(0.25*sr))
    if s>=len(t): break
    ch=prog[int(k*beat/2/bar)%4]; m=ch[k%3]+12; tt=t[s:e]-t[s]
    out[s:e]+=0.06*np.exp(-tt*12)*np.sin(2*np.pi*note(m)*tt)
# kick + hat
for k in range(int(dur/beat)):
    s=int(k*beat*sr); e=min(len(t),s+int(0.2*sr)); tt=t[s:e]-t[s]
    out[s:e]+=0.35*np.exp(-tt*25)*np.sin(2*np.pi*(50+80*np.exp(-tt*40))*tt)
    hs=int((k+0.5)*beat*sr); he=min(len(t),hs+int(0.05*sr))
    if hs<len(t): out[hs:he]+=0.04*np.random.randn(he-hs)*np.exp(-np.arange(he-hs)/sr*80)
fade=np.ones_like(t); n=int(sr*1.5); fade[-n:]=np.linspace(1,0,n); fade[:int(sr*.3)]=np.linspace(0,1,int(sr*.3))
out*=fade; out/=np.abs(out).max()*1.25
st=np.stack([out,out],1); d=(st*32767).astype(np.int16)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(d.tobytes()); w.close()
