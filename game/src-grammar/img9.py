# Ảnh bài Wh-Questions (31/12/2026): nền văn phòng, chuột Pip, đồ vật vẽ bằng Canva (raw9/); 4 tranh thẻ ghép từ nhân vật có sẵn. python3 img9.py
import numpy as np, os
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
T='src/topics/wh/'
def nen(a, out, w=640, q=86, sang=1.0):
    a=a.convert('RGB').resize((w,w*9//16),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2))
    if sang!=1: a=a.point(lambda v:round(255*(v/255)**(1/sang)))
    a.save(out,quality=q,method=6); return a
def tach(im):   # nền hồng đều màu -> trong suốt, viền hết ám hồng
    a=np.array(im.convert('RGB')).astype(float); nb=np.median(np.concatenate([a[:6].reshape(-1,3),a[:, :6].reshape(-1,3)]),0); d=np.sqrt(((a-nb)**2).sum(2)); al=np.clip((d-30)/60,0,1); tim=np.minimum(a[...,0],a[...,2])-a[...,1]; al=np.where(tim>60,al*np.clip((115-tim)/55,0,1),al); al[al<.12]=0; lab,k=nd.label(al>0); sz=nd.sum(al>0,lab,range(1,k+1)); al[~np.isin(lab,[i+1 for i,s in enumerate(sz) if s>150])]=0
    q=np.maximum(al,.25)[...,None]; edge=nd.binary_dilation(al==0,iterations=3)[...,None]; c=np.where(edge,(a-(1-q)*nb)/q,a); al=np.where(edge[...,0],al,1); t2=np.clip((np.minimum(c[...,0],c[...,2])-c[...,1])/40,0,1)[...,None]; g=c.mean(2,keepdims=True); c=c*(1-t2)+np.concatenate([g*.86,g*.98,g*1.1],2)*t2; return Image.fromarray(np.dstack([c.clip(0,255),al*255]).astype(np.uint8),'RGBA')
def thu(s,w,h):
    q=np.array(s).astype(np.float32); al=q[...,3:]/255; q[...,:3]*=al; b=np.array(Image.fromarray(q.astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); return Image.fromarray(b.astype(np.uint8),'RGBA')
sat=lambda s:s.crop(s.getbbox())
def dai(L,n,cao):
    w=max(i.width for i in L)+6; h=max(i.height for i in L); im=Image.new('RGBA',(w*len(L),h)); [im.paste(s,(w*k+(w-s.width)//2,h-s.height)) for k,s in enumerate(L)]; im=thu(im,round(w*cao/h)*len(L),cao); im.quantize(256,method=Image.Quantize.FASTOCTREE).save(T+n+'.png',optimize=True); print(n,im.size,os.path.getsize(T+n+'.png')//1024,'KB')
def tranh(bg,ds,out):   # nền + [(ảnh RGBA, x giữa chân, y chân, cao)]
    im=bg.convert('RGB').resize((1120,630),Image.LANCZOS).convert('RGBA')
    for s,x,y,h in ds:
        w=round(s.width*h/s.height); sh=Image.new('RGBA',im.size); ImageDraw.Draw(sh).ellipse((x-w*.36,y-13,x+w*.36,y+9),fill=(10,6,20,95)); im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(4))); r=thu(s,w,h); im.alpha_composite(r,(round(x-w/2),y-h))
    im.convert('RGB').resize((560,315),Image.LANCZOS).save(T+out+'.webp',quality=84,method=6)
if __name__=='__main__':
    off=nen(Image.open('raw9/office.png').crop((1,1,599,336)),T+'office.webp',sang=1.32)
    if os.path.exists('raw9/do1.png'):
        o=[tach(Image.open(f'raw9/do{k}.png').crop((1,1,597,336))) for k in(1,2,3,4)]; p=[]
        for a in o: p+=[sat(a.crop((0,0,300,335))),sat(a.crop((300,0,596,335)))]
        b=np.array(p[6]); lo=nd.binary_fill_holes(b[...,3]>200)&(b[...,3]<255); b[lo]=(176,200,226,255); p[6]=Image.fromarray(b)   # mặt kính liền, không thủng
        # thứ tự tờ gốc: chuột 1, chuột 2 | chuột trong cúp, phô mai | đồng hồ, hồ sơ | kính lúp, cửa
        m=[p[0],p[1],p[2]]; dai(m,'pip',190); z=lambda s,c:thu(s,round(s.width*c/max(s.width,s.height)),round(s.height*c/max(s.width,s.height)))
        dai([z(p[4],150),z(p[5],150),z(p[6],150),z(p[7],234),z(p[3],150)],'item',234)
    leo=Image.open(T+'leo.png').convert('RGBA'); hero=Image.open('src/img/hero.png').convert('RGBA'); L=lambda k:sat(leo.crop((150*k,0,150*k+150,168))); H=lambda k:sat(hero.crop((100*k,0,100*k+100,160)))
    lib=Image.open('src/topics/prep/library.webp'); yard=Image.open('src/topics/prep/yard.webp')
    tranh(off,[(L(2),430,590,400),(H(0),760,596,380)],'p1'); tranh(lib,[(H(3),560,606,410)],'p2'); tranh(yard,[(H(1),360,604,390),(H(2),780,604,390)],'p3')
    if os.path.exists('raw9/do1.png'): tranh(off,[(L(1),390,592,400),(p[2],770,600,330)],'p4')
