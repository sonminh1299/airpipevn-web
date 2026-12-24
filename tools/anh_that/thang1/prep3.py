import re,os,shutil,glob,subprocess,sys
R='/home/claude/vq/tools/reels/img/';need=set()
for f in glob.glob('v2/*.html'): need|=set(re.findall(r'"i": "([\w.-]+)"',open(f).read()))
import cv2
sr=[]
for n in sorted(need):
    o=f'hd/{n}.jpg'
    if os.path.exists(o):continue
    c=[f'hd/ap-{n}-1000.jpg',f'hd/ap-{n}-944.jpg',f'st/{n}.jpg',f'ks/u{n[2:]}.jpg' if n.startswith('ku') else '',R+n+'.jpg',R+n+'.webp']
    s=next((x for x in c if x and os.path.exists(x)),None)
    if not s: print('THIEU',n);continue
    im=cv2.imread(s);h,w=im.shape[:2]
    if w>2100: im=cv2.resize(im,(2100,round(h*2100/w)),interpolation=3)
    cv2.imwrite(o,im,[1,93])
from transformers import pipeline
from PIL import Image,ImageFilter
p=None
for n in sorted(need):
    d=f'dep/{n}.png'
    if os.path.exists(d) or not os.path.exists(f'hd/{n}.jpg'):continue
    p=p or pipeline("depth-estimation",model="depth-anything/Depth-Anything-V2-Small-hf",device=-1)
    im=Image.open(f'hd/{n}.jpg').convert('RGB');im.thumbnail((900,900));p(im)['depth'].filter(ImageFilter.GaussianBlur(4)).save(d);print('dep',n,flush=True)
