"""Real-ESRGAN general-x4v3 (SRVGGNetCompact) CPU: sr.py outdir maxw in..."""
import sys,os,torch,torch.nn as nn,torch.nn.functional as F,numpy as np,cv2,time
torch.set_num_threads(2)
class N(nn.Module):
    def __init__(s,nf=64,nc=32):
        super().__init__();b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc):b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,48,3,1,1)];s.body=nn.ModuleList(b);s.up=nn.PixelShuffle(4)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=4,mode='nearest')
a=torch.load('/home/claude/b5/gh/g.pth',map_location='cpu')['params'];w=torch.load('/home/claude/b5/gh/gw.pth',map_location='cpu')['params'];d=.35
m=N();m.load_state_dict({k:a[k]*d+w[k]*(1-d) for k in a});m.eval()
out,mw=sys.argv[1],int(sys.argv[2]);os.makedirs(out,exist_ok=True)
for f in sys.argv[3:]:
    t=time.time();n=os.path.basename(f).rsplit('.',1)[0];o=f'{out}/{n}.jpg'
    if os.path.exists(o):continue
    im=cv2.imread(f);h,W=im.shape[:2]
    x=torch.from_numpy(im[:,:,::-1].copy()).permute(2,0,1)[None].float()/255;Y=np.zeros((h*4,W*4,3),np.float32);T,P=400,12
    with torch.inference_mode():
        for y in range(0,h,T):
            for c in range(0,W,T):
                y0,x0=max(0,y-P),max(0,c-P);r=m(x[:,:,y0:min(h,y+T+P),x0:min(W,c+T+P)])[0].permute(1,2,0).numpy()
                yy,xx=min(h,y+T),min(W,c+T);Y[y*4:yy*4,c*4:xx*4]=r[(y-y0)*4:(yy-y0)*4,(c-x0)*4:(xx-x0)*4]
    k=mw/(W*4);Y=(np.clip(Y,0,1)*255).astype(np.uint8)[:,:,::-1];S=(mw,round(h*4*k));Y=cv2.resize(Y,S,interpolation=cv2.INTER_AREA)
    Y=cv2.addWeighted(Y,.78,cv2.resize(im,S,interpolation=cv2.INTER_LANCZOS4),.22,0);cv2.imwrite(o,Y,[1,93]);print(n,S,round(time.time()-t,1),flush=True)
