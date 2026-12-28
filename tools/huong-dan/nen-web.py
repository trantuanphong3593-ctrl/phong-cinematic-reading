# nén ảnh hướng dẫn cho web: img/ (máy tính, bản cũ) + web/ (chụp mới, -m = điện thoại) -> huong-dan/img/*.webp
from PIL import Image,ImageOps
import os,glob
O='/home/claude/phong-cinematic-reading/huong-dan/img/'
def sv(im,n,w,q=80):
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,method=6)
A='a1 a2 a3 a4 a5 a6 b1 b2 b3 c1 c2 c3 c4 c5 d1 e1 e2 e4 f1 f2 f3 f4 f5 h1'.split()
for n in A:
    f=f'web/{n}.png' if os.path.exists(f'web/{n}.png') else f'img/{n}.png'
    im=Image.open(f).convert('RGB'); sv(im,n,900 if n in('c3','c4','f2') else 1400)
    sv(Image.open(f'web/{n}-m.png').convert('RGB'),n+'-m',780)
T={'t1':('web/a1',.03,.3,.62,.8),'t2':('web/a4',0,.35,.95,1),'t3':('img/b1',.12,0,.88,.72),'t4':('img/b2',0,.28,1,1),'t5':('img/c1',.02,.0,1,.95),'t6':('img/c3',.0,.3,1,.88),'t7':('img/d1',0,0,1,.75),'t8':('img/e1',.05,.0,.95,.85),'t9':('img/e4',0,0,1,.62),'t10':('img/f1',.05,.08,.98,.75),'t11':('img/f4',.02,.18,.98,.8),'t12':('img/h1',.15,.12,.85,1)}
for k,(n,a,b,c,d) in T.items():
    im=Image.open(n+'.png').convert('RGB'); W,H=im.size; im=im.crop((int(a*W),int(b*H),int(c*W),int(d*H))); sv(ImageOps.fit(im,(480,270),Image.LANCZOS,centering=(.3 if k=='t1' else .5,.3)),k,480)
