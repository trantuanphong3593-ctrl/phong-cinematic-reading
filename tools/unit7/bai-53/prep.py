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
def vat(p1,p2):   # 4 đồ vật: tách theo cụm điểm ảnh, mỗi món một khung vuông, đáy chạm khung
    out=[]
    for k,w in((p1,[0,1]),(p2,[-2,-1])):
        lab,n=nd.label(nd.binary_dilation(k[...,3]>0,iterations=3)); bx=[(s[1].start,s[1].stop,s[0].start,s[0].stop,i+1) for i,s in enumerate(nd.find_objects(lab)) if (lab==i+1).sum()>1500]; bx=sorted(b for b in bx if b[0]>0 and b[1]<k.shape[1])
        for i in w: x0,x1,y0,y1,l=bx[i]; m=k.copy(); m[lab!=l]=0; out.append(Image.fromarray(m,'RGBA').crop((x0,y0,x1,y1)))
    z=max(max(o.size) for o in out); s=Image.new('RGBA',(z*4,z)); [s.paste(o,(i*z+(z-o.width)//2,z-o.height)) for i,o in enumerate(out)]
    s=s.resize((1024,256),Image.LANCZOS); b=np.array(s); b[...,3]=np.where(b[...,3]>120,255,0); s=Image.fromarray(b,'RGBA'); s.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+'prop.png',optimize=True); print('prop',[o.size for o in out],os.path.getsize(I+'prop.png')//1024,'KB')
def dua():   # đũa phép gỗ của thầy (nền hồng cánh sen) thay ô thứ 2 trong prop.png
    a=np.array(Image.open(O+'_wand.png').convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; bg=(np.minimum(r,b)-g>70)&(b>110)   # nền và quầng hồng quanh đầu đũa
    vien=nd.binary_dilation(bg,iterations=2)&(b>g+8); a[...,2]=np.where(vien,g,b); a[...,0]=np.where(vien&(r>g+90),g+60,r)
    im=Image.fromarray(np.dstack([a,(~bg)*255]).astype(np.uint8),'RGBA'); s=Image.open(I+'prop.png').convert('RGBA'); z=s.height; w=round(im.width*z/im.height); q=np.array(im).astype(np.float32); al=q[...,3:]/255; q[...,:3]*=al
    p=np.array(Image.fromarray(q.astype(np.uint8),'RGBA').resize((w,z),Image.LANCZOS)).astype(np.float32); t=np.maximum(p[...,3:],1)/255; p[...,:3]=np.clip(p[...,:3]/t,0,255); p[...,3]=np.where(p[...,3]>110,255,0)
    s.paste((0,0,0,0),(z,0,2*z,z)); s.paste(Image.fromarray(p.astype(np.uint8),'RGBA'),(z+(z-w)//2,0)); s.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+'prop.png',optimize=True); print('đũa',w,z)
if __name__=='__main__':
    ok=lambda *f:all(os.path.exists(O+x) for x in f)
    nen('_cinema.png','cinema.webp')
    if ok('_school.png'): nen('_school.png','school.webp')
    if ok('_room.png'): nen('_room.png','room.webp')
    if ok('_leo1.png','_leo2.png'): l1,l2=key('_leo1.png'),key('_leo2.png'); dai([(l1,8,245,121),(l1,250,505,367),(l2,85,335,207),(l2,405,592,485)],130,'leo',260)
    if ok('_prop1.png','_prop2.png'): p1,p2=key('_prop1.png'),key('_prop2.png'); vat(p1,p2)
    if ok('_wand.png'): dua()
    shutil.copy(R+'src-grammar/src/img/hero.png',I+'hero.png')
