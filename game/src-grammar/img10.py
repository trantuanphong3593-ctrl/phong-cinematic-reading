# Ảnh bài Reported Speech Yes/No (2/1/2027): 3 nhân vật thầy gửi (Gemini), phong cảnh + đạo cụ vẽ bằng Canva (raw10/). python3 img10.py
import numpy as np, os
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
T='src/topics/report/'
def nen(k,out):   # 4 mảnh 600x337 -> 640x360
    im=Image.new('RGB',(1200,678)); [im.paste(Image.open(f'raw10/{k}{i}.png').convert('RGB').resize((600,339),Image.LANCZOS),(600*(i%2),339*(i//2))) for i in range(4)]
    im=im.crop((3,2,1197,674)); im.save(f'raw10/{k}.png'); im.resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,40,2)).save(T+out+'.webp',quality=88,method=6); return im
def tach(a):   # nền hồng cánh sen #FF00FF -> trong suốt, khử ám hồng ở viền
    a=np.asarray(a.convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; hong=np.minimum(r,b)-g; sao=(r>225)&(b>225)&(hong>60)   # sao = dấu lấp lánh Gemini ở góc
    al=1-np.clip((hong-70)/120,0,1); al[sao]=0; al=np.where(hong<70,1,al); nen=np.array([255.,0,255.]); q=np.maximum(al,.2)[...,None]; c=np.where(al[...,None]<1,(a-(1-q)*nen)/q,a)
    gan=nd.binary_dilation(al<.5,iterations=5); m=np.minimum(c[...,0],c[...,2])-c[...,1]; f=np.where(gan,np.clip(m,0,None),0); c[...,0]-=f*.55; c[...,2]-=f*.95   # viền đỏ tím -> nâu sẫm
    return Image.fromarray(np.dstack([c.clip(0,255),al*255]).round().astype(np.uint8),'RGBA')
def mot(im):   # giữ đúng 1 nhân vật (mảng lớn nhất)
    a=np.array(im); l,n=nd.label(a[...,3]>90); s=nd.sum(np.ones(l.shape),l,range(1,n+1)); k=1+int(np.argmax(s)); near=nd.binary_dilation(l==k,iterations=3); a[~near,3]=0; r=Image.fromarray(a,'RGBA'); return r.crop(r.getchannel('A').point(lambda v:255*(v>90)).getbbox())
def thu(s,w,h):
    q=np.array(s).astype(np.float32); al=q[...,3:]/255; q=np.concatenate([q[...,:3]*al,q[...,3:]],2); b=np.array(Image.fromarray(q.round().astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); return Image.fromarray(b.astype(np.uint8),'RGBA')
def dai(L,cao,out):   # mọi dáng cùng tỉ lệ, chân cùng mặt đất
    k=cao/L[0].height; L=[thu(s,round(s.width*k),round(s.height*k)) for s in L]; w=max(s.width for s in L)+4; w+=w%2; h=max(s.height for s in L); h+=h%2; im=Image.new('RGBA',(w*len(L),h)); [im.paste(s,(w*i+(w-s.width)//2,h-s.height)) for i,s in enumerate(L)]
    im.quantize(256,method=Image.Quantize.FASTOCTREE).save(T+out+'.png',optimize=True); print(out,im.size,w,os.path.getsize(T+out+'.png')//1024,'KB')
def micro(s,mic,x,y,h,goc):   # cầm micro: thân micro nằm sau nắm tay
    m=thu(mic,round(mic.width*h/mic.height),h).rotate(goc,expand=True,resample=Image.BICUBIC); p=300; c=Image.new('RGBA',(s.width+2*p,s.height+p)); c.alpha_composite(m,(p+x-m.width//2,p+y-m.height)); c.alpha_composite(s,(p,p)); return c.crop(c.getbbox())
if __name__=='__main__':
    for k,o in(('bay','bay'),('nui','mountain'),('hang','cave')): nen(k,o)
    U='/mnt/user-data/uploads/'; P,G=[Image.open(U+f) for f in('229f77dc-image.png','08e30a52-image.png')]
    c=lambda im,b:mot(tach(im.crop((b[0]-14,b[1]-14,b[2]+14,b[3]+14))))
    phuc=[c(P,b) for b in((80,251,519,1350),(1104,250,1608,1349),(1685,254,2064,1351),(538,251,1078,1352),(2121,255,2617,1345))]
    bang=[c(G,b) for b in((138,69,488,736),(1170,77,1536,734),(1691,84,1986,736),(648,78,1021,736),(2189,84,2546,732))]
    nhi=[c(G,b) for b in((146,798,479,1464),(1174,798,1489,1463),(1701,825,1983,1464),(660,798,1014,1464),(2198,822,2543,1460))]
    dc=Image.open('raw10/docu.png').convert('RGB').crop((2,2,598,335)); 
    def tach2(im):
        a=np.asarray(im).astype(float); nb=np.median(a[:8].reshape(-1,3),0); d=np.sqrt(((a-nb)**2).sum(2)); al=np.clip((d-35)/70,0,1); q=np.maximum(al,.25)[...,None]; z=np.where(al[...,None]<1,(a-(1-q)*nb)/q,a); return Image.fromarray(np.dstack([z.clip(0,255),al*255]).round().astype(np.uint8),'RGBA')
    D=tach2(dc); cam,mic,so=[mot(D.crop(b)) for b in((20,50,215,280),(245,65,340,265),(375,90,580,240))]
    nhi[1]=micro(nhi[1],mic,34,150,175,8)
    dai(nhi,184,'nhi'); dai(bang,184,'bang'); dai(phuc,190,'phuc')
    for n,s,h in(('cam',cam,150),('mic',mic,60),('so',so,60)): thu(s,round(s.width*h/s.height),h).quantize(128,method=Image.Quantize.FASTOCTREE).save(T+n+'.png',optimize=True)
    # 4 tranh thẻ + ảnh bìa, ghép từ nhân vật gốc độ phân giải cao
    V=Image.open(U+'da7da044-image.png'); vb=[c(V,b) for b in((391,196,934,1368),(1066,185,1561,1368),(1672,178,2260,1368))]   # Băng, Nhi giơ 2 ngón; Phúc vẫy tay
    lat=lambda s:s.transpose(Image.FLIP_LEFT_RIGHT)
    from PIL import ImageFont; F=lambda z:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',z)
    def canh(bg,ds,hoi=None,w=1120):
        h=w*9//16; im=Image.open(f'raw10/{bg}.png').convert('RGB').resize((w,h),Image.LANCZOS).convert('RGBA')
        for s,x,y,cao in ds:
            sw=round(s.width*cao/s.height); sh=Image.new('RGBA',im.size); ImageDraw.Draw(sh).ellipse((x-sw*.34,y-12,x+sw*.34,y+10),fill=(10,6,20,100)); im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(4))); im.alpha_composite(thu(s,sw,cao),(round(x-sw/2),y-cao))
        if hoi:
            t,x,y=hoi; d=ImageDraw.Draw(im); l=d.textlength(t,font=F(40)); d.rectangle((x-l/2-26,y-36,x+l/2+26,y+36),fill='#14235c'); d.rectangle((x-l/2-20,y-30,x+l/2+20,y+30),fill='#fff'); [d.rectangle((x-18+6*i,y+30+6*i,x+6-2*i,y+38+6*i),fill='#14235c' if i==3 else '#fff') for i in range(3)]; d.text((x,y),t,font=F(40),fill='#14235c',anchor='mm')
        return im.convert('RGB')
    luu=lambda im,o,w=560:im.resize((w,w*9//16),Image.LANCZOS).save(o,quality=86,method=6)
    dcam=lambda x,y,h:(cam,x,y,h)
    luu(canh('bay',[(bang[3],380,606,430),(nhi[2],720,606,430),dcam(970,600,300)],('if … ?',400,112)),T+'p1.webp')
    luu(canh('nui',[(phuc[3],700,606,440),(nhi[2],420,606,430)],('if … ?',700,104)),T+'p2.webp')
    luu(canh('hang',[(phuc[3],700,606,440),(bang[0],430,606,430)],('whether … ?',700,104)),T+'p3.webp')
    luu(canh('bay',[(bang[1],330,600,420),(phuc[1],800,600,435),(nhi[0],560,612,430),dcam(1000,600,270)]),T+'p4.webp')
    luu(canh('bay',[(vb[0],610,616,470),(vb[2],968,616,480),(vb[1],790,622,475)]),'../../grammar/reported-questions.webp',640)
