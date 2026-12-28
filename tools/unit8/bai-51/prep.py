"""Ảnh Canva của bài 51 (raw/_*.png) -> raw/<tên>.png: tách nền hồng, chỉnh hai ảnh nền."""
import numpy as np, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'raw/')
def key(im,nho=40):
    a=np.array(im.convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; d=np.minimum(r,b)-g; bg=(d>70)&(r>120)&(b>95)
    fg=~bg; fg&=~(nd.binary_dilation(bg,iterations=1)&(d>14)); lab,n=nd.label(fg,np.ones((3,3))); sz=nd.sum(fg,lab,range(1,n+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>nho])
    m=nd.binary_dilation(~fg,iterations=2)&(d>6); r2=np.where(m,np.minimum(r,g+8),r); b2=np.where(m,np.minimum(b,g+8),b); return np.dstack([r2,g,b2,fg*255]).astype(np.uint8)
def crop(a): m=a[...,3]>0; y=np.where(m.any(1))[0]; x=np.where(m.any(0))[0]; return Image.fromarray(a[y[0]:y[-1]+1,x[0]:x[-1]+1],'RGBA')
def save(im,n,h):
    a=np.array(im).astype(np.float32); al=a[...,3:]/255; p=Image.fromarray(np.dstack([a[...,:3]*al,a[...,3]]).astype(np.uint8),'RGBA')
    if im.height!=h: p=p.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    b=np.array(p).astype(np.float32); k=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/k,0,255); b[...,3]=np.where(b[...,3]>120,255,0); im=Image.fromarray(b.astype(np.uint8),'RGBA'); im.save(O+n+'.png',optimize=True); print(n,im.size); return im
N=key(Image.open(O+'_nguoi.png')); C=key(Image.open(O+'_cay.png')); L=['ban','bac','cay']
save(crop(N[:,60:230]),'ban',220); save(crop(N[:,270:420]),'bac',220); save(crop(C[:,300:]),'cay',160)
if os.path.exists(O+'_thu.png'): T=key(Image.open(O+'_thu.png')); save(crop(T[:,:300]),'khi',150); save(crop(T[:,300:]),'co',170); L+=['khi','co']
def nen(im,o): w,h=im.size; im.crop((2,1,w-2,h-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)).save(O+o)
nen(Image.open(O+'_rung.png').convert('RGB'),'rung.png'); nen(Image.open(O+'_bun.png').convert('RGB'),'bun.png')
s=Image.new('RGB',(1300,600),(200,215,235)); x=0
for n in L: i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+14
s.paste(Image.open(O+'rung.png'),(0,235)); s.paste(Image.open(O+'bun.png'),(655,235)); s.save('/tmp/prep51.png')
