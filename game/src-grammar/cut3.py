# python3 cut3.py ảnh ra.png cao y0 y1 nửa_rộng tâm1 tâm2 tâm3 (toạ độ theo khung 2576 px)
import sys, numpy as np
from PIL import Image
src,out=sys.argv[1:3]; H,y0,y1,hw=map(int,sys.argv[3:7]); cs=list(map(int,sys.argv[7:]))
a=np.array(Image.open(src).convert('RGB')).astype(float); k=a.shape[1]/2576; r,g,b=a[...,0],a[...,1],a[...,2]; al=1-np.clip((g-np.maximum(r,b)-25)/50,0,1); g2=np.minimum(g,np.maximum(r,b)); W=round(hw*2*H/(y1-y0))
o=Image.new('RGBA',(W*len(cs),H))
for i,c in enumerate(cs):
    x0,x1,t,u=[int(v*k) for v in (c-hw,c+hw,y0,y1)]; pad=max(0,-x0); s=slice(t,u),slice(max(0,x0),x1); A=np.pad(al[s],((0,0),(pad,0))); P=np.pad(np.stack([r,g2,b],-1)[s],((0,0),(pad,0),(0,0)))*A[...,None]
    col=A.max(0)>.5; m0=A.shape[1]//2   # gặp khoảng trống ≥ 12 cột thì phần bên ngoài là hình của người bên cạnh, bỏ
    for d in (1,-1):
        p=m0; e=0
        while 0<=p<len(col) and e<12*k: e=0 if col[p] else e+1; p+=d
        if e>=12*k: A[:,(slice(p,None) if d>0 else slice(0,p+1))]=0
    P=P*(A[...,None]>0)
    f=lambda m: np.array(Image.fromarray(m.astype('float32')).resize((W,H),Image.BOX)); q=f(A); c3=np.stack([f(P[...,j])/np.maximum(q,1e-3) for j in range(3)],-1).clip(0,255); o.paste(Image.fromarray(np.dstack([c3,np.where(q>.5,255,0)]).astype('uint8')),(i*W,0))
o.save(out,optimize=True); print(out,W,H)
B=Image.new('RGBA',o.size,(60,80,140,255)); B.alpha_composite(o); B.resize((o.width*4,H*4),0).save('/tmp/t6/g-'+out.split('/')[-1])
