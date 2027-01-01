# Nền các trò chơi (game/nen/*.webp), dựng từ ảnh Canva: MAHfZFvc8xo vũ trụ, MAHfZA8BVEo biển, MAHfZCkVmWg vườn, MAHfZBGHlzw câu cá, MAHfZIe1iOQ cây cỏ
src=open('/home/claude/net/ghep.py').read(); exec(src[:src.index('hall=o(')]); exec(src[src.index('def cut'):src.index('cut(A,(15')])
import random
from PIL import ImageDraw,ImageChops,ImageEnhance
os.makedirs(G+'nen',exist_ok=True)
def bg(im): w,h=im.size; return net(im).resize((640,round(640*h/w)),Image.LANCZOS).crop((0,0,640,360)) if h*640/w>=359 else net(im).resize((640,360),Image.LANCZOS)
sv(bg(o('1798805221920-fm0pi2-6ce024b5.png')),'nen/vutru.webp',84)
b=bg(o('1798805225101-i0m4su-a72e4300.png')); t=Image.new('RGB',(640,720)); t.paste(b,(0,0)); t.paste(b.transpose(Image.FLIP_TOP_BOTTOM),(0,360)); sv(t,'nen/bien.webp',80)
v=bg(o('1798805227509-5rnqmr-4ff3f521.png')); sv(v,'nen/vuon.webp',82)
c=net(o('1798805229803-5a7v8s-39e15f8e.png')); W,H=c.size; t=Image.new('RGB',(640,360)); t.paste(c.crop((0,0,W,304)).resize((640,196),Image.LANCZOS),(0,0)); t.paste(c.crop((0,304,W,H)).resize((640,164),Image.LANCZOS),(0,196)); sv(t,'nen/cauca.webp',84)
S=o('1798805232074-fqo92m-e6bbc391.png'); os.makedirs('/tmp/sp',exist_ok=True)
for n,x,w in(('cay',(315,20,430,142),60),('thong',(460,20,572,142),52),('da',(25,162,140,270),40),('bui',(170,162,282,270),40),('hoa',(314,162,424,270),40),('may',(458,162,574,270),150)):
    cut(S,x,w,'nen/'+n+'.webp')
    if n!='may': os.replace(G+f'nen/{n}.webp',f'/tmp/sp/{n}.webp')
# may: làm mờ nhẹ cho giống mây thật
m=Image.open(G+'nen/may.webp').convert('RGBA'); m=m.resize((150,75),Image.LANCZOS); a=m.getchannel('A').point(lambda z:int(z*.86)); m.putalpha(a); m.save(G+'nen/may.webp',quality=86,method=6)
co=v.crop((110,60,560,330))
def lat(tx,W,H):
    r=Image.new('RGB',(W,H))
    for j,y in enumerate(range(0,H,tx.height)):
        for i,x in enumerate(range(0,W,tx.width)):
            q=tx.transpose(Image.FLIP_LEFT_RIGHT) if i%2 else tx; r.paste(q.transpose(Image.FLIP_TOP_BOTTOM) if j%2 else q,(x,y))
    return r
# thủ thành
PATH=[[-10,38],[80,38],[80,118],[168,118],[168,46],[250,46],[250,112],[292,112]]; SL=[[40,70],[120,88],[122,150],[205,84],[210,18],[212,148],[124,52],[40,152],[282,80],[292,30]]
g=ImageEnhance.Brightness(ImageEnhance.Color(lat(co,640,360)).enhance(.9)).enhance(.94); dat=S.crop((192,50,262,118)); dat=lat(dat.resize((110,106),Image.LANCZOS),640,360)
def duong(w,mo=0):
    k=Image.new('L',(1280,720),0); d=ImageDraw.Draw(k); P=[(x*4,y*4) for x,y in PATH]; d.line(P,fill=255,width=w*4,joint='curve'); [d.ellipse((x-w*2,y-w*2,x+w*2,y+w*2),fill=255) for x,y in P[1:]]; k=k.resize((640,360),Image.LANCZOS); return k.filter(ImageFilter.GaussianBlur(mo)) if mo else k
rng=random.Random(4); nhieu=Image.effect_noise((640,360),60).filter(ImageFilter.GaussianBlur(1.6))
bo=ImageChops.add(duong(18),nhieu.point(lambda z:0)); g.paste('#2f5a1e',(0,0),duong(21,2).point(lambda z:int(z*.55))); g.paste('#6f4a24',(0,0),duong(18)); g.paste(ImageEnhance.Brightness(dat).enhance(1.12),(0,0),duong(15,1))
g.paste('#e6c48c',(0,0),duong(6,4).point(lambda z:int(z*.28)))
def seg(px,py):
    r=1e9
    for (x0,y0),(x1,y1) in zip(PATH,PATH[1:]):
        dx,dy=x1-x0,y1-y0; u=max(0,min(1,((px-x0)*dx+(py-y0)*dy)/(dx*dx+dy*dy))); r=min(r,((px-x0-u*dx)**2+(py-y0-u*dy)**2)**.5)
    return r
