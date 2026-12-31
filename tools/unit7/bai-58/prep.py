"""Ảnh Gemini bài 58 (raw/, chụp 1211x681, đoạn chat 5aafa474d7a678e4) -> img/. Mina: hero.png dùng chung. python3 prep.py"""
import numpy as np, os, shutil
from PIL import Image, ImageFilter
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/'; O=H+'raw/'; I=H+'img/'; os.makedirs(I,exist_ok=True)
def nen(f,n,box): im=Image.open(O+f).convert('RGB').crop(box).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,2)); im.save(I+n+'.webp',quality=90,method=6); print(n,os.path.getsize(I+n+'.webp')//1024,'KB')
def key(n,kinh=False):   # nền hồng -> trong suốt; kinh: ô kính xe ám hồng -> kính xanh nhạt
    a=np.array(Image.open(O+n).convert('RGB').crop((0,0,1211,680))).astype(int)
    if kinh: a[546:602,1080:1127]=a[546:602,1077:1078]   # vá vệt sáng trên thân tàu
    r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g; fg=nd.binary_erosion(~(m>(110 if kinh else 88)),iterations=1)
    lab,k=nd.label(fg); sz=nd.sum(fg,lab,range(1,k+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>200]); near=nd.binary_dilation(~nd.binary_fill_holes(fg),iterations=3)&(m>8)
    if kinh:
        fg=nd.binary_fill_holes(fg); q=fg&~near&(m>12); y=(r*.3+g*.59+b*.11); a[...,0]=np.where(q,y*.72+18,r); a[...,1]=np.where(q,y*.98+26,g); a[...,2]=np.where(q,y*1.04+34,b); r,b=a[...,0].copy(),a[...,2].copy()
    a[...,0]=np.where(near,r-m*.85,r); a[...,2]=np.where(near,b-m*.85,b); return Image.fromarray(np.dstack([a.clip(0,255),fg*255]).astype(np.uint8),'RGBA')
def thu(s,w,h):
    q=np.array(s).astype(np.float32); al=q[...,3:]/255; q[...,:3]*=al; b=np.array(Image.fromarray(q.astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); return Image.fromarray(b.astype(np.uint8),'RGBA')
def luu(im,n): im.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+n+'.png',optimize=True); print(n,im.size,os.path.getsize(I+n+'.png')//1024,'KB')
sat=lambda s:s.crop(s.getbbox())
def dai(L,n,cao=None):   # dải khung bằng nhau, đáy thẳng hàng
    w=max(i.width for i in L)+6; h=max(i.height for i in L); im=Image.new('RGBA',(w*len(L),h)); [im.paste(s,(w*k+(w-s.width)//2,h-s.height)) for k,s in enumerate(L)]
    if cao: im=thu(im,round(im.width*cao/h/len(L))*len(L),cao)
    luu(im,n)
if __name__=='__main__':
    nen('street.jpg','street',(72,0,1139,600)); nen('under.jpg','under',(0,0,1211,681)); nen('hall.png','hall',(0,0,1211,681))
    k=key('ken.png'); X=[(30,245,165),(246,480,386),(480,750,612),(750,940,839),(950,1180,1052)]; y0,y1=155,578; half=140; im=Image.new('RGBA',(half*2*5,y1-y0))
    for i,(a,b,c) in enumerate(X): s=k.crop((a,y0,b,y1)); im.paste(s,(i*2*half+half-(c-a),0),s)
    luu(thu(im,round(280*200/im.height)*5,200),'ken')
    k=key('xe.png',True); B=[(40,130,590,345),(650,30,1130,345),(40,395,590,645),(610,450,1190,645)]
    for n,b,w in zip(('taxi','tram','bus','tau'),B,(220,230,250,400)): s=sat(k.crop(b)); luu(thu(s,w,round(w*s.height/s.width)),n)
    k=key('do.png'); C=[0,310,605,905,1211]; L=[sat(k.crop((C[c],345*r,C[c+1],345+335*r))) for r in(0,1) for c in range(4)]; L=[thu(s,round(s.width*min(130/s.height,150/s.width)),round(s.height*min(130/s.height,150/s.width))) for s in L]; dai(L,'icon')
    shutil.copy(O+'hero.png',I+'hero.png')
