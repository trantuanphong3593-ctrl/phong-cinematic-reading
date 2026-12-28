"""Ảnh Canva của bài 50 (raw/_*.png) -> raw/<tên>.png: tách nền xanh, bỏ bóng dưới chân, bỏ sọc đỏ trên giày; khung lều và lều cùng khung hình để phủ khít."""
import numpy as np, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'raw/')
def key(im,bong=0,nho=60):   # bong = số hàng cuối (tính từ đáy ảnh) có bóng xanh sẫm cần xoá
    a=np.array(im.convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.maximum(r,b); bg=(g-m>38)&(g>110)
    if bong: bg[-bong:]|=(g-m)[-bong:]>7
    if bong: bg[-12:]|=(g-r)[-12:]>5
    fg=~bg; fg&=~(nd.binary_dilation(bg,iterations=1)&(g>m+8)); lab,n=nd.label(fg,np.ones((3,3))); sz=nd.sum(fg,lab,range(1,n+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>nho])
    a[...,1]=np.minimum(g,m+10); return np.dstack([a,fg*255]).astype(np.uint8)
def box(a): m=a[...,3]>0; y=np.where(m.any(1))[0]; x=np.where(m.any(0))[0]; return x[0],y[0],x[-1]+1,y[-1]+1
def crop(a): x0,y0,x1,y1=box(a); return Image.fromarray(a[y0:y1,x0:x1],'RGBA')
def save(im,n,h):
    a=np.array(im).astype(np.float32); al=a[...,3:]/255; p=Image.fromarray(np.dstack([a[...,:3]*al,a[...,3]]).astype(np.uint8),'RGBA')
    if im.height!=h: p=p.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    b=np.array(p).astype(np.float32); k=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/k,0,255); b[...,3]=np.where(b[...,3]>120,255,0); im=Image.fromarray(b.astype(np.uint8),'RGBA'); im.save(O+n+'.png',optimize=True); print(n,im.size); return im
# hai căn lều: canh theo tâm cửa, cùng cỡ khung
K=key(Image.open(O+'_khung.png'),nho=30); L=key(Image.open(O+'_leu.png'),bong=26)
bk,bl=box(K),box(L); print(bk,bl); y0,y1=min(bk[1],bl[1]),max(bk[3],bl[3]); R=max(311-bk[0],bk[2]-311,290-bl[0],bl[2]-290)+1
for a,c,n in((K,311,'khung'),(L,290,'leu')):
    p=np.zeros((y1-y0,2*R,4),np.uint8); xa=max(0,c-R); xb=min(600,c+R); p[:,xa-(c-R):xb-(c-R)]=a[y0:y1,xa:xb]; save(Image.fromarray(p,'RGBA'),n,300)
N=key(Image.open(O+'_nguoi.png'),bong=18); D=key(Image.open(O+'_de.png'),bong=18)
s=N[292:,330:460]; r,g,b=[s[...,i].astype(int) for i in range(3)]; do=(r>g+35)&(r>b+35); w=np.clip(200+(r-r.max())*0.15,150,215).astype(np.uint8)   # sọc đỏ trên giày -> trắng xám
for i in range(3): s[...,i]=np.where(do,w,s[...,i])
save(crop(N[:,90:230]),'tuya',220); save(crop(N[:,300:460]),'ban',220); save(crop(D[:,250:]),'de',150)
def nen(im,o): w,h=im.size; im.crop((2,1,w-2,h-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)).save(O+o)
a=np.array(Image.open(O+'_steppe.png').convert('RGB')); a[316:326,0:40]=a[316:326,60:100]; a[312:332,518:566]=a[312:332,440:488]   # hai cụm hoa trắng trông như chữ
nen(Image.fromarray(a),'steppe.png')
a=np.array(Image.open(O+'_trong.png').convert('RGB')); r,g,b=[a[...,i].astype(int) for i in range(3)]; H=np.arange(337)[:,None]   # trời lọt giữa các thanh mái -> vải nỉ
sky=(b>r-6)&(b>g+18)&(H<115); inner=np.zeros_like(sky); inner[0:16,232:372]=1; v=np.clip((r*.3+g*.3+b*.4)*0.75+34,40,150); felt=np.dstack([v*1.12,v*0.98,v*0.8]).clip(0,255).astype(np.uint8); m=sky&~inner; a[m]=felt[m]
nen(Image.fromarray(a),'trong.png')
s=Image.new('RGB',(1500,780),(210,190,230)); x=0
for n in('khung','leu','tuya','ban','de'): i=Image.open(O+n+'.png'); s.paste(i,(x,0),i); x+=i.width+10
s.paste(Image.open(O+'steppe.png'),(0,400)); s.paste(Image.open(O+'trong.png'),(660,400)); s.save('/tmp/prep50.png')
