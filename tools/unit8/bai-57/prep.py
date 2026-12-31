"""Ảnh bài 57 (raw/) -> img/. Lớp học, Hiếu, hình nhỏ: Canva. Thầy Phong: dùng lại thầy giáo áo đỏ của Grammar Past Simple (thầy dặn 31/12). Mina, Ben: hero.png của Grammar. python3 prep.py"""
import numpy as np, os, sys, shutil
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/'; O=H+'raw/'; I=H+'img/'
def nen(im,n): im.resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,2)).save(I+n+'.webp',quality=90,method=6); print(n,os.path.getsize(I+n+'.webp')//1024,'KB')
def key(n):   # nền hồng -> trong suốt, khử ám hồng ở viền
    a=np.array(Image.open(O+n).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g; fg=~(m>80); lab,k=nd.label(fg); sz=nd.sum(fg,lab,range(1,k+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>40])
    near=nd.binary_dilation(~fg,iterations=2)&(m>4); a[...,0]=np.where(near,r-m*.9,r); a[...,2]=np.where(near,b-m*.9,b); return Image.fromarray(np.dstack([a.clip(0,255),fg*255]).astype(np.uint8),'RGBA')
def thu(s,w,h):
    q=np.array(s).astype(np.float32); al=q[...,3:]/255; q[...,:3]*=al; b=np.array(Image.fromarray(q.astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); return Image.fromarray(b.astype(np.uint8),'RGBA')
def dai(L,n,cao=None):   # ghép các mảnh thành dải khung bằng nhau, chân thẳng hàng
    w=max(i.width for i in L)+6; h=max(i.height for i in L); im=Image.new('RGBA',(w*len(L),h)); [im.paste(s,(w*k+(w-s.width)//2,h-s.height)) for k,s in enumerate(L)]
    if cao: im=thu(im,round(im.width*cao/h/len(L))*len(L),cao)
    im.save(I+n+'.png',optimize=True); print(n,im.size,os.path.getsize(I+n+'.png')//1024,'KB')
def bang():   # bảng trắng phóng to: tường và dây trang trí lấy từ ảnh lớp học, mặt bảng vẽ bằng mã
    c=Image.open(O+'class.png').convert('RGB'); im=Image.new('RGB',(640,360),(247,225,170)); im.paste(c.crop((112,0,484,37)).resize((640,64),Image.LANCZOS),(0,0)); d=ImageDraw.Draw(im); wall=c.getpixel((455,120)); d.rectangle((0,64,640,292),fill=wall)
    [d.rectangle((0,y,640,y),fill=tuple(int(v*(1-.0007*(y-64))) for v in wall)) for y in range(64,292)]; im.paste(c.crop((180,222,420,337)).resize((640,72),Image.LANCZOS),(0,290)); d.rectangle((0,284,640,291),fill=(150,104,62)); d.rectangle((0,284,640,285),fill=(186,136,86))
    d.rectangle((26,38,622,250),fill=(120,96,60)); d.rectangle((20,30,618,246),fill=(92,102,118)); d.rectangle((22,32,616,244),fill=(178,188,202)); d.rectangle((26,36,612,240),fill=(140,150,166)); d.rectangle((29,39,609,237),fill=(252,253,255))
    for x0,w in((90,46),(160,14),(430,60)):   # vệt sáng chéo rất nhẹ
        d.polygon([(x0+110,39),(x0+110+w,39),(x0+w,237),(x0,237)],fill=(244,248,253))
    d.rectangle((60,246,580,254),fill=(120,130,146)); d.rectangle((60,246,580,248),fill=(196,204,216))
    for x,k in((250,(208,40,46)),(284,(31,99,196)),(318,(31,138,72)),(352,(224,122,16))): d.rectangle((x,239,x+26,246),fill=(30,34,48)); d.rectangle((x+1,240,x+18,245),fill=(250,250,250)); d.rectangle((x+18,240,x+25,245),fill=k)
    d.rectangle((400,236,436,246),fill=(40,44,58)); d.rectangle((400,236,436,239),fill=(90,98,120)); return im
def gkey(n):   # nền hồng Gemini (1211x681) -> trong suốt, xoá dấu sao, khử ám hồng
    im=Image.open(O+n).convert('RGB').crop((0,0,1211,680)); a=np.array(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g; fg=nd.binary_erosion(~(m>88),iterations=1)
    lab,k=nd.label(fg); sz=nd.sum(fg,lab,range(1,k+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>200]); near=nd.binary_dilation(~fg,iterations=3)&(m>8); a[...,0]=np.where(near,r-m*.85,r); a[...,2]=np.where(near,b-m*.85,b)
    return Image.fromarray(np.dstack([a.clip(0,255),fg*255]).astype(np.uint8),'RGBA')
def nhe(n): im=Image.open(I+n+'.png'); im.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+n+'.png',optimize=True); print(n,os.path.getsize(I+n+'.png')//1024,'KB')
def sat(s): return s.crop(s.getbbox())
if __name__=='__main__':   # 31/12 (lần 2): ảnh Gemini, đoạn chat 5aafa474d7a678e4
    os.makedirs(I,exist_ok=True); nen(Image.open(O+'g-class.jpg').convert('RGB').crop((0,0,1211,681)),'class'); nen(Image.open(O+'g-board.png').convert('RGB').crop((40,45,1171,681)),'board')
    k=gkey('g-hieu.png'); d=ImageDraw.Draw(k); [d.ellipse((x-3.4,y-3.4,x+3.4,y+3.4),fill=(92,48,36,255)) for x,y in((125,167),(417,167),(706,184),(993,167))]; u=np.array(k); v=u[545:604,1076:1112]; v[(v[...,3]>0)&(v[...,0]>72)]=(47,62,104,255); k=Image.fromarray(u,'RGBA'); X=[(40,290),(295,600),(645,860),(915,1160)]; L=[sat(k.crop((a,0,b,680))) for a,b in X]; dai([thu(x,round(x.width*1.13),x.height) for x in L],'hieu',210)   # rộng thêm 13%: Hiếu cao và tròn người
    nhe('hieu')
    # thầy đi: đầu nhỏ lại 0.8 cho khớp thầy đứng (teacher.png); khung bước 2 dùng chung đầu nhìn nghiêng 3/4 với khung 1 cho khỏi nháy mặt
    k=gkey('g-walk.png'); N=331; Q=.8; dau=k.crop((60,150,262,N)); D=dau.resize((round(202*Q),round((N-150)*Q)),Image.LANCZOS); cd=round((163-60)*Q)   # cổ ở x=150
    def nguoi(x0,x1,co): s=Image.new('RGBA',(320,440)); th=k.crop((x0,329,x1,600)); s.paste(th,(160-(co-x0),169),th); s.paste(D,(160-cd,170-D.height+5),D); return s
    A=nguoi(40,275,158); B=nguoi(320,470,384); w=k.crop((945,150,1180,600)); dv=w.crop((0,0,170,176)); w.paste((0,0,0,0),(0,0,170,176)); dv=dv.resize((round(170*Q),round(176*Q)),Image.LANCZOS); w.paste(dv,(91-round(91*Q),180-dv.height),dv); top=min(A.getbbox()[1],B.getbbox()[1]); day=max(A.getbbox()[3],B.getbbox()[3])
    q=Image.new('RGBA',(640,day-top)); q.paste(A.crop((0,top,320,day)),(0,0)); q.paste(B.crop((0,top,320,day)),(320,0)); h=190; z=thu(q,round(320*h/q.height)*2,h); z.save(I+'walk.png'); nhe('walk'); print('walk',z.size)
    dai([sat(w)],'viet',190); nhe('viet')
    k=key('icon.png'); w,h=k.size; L=[sat(k.crop((w*c//4,h*r//2,w*(c+1)//4,h*(r+1)//2))) for r in(0,1) for c in range(4)]; k=gkey('g-items.png'); C=[0,310,605,905,1211]; m=lambda c,r:sat(k.crop((C[c],345*r,C[c+1],345+335*r)))
    L[2]=m(2,1); L[7]=m(3,1); L+=[m(0,0),m(1,0),m(2,0),m(3,0)]; L=[thu(s,max(1,round(s.width*min(130/s.height,150/s.width))),max(1,round(s.height*min(130/s.height,150/s.width)))) for s in L]; dai(L,'icon'); nhe('icon')
    for a,b in(('teacher.png','teacher.png'),('hero.png','hero.png')): shutil.copy(O+a,I+b)
