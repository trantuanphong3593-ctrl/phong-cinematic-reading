"""Ảnh Gemini bài 55 (raw/*.jpg, chụp 1211x681) -> img/: tách nền hồng, ghép dải khung bằng nhau. python3 prep.py"""
import numpy as np, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/'; O=H+'raw/'; I=H+'img/'
def nen(n):
    im=Image.open(O+n+'.jpg').convert('RGB').crop((0,0,1211,681)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)); im.save(I+n+'.webp',quality=88,method=6); print(n,os.path.getsize(I+n+'.webp')//1024,'KB')
def key(n):   # nền hồng -> trong suốt, khử ám hồng ở viền; bỏ dấu sao (nhạt, trên nền hồng)
    a=np.array(Image.open(O+n+'.jpg').convert('RGB').crop((0,0,1211,680))).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g
    fg=nd.binary_erosion(~(m>88),iterations=1); lab,k=nd.label(fg); sz=nd.sum(fg,lab,range(1,k+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>260])
    near=nd.binary_dilation(~fg,iterations=3)&(m>8); a[...,0]=np.where(near,r-m*.85,r); a[...,2]=np.where(near,b-m*.85,b); return np.dstack([a.clip(0,255),fg*255]).astype(np.uint8)
def nho(s,w,h):   # thu nhỏ có nhân alpha, viền cứng
    q=np.array(s).astype(np.float32); al=q[...,3:]/255; q[...,:3]*=al; b=np.array(Image.fromarray(q.astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); b[...,3]=np.where(b[...,3]>118,255,0); return Image.fromarray(b.astype(np.uint8),'RGBA')
def luu(s,n): s.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+n+'.png',optimize=True); print(n,s.size,os.path.getsize(I+n+'.png')//1024,'KB')
def dai(k,cot,half,n,h,day=None):   # cot = [(x0,x1,tâm)]: mỗi khung rộng 2*half; day = đáy chung (giữ dáng nhảy lơ lửng)
    ys=[np.where((k[:,a:b,3]>0).any(1))[0] for a,b,_ in cot]; top=min(y[0] for y in ys); bot=day or max(y[-1] for y in ys)+1; s=Image.new('RGBA',(2*half*len(cot),bot-top))
    for i,(a,b,c) in enumerate(cot): m=np.zeros_like(k); m[:,a:b]=k[:,a:b]; s.paste(Image.fromarray(m,'RGBA').crop((c-half,top,c+half,bot)),(i*2*half,0))
    luu(nho(s,round(2*half*h/s.height)*len(cot),h),n)
def cat(k,box,w):   # cắt sát một món trong ô box, rộng w
    c=k[box[1]:box[3],box[0]:box[2]]; ys,xs=np.where(c[...,3]>0); s=Image.fromarray(c[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA'); return nho(s,w,round(w*s.height/s.width))
def hang(L,n):   # các món khác cỡ -> dải ô vuông bằng nhau, đáy chạm khung, giữa ô
    z=max(max(x.size) for x in L); s=Image.new('RGBA',(z*len(L),z)); [s.paste(x,(i*z+(z-x.width)//2,z-x.height)) for i,x in enumerate(L)]; luu(s,n)
if __name__=='__main__':
    for n in('farm','stadium','cinema'): nen(n)
    dai(key('leo'),[(40,300,157),(320,600,453),(610,900,755),(930,1185,1047)],152,'leo',250,527)
    dai(key('will'),[(40,265,155),(270,495,384),(500,712,596),(712,930,824),(935,1180,1055)],122,'will',220,527)
    k=key('team'); hang([cat(k,b,w) for b,w in(((0,0,420,350),250),((425,0,815,350),250),((820,0,1211,350),226))],'team'); hang([cat(k,b,w) for b,w in(((0,380,404,680),120),((404,380,808,680),170),((808,380,1080,680),100))],'prop')
    import shutil; shutil.copy(H+'../../../game/src-grammar/src/img/hero.png',I+'hero.png')
