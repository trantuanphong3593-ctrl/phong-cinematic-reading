"""Ảnh Canva của bài 49 (raw/_*.png) -> raw/<tên>.png: tách nền xanh; xoá chữ trên tờ lịch."""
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
N=key(Image.open(O+'_nguoi.png'))
save(crop(N[:,:150]),'dd',220); save(crop(N[:,160:285]),'khoa',220); save(crop(N[:,300:430]),'bong',120); save(crop(N[:,435:]),'banh',72)
def nen(im,o): w,h=im.size; im.crop((2,1,w-2,h-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)).save(O+o)
a=np.array(Image.open(O+'_room.png').convert('RGB'))
for y0,y1 in((51,60),(80,87)): a[y0:y1,536:566]=np.median(a[y0:y1,533:536].reshape(-1,3),0)   # chữ trên tờ lịch
nen(Image.fromarray(a),'room.png'); nen(Image.open(O+'_hall.png').convert('RGB'),'hall.png')
s=Image.new('RGB',(1300,620),(210,190,230)); x=0
for n in('dd','khoa','bong','banh'): i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+14
s.paste(Image.open(O+'room.png').crop((500,0,640,130)).resize((420,390)),(700,0)); s.paste(Image.open(O+'room.png'),(0,250)); s.save('/tmp/prep49.png')
