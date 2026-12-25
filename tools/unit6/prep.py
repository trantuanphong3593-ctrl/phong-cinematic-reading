"""6 ảnh Gemini thầy gửi 25/12 -> raw/: xoá dấu ngôi sao, tách nền, thu nhỏ."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'; O='/home/claude/u6/raw/'
def unstar(im):
    # vá vùng ngôi sao bằng dải ngay bên trái cùng hàng
    a=np.array(im.convert('RGB')); h,w,_=a.shape; x0,x1,y0,y1=[round(v) for v in(w*.936,w*.981,h*.888,h*.964)]
    d=x1-x0; src=a[y0:y1,x0-d-6:x0-6].copy(); m=np.zeros((y1-y0,d),np.float32); m[8:-8,8:-8]=1; m=nd.gaussian_filter(m,5)[...,None]
    a[y0:y1,x0:x1]=(src*m+a[y0:y1,x0:x1]*(1-m)).astype(np.uint8); 
    return Image.fromarray(a)
for f,n in(('32f4890d','gate'),('c1096cb7','art'),('4e2821b5','yard')):
    im=unstar(Image.open(U+f+'-image.png')); print(n,im.size); im.resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(0.8,60,2)).save(O+n+'.png')
def key(f,c):
    a=np.array(Image.open(U+f+'-image.png').convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    s=(np.minimum(r,b)-g) if c=='m' else (g-np.maximum(r,b))
    bg=(s>95) if c=='m' else (s>60)
    bg&=((r>150)&(b>150)) if c=='m' else (g>110)
    fg=nd.binary_opening(~bg,iterations=2); fg=nd.binary_erosion(fg,iterations=2)
    out=a.copy()
    if c=='g': out[...,1]=np.minimum(g,np.maximum(r,b)+8)
    lab,n=nd.label(nd.binary_dilation(fg,iterations=6)); L=[]
    for i,sl in enumerate(nd.find_objects(lab),1):
        m=(lab==i)&fg
        if m.sum()<20000 or sl[1].start>a.shape[1]*.93: continue
        ys,xs=np.where(m); q=(ys.min(),ys.max()+1,xs.min(),xs.max()+1); im=np.dstack([out,m*255]).astype(np.uint8)[q[0]:q[1],q[2]:q[3]]; L.append((q[2],Image.fromarray(im,'RGBA')))
    return [x for _,x in sorted(L,key=lambda v:v[0])]
def save(im,n,h):
    a=np.array(im).astype(np.float32); al=a[...,3:]/255; p=Image.fromarray((np.dstack([a[...,:3]*al,a[...,3]])).astype(np.uint8),'RGBA').resize((round(im.width*h/im.height),h),Image.BOX)
    b=np.array(p).astype(np.float32); k=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/k,0,255); b[...,3]=np.where(b[...,3]>110,255,0); Image.fromarray(b.astype(np.uint8),'RGBA').save(O+n+'.png',optimize=True); print(n,p.size)
r=key('e59495b7','m'); print(len(r)); save(max(r,key=lambda i:i.width),'rowers',110)
p=key('c6da2c87','g'); print(len(p)); [save(i,n,200) for i,n in zip(p,('hung','reporter','writer'))]
m=key('47547154','m'); print(len(m)); [save(i,n,h) for i,n,h in zip(m,('minh','banana','orange','clay'),(200,96,96,88))]
s=Image.new('RGB',(1000,760),(90,140,170)); x=0
for n in('hung','reporter','writer','minh','banana','orange','clay'): i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+8
i=Image.open(O+'rowers.png'); s.paste(i,(0,210),i); s.paste(Image.open(O+'gate.png').crop((320,180,640,360)),(0,340)); s.paste(Image.open(O+'art.png').crop((320,180,640,360)),(330,340)); s.paste(Image.open(O+'yard.png'),(0,530)); s.save('/tmp/prep.png')