ds=[]
for n,sl,w,h,kc in(('cay',16,15,18,21),('thong',14,13,17,20),('da',9,8,7,17),('bui',12,8,7,17),('hoa',16,8,7,15)):
    for _ in range(4000):
        if sum(1 for z in ds if z[0]==n)>=sl: break
        x,y=rng.uniform(4,316),rng.uniform(16,178)
        if seg(x,y-h/3)<kc or any(abs(x-a)<w+13 and -14<y-b<h+14 for a,b in SL) or (x>268 and 82<y<140) or any((x-z[1])**2+(y-z[2])**2<(13 if n!='hoa' else 11)**2 for z in ds): continue
        ds.append((n,x,y,w,h))
for n,x,y,w,h in sorted(ds,key=lambda z:z[2]):
    im=Image.open(f'/tmp/sp/{n}.webp').convert('RGBA'); k=rng.uniform(.85,1.1); iw=round(w*2*k); ih=round(iw*im.height/im.width); im=im.resize((iw,ih),Image.LANCZOS)
    s=Image.new('L',(640,360),0); ImageDraw.Draw(s).ellipse((x*2-iw*.42,y*2-5,x*2+iw*.5,y*2+4),fill=90); g.paste('#12260a',(0,0),s.filter(ImageFilter.GaussianBlur(1.5))); g.paste(im,(round(x*2-iw/2),round(y*2-ih)),im)
sv(g,'nen/thuthanh.webp',82); print(len(ds),'cây đá')
# sân cỏ 320x122 (từ y=58), vạch do trò chơi vẽ
t=lat(ImageEnhance.Color(co).enhance(.85),640,244); d=Image.new('L',(640,244),0); q=ImageDraw.Draw(d); y=0;i=0
while y<244:
    hh=int(14+y*.14); 
    if i%2: q.rectangle((0,y,640,y+hh),fill=70)
    y+=hh;i+=1
t.paste('#1c5a1a',(0,0),d); k=Image.new('L',(640,244),0); ImageDraw.Draw(k).rectangle((0,0,640,10),fill=110); t.paste('#123a10',(0,0),k.filter(ImageFilter.GaussianBlur(6))); sv(t,'nen/sanco.webp',80)
# đường chạy 320x110 (từ y=70): cỏ 14, đường 74, cỏ 22
t=lat(ImageEnhance.Color(co).enhance(.85),640,220); n=Image.effect_noise((640,148),46).convert('L'); r=Image.composite(Image.new('RGB',(640,148),'#c4614a'),Image.new('RGB',(640,148),'#a2452f'),n); r=Image.blend(r,Image.new('RGB',(640,148),'#b5523b'),.35)
q=ImageDraw.Draw(r); q.rectangle((0,0,640,1),fill='#7a2f1e'); q.rectangle((0,146,640,148),fill='#7a2f1e'); t.paste(r,(0,28)); k=Image.new('L',(640,220),0); ImageDraw.Draw(k).rectangle((0,0,640,8),fill=120); t.paste('#123a10',(0,0),k.filter(ImageFilter.GaussianBlur(5))); sv(t,'nen/duongchay.webp',80)
# sàn bóng rổ 320x118 (từ y=62)
rng=random.Random(2); t=Image.new('RGB',(640,236)); q=ImageDraw.Draw(t); y=0;j=0
while y<236:
    hh=8+j//4; x=-rng.randrange(120)
    while x<640:
        w=rng.randrange(90,170); e=rng.randrange(-12,13); c0=(206+e,146+e,86+e); q.rectangle((x,y,x+w,y+hh),fill=c0)
        for _ in range(3): yy=y+rng.randrange(1,hh); xx=x+rng.randrange(0,w-20); q.line((xx,yy,xx+rng.randrange(14,60),yy),fill=tuple(z-12 for z in c0))
        q.line((x,y,x,y+hh),fill=(140,88,44)); x+=w
    q.line((0,y,640,y),fill=(168,110,60)); y+=hh;j+=1
k=Image.new('L',(640,236),0); d=ImageDraw.Draw(k); [d.ellipse((x-90,70,x+90,210),fill=60) for x in(120,320,520)]; t.paste('#ffe6b8',(0,0),k.filter(ImageFilter.GaussianBlur(34))); k=Image.new('L',(640,236),0); ImageDraw.Draw(k).rectangle((0,0,640,8),fill=150); t.paste('#3a200c',(0,0),k.filter(ImageFilter.GaussianBlur(6))); sv(t,'nen/sanbong.webp',80)
u=Image.new('RGB',(1940,1100),'#333')
for i,n in enumerate('vutru bien vuon cauca thuthanh sanco duongchay sanbong may'.split()): im=Image.open(G+f'nen/{n}.webp').convert('RGBA').crop((0,0,640,360)); u.paste(im,(i%3*648,i//3*366),im)
u.save('/tmp/nentc.jpg',quality=86)
