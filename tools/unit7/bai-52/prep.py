"""Ảnh Canva bài 52 (raw/_*.png) -> img/: tách nền xanh, ghép dải khung bằng nhau, vẽ thêm vạch kẻ cho đủ hai làn đường. python3 prep.py"""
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
def vach(im):   # vạch kẻ của ảnh nằm ngang và chỉ ở một làn: xoá đi, kẻ lại vạch dọc qua cả hai làn
    a=np.array(im); road=tuple(int(v) for v in np.median(a[338:356,330:560].reshape(-1,3),0)); d=ImageDraw.Draw(im); d.rectangle([70,294,300,334],fill=road)
    rng=np.random.default_rng(5); p=np.array(im).astype(int); p[294:335,70:301]=np.clip(p[294:335,70:301]+rng.integers(-3,4,(41,231,1)),0,255); im=Image.fromarray(p.astype(np.uint8)); d=ImageDraw.Draw(im)
    d.rectangle([0,297,138,299],fill=(236,240,244)); d.line([(8,328),(110,328)],fill=(236,240,244),width=3)
    for i in range(7): x=150+i*20; d.polygon([(x,296),(x+11,296),(x+11-6+i*1.6,357),(x-10+i*1.6,357)],fill=(240,243,246)); d.line([(x-10+i*1.6,357),(x+5+i*1.6,357)],fill=(190,196,208))
    return im
def den():   # đèn qua đường: 2 khung (đỏ, xanh) = đầu đèn + cột kéo dài + hộp nút bấm + đế
    a=np.array(Image.open(O+'_light.png').convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; bg=(np.minimum(r,b)-g>60)&(b>150)&(r>120)
    fg=~bg; lab,n=nd.label(fg); sz=nd.sum(fg,lab,range(1,n+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>800]); vien=nd.binary_dilation(bg,iterations=2)&(np.minimum(r,b)>g+12)
    m=np.minimum(r,b); a[...,0]=np.where(vien,g,r); a[...,2]=np.where(vien,g,b); im=Image.fromarray(np.dstack([a,fg*255]).astype(np.uint8),'RGBA')
    x=lambda c0,c1:im.crop((c0,0,c1,337)); W1,H1=132,372; out=[]; nut=im.crop((499,107,600,254)); nut=nut.resize((46,67),Image.LANCZOS)
    for c in(96,322):
        f=Image.new('RGBA',(W1,H1)); d=im.crop((c-60,20,c+60,234)); cot=im.crop((c-22,244,c+22,296)).resize((26,H1-206),Image.LANCZOS); f.alpha_composite(cot,(W1//2-13,200)); f.alpha_composite(d,(W1//2-60,2)); f.alpha_composite(nut,(W1//2-23,252))
        e=ImageDraw.Draw(f); e.rectangle((W1//2-26,H1-12,W1//2+25,H1-1),fill=(20,22,30,255)); e.rectangle((W1//2-24,H1-10,W1//2+23,H1-7),fill=(120,126,140,255)); e.rectangle((W1//2-24,H1-6,W1//2+23,H1-3),fill=(66,70,84,255)); out.append(f)
    s=Image.new('RGBA',(W1*2,H1)); [s.paste(f,(i*W1,0)) for i,f in enumerate(out)]; b=np.array(s); b[...,3]=np.where(b[...,3]>120,255,0); Image.fromarray(b,'RGBA').quantize(256,method=Image.Quantize.FASTOCTREE).save(I+'light.png',optimize=True); print('light',s.size,os.path.getsize(I+'light.png')//1024,'KB')
if __name__=='__main__':
    den()
    A,B=key('_leo1.png'),key('_leo2.png'); dai([(A,5,215,127),(A,275,482,380),(B,100,340,224),(B,390,592,472)],118,'leo',230)
    A,B=key('_bike1.png'),key('_bike2.png'); dai([(A,15,275,141),(A,300,560,431),(B,40,295,164),(B,325,585,453)],130,'bike',250)
    c=key('_car.png'); c[292:,:,3]=0; ys=np.where((c[...,3]>0).any(1))[0]; xs=np.where((c[...,3]>0).any(0))[0]; dai([(c,xs[0],xs[-1]+1,(xs[0]+xs[-1])//2)],(xs[-1]-xs[0])//2+2,'car',170)
    nen('_crosswalk.png','crosswalk.webp',vach)
    if os.path.exists(O+'_cyclelane.png'): nen('_cyclelane.png','cyclelane.webp')
    if os.path.exists(O+'_busstop.png'): nen('_busstop.png','busstop.webp')
    shutil.copy(R+'src-grammar/src/img/hero.png',I+'hero.png'); shutil.copy(R+'src-walkbus/src/img/bus.png',I+'bus.png')
