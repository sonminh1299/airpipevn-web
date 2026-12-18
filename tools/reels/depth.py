"""Tao depth map cho anh moi: python3 depth.py img/xxx.jpg ..."""
import sys, os
from transformers import pipeline
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=-1)
for p in sys.argv[1:]:
    name = os.path.basename(p).rsplit(".", 1)[0]; out = f"{D}/depth/{name}.png"
    if os.path.exists(out): continue
    im = Image.open(p).convert("RGB"); im.thumbnail((1024, 1024))
    pipe(im)["depth"].save(out); print("depth", name)
