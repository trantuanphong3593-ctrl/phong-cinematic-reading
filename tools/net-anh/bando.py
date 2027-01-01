# Bản đồ nhìn từ trên của bài Lost in Hoi An: dán mái ngói, lát đá, vườn cây (Canva) lên đúng toạ độ đường cũ
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
import random
m=Image.open('/tmp/mau.png').convert('RGB'); w,h=m.size; cw,ch=w/3,h/2
t=lambda i,j,b=6:m.crop((round(i*cw)+b,round(j*ch)+b,round((i+1)*cw)-b,round((j+1)*ch)-b))
mai1,mai2,san=t(0,0),t(1,0),t(2,0); da,vuon,nuoc=t(0,1),t(1,1),t(2,1); K=2
OUT='/home/claude/phong-cinematic-reading/game/src-hoian/src/img/'
def lat(tx,W,H,s):
    tx=tx.resize((round(tx.width*s),round(tx.height*s)),Image.LANCZOS); o=Image.new('RGB',(W,H))
    for j,y in enumerate(range(0,H,tx.height)):
        for i,x in enumerate(range(0,W,tx.width)): o.paste(tx.transpose(Image.FLIP_LEFT_RIGHT) if i%2 else tx,(x,y)) if j%2==0 else o.paste((tx.transpose(Image.FLIP_LEFT_RIGHT) if i%2 else tx).transpose(Image.FLIP_TOP_BOTTOM),(x,y))
    return o
def nha(o,x,y,w,h,rng):  # một khối nhà: chia thành từng mái có khe và bóng đổ
    x,y,w,h=[v*K for v in(x,y,w,h)]; ngang=w>=h; L=w if ngang else h; D=h if ngang else w; n=max(1,round(L/78)); c=[round(L*i/n) for i in range(n+1)]
    hang=max(1,round(D/84)); r=[round(D*i/hang) for i in range(hang+1)]
    for i in range(n):
        for j in range(hang):
            a,b,e,f=c[i],r[j],c[i+1],r[j+1]; W,H=(e-a,f-b) if ngang else (f-b,e-a); X,Y=(x+a,y+b) if ngang else (x+b,y+a)
            g=rng.random(); tx=san if g<.2 and W>50 and H>50 else (mai1 if g<.6 else mai2)
            if tx is not san and rng.random()<.5: tx=tx.transpose(Image.FLIP_LEFT_RIGHT)
            im=ImageEnhance.Brightness(tx.resize((max(1,W-4),max(1,H-4)),Image.LANCZOS)).enhance(.92+rng.random()*.22)
            d=ImageDraw.Draw(o); d.rectangle((X,Y,X+W-1,Y+H-1),fill='#3a1c0e'); o.paste(im,(X+2,Y+2)); d.line((X+2,Y+2,X+W-4,Y+2),fill='#e59a5c')
def duong(o,rs):
    mk=Image.new('L',o.size,0); d=ImageDraw.Draw(mk)
    for x,y,w,h in rs: d.rectangle((x*K,y*K,(x+w)*K-1,(y+h)*K-1),fill=255)
    sh=mk.filter(ImageFilter.MaxFilter(7)); o.paste('#6e5234',(0,0),sh)
    o.paste(ImageEnhance.Brightness(lat(da,*o.size,.62)).enhance(1.08),(0,0),mk)
    vien=Image.composite(Image.new('L',o.size,90),Image.new('L',o.size,0),mk); inn=mk.filter(ImageFilter.MinFilter(9)); vien.paste(0,(0,0),inn); o.paste('#5a3a1c',(0,0),vien.filter(ImageFilter.GaussianBlur(1.5)))
def cay(o,pts,rng):
    for x,y,r in pts:
        x*=K;y*=K;r*=K; b=vuon.crop((10+rng.randrange(60),rng.randrange(20,50),10+rng.randrange(61,70)+20,110)) if 0 else None
# 1. Bản đồ bị lạc
rng=random.Random(5); o=lat(vuon,640,360,.8)
for b in [(0,0,140,38),(184,0,136,38),(0,100,140,80),(184,100,136,80),(0,62,40,6),(184,38,136,30)]: nha(o,*b,rng)
duong(o,[(0,70,320,26),(152,96,16,84),(152,0,16,0.5),(152,38,16,32),(48,42,120,16)])
d=ImageDraw.Draw(o)
for x in range(4,320,16):
    if not 148<=x<=168: d.rectangle((x*K,82*K,(x+8)*K-1,84*K-1),fill='#fff8e0')
for y in range(72,95,4): d.rectangle((152*K,y*K,168*K-1,(y+2)*K-1),fill='#fffdf2')
d.rectangle((38*K,36*K,48*K-1,64*K-1),fill='#3c1408')   # tường gạch ngõ cụt
for j,y in enumerate(range(37*K,63*K,6)):
    for x in range(39*K-(5 if j%2 else 0),47*K,10): d.rectangle((max(39*K,x),y,min(47*K-1,x+8),y+4),fill=('#b04a30','#9c3c26','#c05a3a')[(x+j)%3])
o.save(OUT+'bando1.webp',quality=84,method=6); o.save('/tmp/b1.png')
# 2. Bản đồ hỏi đường (khung bản đồ rộng 236)
rng=random.Random(11); o=lat(vuon,472,360,.8)
for b in [(0,0,58,50),(94,0,86,50),(0,70,180,40),(0,130,180,50),(206,0,30,180)]: nha(o,*b,rng)
duong(o,[(180,0,16,180),(10,52,186,16),(10,112,186,16),(68,22,16,46)])
big=san.resize((72,50),Image.LANCZOS); d=ImageDraw.Draw(o); d.rectangle((57*K,0,95*K,24*K),fill='#2a1206'); d.rectangle((58*K,0,94*K-1,23*K-1),fill='#ffd873'); o.paste(big.resize((68,44),Image.LANCZOS),(59*K,1)); 
o.save(OUT+'bando2.webp',quality=84,method=6); o.save('/tmp/b2.png')
import os; print([os.path.getsize(OUT+f)//1024 for f in('bando1.webp','bando2.webp')])
v=Image.new('RGB',(1130,760),'#333'); v.paste(Image.open('/tmp/b1.png'),(0,0)); v.paste(Image.open('/tmp/b2.png'),(650,0)); s=Image.open('/tmp/v.png').crop((0,0,1300,400)); v.paste(s.resize((1130,348)),(0,370)); v.save('/tmp/v2.png')
