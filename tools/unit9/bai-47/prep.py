"""Ảnh Canva của bài 47 (raw/_*.png) -> raw/<tên>.png: tách nền xanh; tách ngọn đồi khỏi nền mùa khô để đồi lớn dần khi xe chạy tới."""
import numpy as np, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'raw/')
def key(im):
    a=np.array(im.convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; bg=(g-np.maximum(r,b)>38)&(g>120)
    fg=~bg; lab,n=nd.label(fg); sz=nd.sum(fg,lab,range(1,n+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>60]); fg&=~(nd.binary_dilation(bg,iterations=1)&(g>np.maximum(r,b)+8))
    a[...,1]=np.minimum(g,np.maximum(r,b)+6); return np.dstack([a,fg*255]).astype(np.uint8)
def crop(a):
    m=a[...,3]>0; y=np.where(m.any(1))[0]; x=np.where(m.any(0))[0]; return Image.fromarray(a[y[0]:y[-1]+1,x[0]:x[-1]+1],'RGBA')
def save(im,n,h):
    a=np.array(im).astype(np.float32); al=a[...,3:]/255; p=Image.fromarray(np.dstack([a[...,:3]*al,a[...,3]]).astype(np.uint8),'RGBA')
    if im.height!=h: p=p.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    b=np.array(p).astype(np.float32); k=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/k,0,255); b[...,3]=np.where(b[...,3]>120,255,0); im=Image.fromarray(b.astype(np.uint8),'RGBA'); im.save(O+n+'.png',optimize=True); print(n,im.size); return im
N=key(Image.open(O+'_nguoi.png')); W=N.shape[1]
save(crop(N[:,:130]),'rosa',220); save(crop(N[:,130:450]),'jeep',150); save(crop(N[:,450:]),'hac',150)
def nen(im,o): w,h=im.size; im.crop((2,1,w-2,h-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)).save(O+o)
nen(Image.open(O+'_mirror.png').convert('RGB'),'mirror.png')
# mùa khô: đường chân trời y = 171 (ảnh 600x337), đồi ở góc phải
im=Image.open(O+'_dry.png').convert('RGB'); a=np.array(im); HZ=171
y0,y1,x0=138,HZ,455; hill=a[y0:y1,x0:].copy(); sky=a[y0:y1,300:445].mean(1)[:,None,:]; d=np.abs(hill.astype(float)-sky).sum(2); m=nd.binary_fill_holes(nd.binary_closing((d>90)&(hill.astype(int).sum(2)<400))); lab,n=nd.label(m,np.ones((3,3))); sz=nd.sum(m,lab,range(1,n+1)); m=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>14]); m[-3:]&=(hill[-3:].astype(int).sum(2)<420)
h=crop(np.dstack([hill,m*255]).astype(np.uint8)); h=h.resize((h.width*2,h.height*2),Image.NEAREST); h.save(O+'doi.png'); print('doi',h.size)
a[y0:y1,x0:]=a[y0:y1,300:300+a.shape[1]-x0]   # vá trời chỗ ngọn đồi
g=Image.fromarray(a[HZ+1:253]).resize((a.shape[1],a.shape[0]-HZ-1),Image.BICUBIC); a[HZ+1:]=np.array(g)   # kéo vân muối phủ hết mặt đất phía trước
nen(Image.fromarray(a),'dry.png')
s=Image.new('RGB',(1300,760),(90,140,170)); x=0
for n in('rosa','jeep','hac','doi'): i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+20
s.paste(Image.open(O+'mirror.png'),(0,380)); s.paste(Image.open(O+'dry.png'),(650,380)); s.save('/tmp/prep47.png')
