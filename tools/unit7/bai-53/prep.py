"""Ảnh Canva bài 53 (raw/_*.png) -> img/: tách nền xanh, ghép dải khung bằng nhau. python3 prep.py"""
import numpy as np, os, sys, shutil
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/'; O=H+'raw/'; I=H+'img/'; R=H+'../../../game/'
def key(p):
    a=np.array(Image.open(O+p).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; bg=(g-np.maximum(r,b)>45)&(g>120)
    fg=~bg; lab,n=nd.label(fg); sz=nd.sum(fg,lab,range(1,n+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>60]); fg&=~(nd.binary_dilation(bg,iterations=1)&(g>np.maximum(r,b)+10))
    a[...,1]=np.minimum(g,np.maximum(r,b)+8); return np.dstack([a,fg*255]).astype(np.uint8)
def dai(ds,half,n,h):   # ds = [(ảnh, x0, x1, tâm)]; mỗi khung rộng 2*half, chân chạm đáy
    out=[]
    top=min(np.where((k[:,a:b,3]>0).any(1))[0][0] for k,a,b,c in ds)
    for k,a,b,c in ds:
        m=np.zeros_like(k); m[:,a:b]=k[:,a:b]; bot=np.where((m[...,3]>0).any(1))[0][-1]+1; p=Image.new('RGBA',(2*half,bot-top)); p.paste(Image.fromarray(m,'RGBA').crop((c-half,top,c+half,bot)),(0,0)); out.append(p)
    hh=max(p.height for p in out); s=Image.new('RGBA',(2*half*len(out),hh)); [s.paste(p,(i*2*half,hh-p.height)) for i,p in enumerate(out)]
    if h and h<hh: a=np.array(s).astype(np.float32); al=a[...,3:]/255; q=Image.fromarray(np.dstack([a[...,:3]*al,a[...,3]]).astype(np.uint8),'RGBA'); w=round(2*half*h/hh)*len(out); q=q.resize((w,h),Image.LANCZOS); b=np.array(q).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); b[...,3]=np.where(b[...,3]>120,255,0); s=Image.fromarray(b.astype(np.uint8),'RGBA')
    s.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+n+'.png',optimize=True); print(n,s.size,os.path.getsize(I+n+'.png')//1024,'KB')
def nen(p,o,f=None):
    im=Image.open(O+p).convert('RGB'); w,h=im.size; im=im.crop((2,1,w-2,h-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)); im=f(im) if f else im; im.save(I+o,quality=90,method=6); print(o,os.path.getsize(I+o)//1024,'KB')
if __name__=='__main__':
    ok=lambda *f:all(os.path.exists(O+x) for x in f)
    nen('_cinema.png','cinema.webp')
    if ok('_school.png'): nen('_school.png','school.webp')
    if ok('_room.png'): nen('_room.png','room.webp')
    shutil.copy(R+'src-grammar/src/img/hero.png',I+'hero.png')
