"""Ảnh Canva của bài 53 (raw/_*.png) -> raw/<tên>.png: tách nền xanh, đặt viên gạch lên kệ trong phòng khách."""
import numpy as np, json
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
N=key(Image.open(O+'_nguoi.png')); G=key(Image.open(O+'_gachba.png'))
save(crop(N[:,:200]),'batre',200); save(crop(N[:,260:]),'hang',200); save(crop(G[:,425:578]),'ba',200); br=save(crop(G[:,:400]),'brick',64)
def nen(f,o):
    im=Image.open(O+f).convert('RGB'); w,h=im.size; im=im.crop((2,1,w-2,h-1)); im.resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)).save(O+o); return Image.open(O+o)
nen('_street.png','street.png'); L=nen('_living.png','living.png')
# kệ: thay vật nhỏ trên kệ bằng viên gạch của bà
if True:
    a=np.array(L); x0,x1,y0,y1=288,334,64,86   # phần nhô lên trên viên gạch: phủ bằng mảng tường ngay phía trên
    p=a[y0-22:y1-22,x0:x1].copy(); m=np.zeros((y1-y0,x1-x0),np.float32); m[2:,2:-2]=1; m=nd.gaussian_filter(m,1)[...,None]; a[y0:y1,x0:x1]=(p*m+a[y0:y1,x0:x1]*(1-m)).astype(np.uint8)
    L=Image.fromarray(a); b=br.resize((46,round(46*br.height/br.width)),Image.LANCZOS); L.paste(b,(288,107-b.height),b); L.save(O+'living.png'); json.dump([round((288+23)/2,1),round((107-b.height/2)/2,1)],open(O+'brick-pos.json','w')); print(open(O+'brick-pos.json').read())
s=Image.new('RGB',(1300,760),(90,140,170)); x=0
for n in('batre','hang','ba','brick'): i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+20
s.paste(L,(0,380)); s.paste(Image.open(O+'street.png'),(650,380)); s.paste(L.crop((220,50,420,120)).resize((600,210)),(690,100)); s.save('/tmp/prep53.png')
