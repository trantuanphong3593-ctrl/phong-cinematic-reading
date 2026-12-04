import numpy as np, sys
from PIL import Image
from scipy import ndimage
sys.path.insert(0,'/home/claude/phong-cinematic-reading/tools')
D='/home/claude/laiimg/'
def content(p):
    a=np.array(Image.open(p).convert('RGB')).astype(int)
    rows=np.where(a.sum(2).max(1)>30)[0]; cols=np.where(a.sum(2).max(0)>30)[0]
    a=a[rows.min():rows.max()+1, cols.min():cols.max()+1][:-3]
    return Image.fromarray(a.astype('uint8'))
def bg(name, out, marks=()):
    im=content(D+name+'_raw.png'); w,h=im.size; print(name,w,h)
    for (x0,y0,x1,y1) in marks:  # fill mark from the patch to its left
        bw=x1-x0; im.paste(im.crop((x0-bw,y0,x0,y1)),(x0,y0))
    r=16/9
    if w/h>r: nw=int(h*r); im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
    else: nh=int(w/r); im=im.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
    im.save(D+'out/'+out+'_full.png')
    im.resize((320,180),Image.LANCZOS).save(D+'out/'+out+'.png',optimize=True)
def keyed(name, ignore=()):
    im=content(D+name+'_raw.png'); a=np.array(im.convert('RGBA')).astype(int); h,w=a.shape[:2]
    bgc=np.median(a[5:40,5:40,:3].reshape(-1,3),0); print(name,'bg',bgc)
    d=np.sqrt(((a[...,:3]-bgc)**2).sum(-1)); near=d<90
    lab,n=ndimage.label(near); sizes=ndimage.sum(near,lab,range(1,n+1))
    mask=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>40])
    for (x0,y0,x1,y1) in ignore: mask[y0:y1,x0:x1]=True
    a[...,3]=np.where(mask,0,255)
    edge=ndimage.binary_dilation(mask,iterations=1)&~mask
    a[...,3]=np.where(edge&(d<150),110,a[...,3])
    if bgc[1]>200 and bgc[0]<100:  # green spill
        sp=edge&(a[...,1]>np.maximum(a[...,0],a[...,2])+10); a[...,1]=np.where(sp,np.maximum(a[...,0],a[...,2]),a[...,1])
    else:  # magenta spill
        sp=edge&(np.minimum(a[...,0],a[...,2])>a[...,1]+30); m=a[...,1]; a[...,0]=np.where(sp,np.minimum(a[...,0],m+40),a[...,0]); a[...,2]=np.where(sp,np.minimum(a[...,2],m+40),a[...,2])
    return Image.fromarray(a.astype('uint8'),'RGBA')
def pieces(im, minw=10):
    al=np.array(im.getchannel('A'))>200
    lab,n=ndimage.label(ndimage.binary_dilation(al,iterations=4))
    objs=ndimage.find_objects(lab); out=[]
    for i,s in enumerate(objs):
        if (s[0].stop-s[0].start)<20 or (s[1].stop-s[1].start)<20: continue
        piece=np.array(im)[s].copy(); piece[...,3]=np.where(lab[s]==i+1,piece[...,3],0)
        out.append((s[1].start,s[0].start,Image.fromarray(piece)))
    return sorted(out,key=lambda t:(t[0]))
def tight(im):
    al=np.array(im.getchannel('A')); cols=np.where((al>200).sum(0)>0)[0]; rows=np.where((al>200).sum(1)>0)[0]
    return im.crop((cols.min(),rows.min(),cols.max()+1,rows.max()+1))
def save(im,out,height):
    im=tight(im); w=round(height*im.size[0]/im.size[1]); im.resize((w,height),Image.LANCZOS).save(D+'out/'+out+'.png',optimize=True); print(out,w,height)


bg('village','village'); bg('house','house',[(712,358,750,394)])
ch=keyed('chars',[(716,356,746,388)]); ps=pieces(ch); print([(x,y,p.size) for x,y,p in ps])
for (x,y,p),nm in zip(ps,['lai','tom','laiplay']): save(p,nm,150)
ob=keyed('objs',[(700,350,760,400)]); ps=pieces(ob); print([(x,y,p.size) for x,y,p in ps])
for (x,y,p),nm,hh in zip(ps,['dantinh','rice','dancers','brochure'],[110,70,70,70]): save(p,nm,hh)
# 4/12 trưa: Lai là bạn nam (giáo viên xác nhận) — vẽ lại 2 tư thế
ch=keyed('boy',[(712,356,748,392)]); ps=pieces(ch)
for (x,y,p),nm in zip(ps,['lai','laiplay']): save(p,nm,150)
