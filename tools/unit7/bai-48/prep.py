"""Ảnh Canva của bài 48 (raw/_*.png) -> raw/<tên>.png: ghép hai nửa ảnh nhân vật, tách nền xanh, bỏ vệt bóng đen dưới chân."""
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
def ghep(a,b):   # hai ảnh chụp cùng một tấm, lệch nhau 170 px (khung 1920) theo chiều dọc
    a=np.array(Image.open(O+a).convert('RGB')); b=np.array(Image.open(O+b).convert('RGB')); d=round(170/1920*a.shape[1]); return Image.fromarray(np.vstack([a[:d+80],b[80:]]))
def cat(a,x0,x1,n,h,bo):   # bo = số hàng dưới cùng là vệt bóng
    m=np.array(crop(a[:,x0:x1])); m=m[:m.shape[0]-bo]; return save(crop(m),n,h)
A=key(ghep('_a1.png','_a2.png')); B=key(ghep('_b1.png','_b2.png')); C=key(ghep('_c1.png','_c2.png'))
cat(A,0,300,'binh',220,6); cat(B,60,540,'nhom',200,6); cat(C,300,600,'thu',220,6)
cat(key(Image.open(O+'_ban.png')),0,320,'ban',160,3); cat(key(Image.open(O+'_bus.png')),60,600,'bus',170,4)
def nen(im,o): w,h=im.size; im.crop((2,1,w-2,h-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)).save(O+o)
for f in('street','cross'): nen(Image.open(O+'_'+f+'.png').convert('RGB'),f+'.png')
s=Image.new('RGB',(1400,620),(210,190,230)); x=0
for n in('binh','nhom','thu','ban','bus'): i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+14
s.paste(Image.open(O+'street.png'),(0,250)); s.paste(Image.open(O+'cross.png'),(660,250)); s.save('/tmp/prep48.png')
