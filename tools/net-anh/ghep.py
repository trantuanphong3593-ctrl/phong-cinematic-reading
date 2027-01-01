from lam import *
from PIL import ImageFilter
B='/tmp/claude-tool-results/9aca5492-75a6-5e0a-94e0-fe196a7c0e82/mcp-Canva-blob-'
def sv(im,p,q=86,**k): im.save(G+p,quality=q,method=6,**k); print(p,im.size,os.path.getsize(G+p)//1024,'KB')
o=lambda n:Image.open(B+n).convert('RGB')
hall=o('1798803645549-197sxk-b9e82b2a.png'); bowl=o('1798803663918-k7s30q-28ad5f11.png'); print(hall.size,bowl.size)
def bg(im): w,h=im.size; n=net(im); return n.resize((640,round(640*h/w)),Image.LANCZOS).crop((0,0,640,360)) if h*640/w>=360 else n.resize((640,360),Image.LANCZOS)
sv(bg(hall),'src-heritage/img/hall.webp'); sv(bg(bowl),'src-bunbo/img/tobun.webp')
lon=o('1798803638686-31ff0e-520e4ae1.png').crop((118,6,562,334)); shi=o('1798803640919-zsulq7-e2478017.png').crop((70,8,512,334)); cin=o('1798803643421-hv6gkt-edc7abd2.png').crop((30,6,470,331))
for n,im in(('khung1',lon),('khung2',shi),('khung3',cin)): sv(net(im).resize((252,186),Image.LANCZOS),f'src-chaplin/img/{n}.webp',88)
# món ăn: tách nền tím
A=o('1798803666382-vzhbs9-ed1c467d.png'); C=o('1798803668812-bxwux2-d236dd01.png')
def cut(im,box,w,p):
    n=np.asarray(net(im.crop(box))).astype(float); bgc=np.median(n[:6].reshape(-1,3),axis=0); d=np.abs(n-bgc).sum(2)
    a=np.clip((d-60)/90,0,1); a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))).astype(float)/255
    pur=np.clip((np.minimum(n[...,0],n[...,2])-n[...,1])/120,0,1)*(a<.98); n[...,0]-=pur*60; n[...,2]-=pur*90
    r=Image.fromarray(np.dstack([n.clip(0,255),a*255]).round().astype(np.uint8),'RGBA'); r=r.crop(r.getchannel('A').point(lambda v:255*(v>40)).getbbox()); r=r.resize((w,round(r.height*w/r.width)),Image.LANCZOS); sv(r,p,88,exact=False)
cut(A,(15,45,195,190),120,'src-bunbo/img/duoi.webp'); cut(A,(212,40,380,190),110,'src-bunbo/img/gio.webp'); cut(A,(405,38,585,192),120,'src-bunbo/img/rau.webp')
cut(C,(10,180,196,275),200,'src-pho/img/thitbo.webp'); cut(C,(203,178,385,275),200,'src-pho/img/thitga.webp'); cut(C,(388,195,595,258),170,'src-pho/img/dao.webp')
M=o('1798803653532-f6eupm-5c82de34.png'); print(M.size); m=net(M); w,h=m.size; m.save('/tmp/mau.png')
