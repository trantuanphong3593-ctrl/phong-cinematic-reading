# python3 boss-img.py <ảnh Canva> <tên> [m|g] : tách 2 dáng trùm, xóa nền magenta / xanh → bando/img/boss-<tên>.png
import sys, numpy as np
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA'); a=np.array(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
if sys.argv[3]=='m': bg=(r>130)&(b>130)&(r-g>50)&(b-g>50); edge=(~bg)&(r>g+25)&(b>g+25)
else: bg=(g>150)&(g-r>55)&(g-b>40); edge=(~bg)&(g>r+15)&(g>b+15)
a[bg]=0
if sys.argv[3]=='m': m=np.minimum(a[...,0],a[...,2]); a[edge,0]=(a[edge,1]+20); a[edge,2]=a[edge,1]
else: a[edge,1]=np.maximum(a[edge,0],a[edge,2])
a[~bg,3]=255; o=Image.fromarray(a.clip(0,255).astype('uint8')); w=im.width//2; H=[]
for x in (0,w): c=o.crop((x,0,x+w,im.height)); H.append(c.crop(c.getbbox()))
W=max(h.width for h in H)+2; T=max(h.height for h in H)+2; S=Image.new('RGBA',(W*2,T))
for i,h in enumerate(H): S.paste(h,(i*W+(W-h.width)//2,T-h.height-1))
S.save(f'/home/claude/phuquoc/bando/img/boss-{sys.argv[2]}.png'); B=Image.new('RGBA',S.size,(40,60,100,255)); B.alpha_composite(S); B.resize((S.width*4,S.height*4),0).save('/tmp/t6/boss.png'); print(W,T)
