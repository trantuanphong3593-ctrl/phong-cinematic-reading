# python3 img.py <ảnh Canva> <tên> <số dáng> <cao px> [file ra] : tách dáng nền xanh → src/img/<tên>.png (dải ngang, ô bằng nhau, chân chạm đáy)
import sys, numpy as np
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA'); n=int(sys.argv[3]); H=int(sys.argv[4]); a=np.array(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
bg=(g-r>22)&(g-b>16); a[bg]=0; e=(~bg)&(g>r+8)&(g>b+8); a[e,1]=np.maximum(a[e,0],a[e,2]); a[~bg,3]=255
o=Image.fromarray(a.clip(0,255).astype('uint8')); w=im.width/n; P=[]
for i in range(n): c=o.crop((int(i*w),0,int((i+1)*w),im.height)); P.append(c.crop(c.getbbox()))
k=H/max(p.height for p in P); P=[p.resize((max(1,round(p.width*k)),max(1,round(p.height*k))),Image.LANCZOS if k<1 else Image.NEAREST) for p in P]
W=max(p.width for p in P)+2; S=Image.new('RGBA',(W*n,H))
for i,p in enumerate(P):
    q=np.array(p); q[...,3]=np.where(q[...,3]>120,255,0); p=Image.fromarray(q); S.paste(p,(i*W+(W-p.width)//2,H-p.height))
S.save(sys.argv[5] if len(sys.argv) > 5 else f'src/img/{sys.argv[2]}.png'); print(sys.argv[2],W,H); B=Image.new('RGBA',S.size,(60,80,140,255)); B.alpha_composite(S); B.resize((S.width*4,S.height*4),0).save(f'/tmp/t6/g-{sys.argv[2]}.png')
