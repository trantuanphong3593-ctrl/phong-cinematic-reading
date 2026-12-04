import numpy as np, sys
from PIL import Image
from scipy import ndimage
sys.path.insert(0,'/home/claude/phong-cinematic-reading/tools')
D='/home/claude/factimg/'  # thư mục chứa *_raw.png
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


# ---- Bài 9 Food Facts: field/market từ Gemini (chat "Tay Village Pixel Art"); đồ ăn từ Canva (nền magenta, nhiều món 1 ảnh) ----
# Bản đồ Việt Nam ở màn tiêu đề GIỮ tranh pixel vẽ từ dữ liệu Natural Earth (có Hoàng Sa, Trường Sa) — không dùng ảnh AI.
if __name__=='__main__':
    from scipy import ndimage
    for n in ['field','market']:
        im=content(D+n+'_raw.png'); w,h=im.size
        if h>450: im=im.crop((0,h-450,800,h))
        im.resize((320,180),Image.LANCZOS).save(D+'out/'+n+'.png',optimize=True)
    for n,names in [('rec',['rice','trophy','cup']),('nem',['nem']),('sweet',['chung','gai','che'])]:
        ps=[q for q in pieces(keyed(n)) if q[2].size[0]*q[2].size[1]>300]
        for (x,y,p),nm in zip(ps,names): save(p,nm,min(80,p.size[1]))
    im=keyed('noodle'); cuts=[0,45,98,146,198]   # 4 tô dính nhau: cắt theo cột trống
    for i,nm in enumerate(['pho','bun','mien','banhda']): save(im.crop((cuts[i],0,cuts[i+1],im.size[1])),nm,46)
    for n in ['rice','trophy','cup','nem','chung','gai','che','pho','bun','mien','banhda']:   # bỏ viền tím của nền magenta
        a=np.array(Image.open(D+'out/'+n+'.png').convert('RGBA')).astype(int); al=a[...,3]>0
        edge=al&~ndimage.binary_erosion(al,iterations=3); mg=(a[...,0]>a[...,1]+25)&(a[...,2]>a[...,1]+25)
        a[...,3]=np.where(mg&edge,0,a[...,3]); Image.fromarray(a.astype('uint8')).save(D+'out/'+n+'.png',optimize=True)
    def combo(names,out,h):
        ims=[Image.open(D+'out/'+n+'.png').convert('RGBA') for n in names]; k=[0.85 if n in ('rice','chung','gai') else 1 for n in names]
        ims=[im.resize((round(im.size[0]*h/im.size[1]*q),round(h*q)),Image.LANCZOS) for im,q in zip(ims,k)]
        c=Image.new('RGBA',(sum(i.size[0] for i in ims)+6*(len(ims)-1),h),(0,0,0,0)); x=0
        for i in ims: c.alpha_composite(i,(x,h-i.size[1])); x+=i.size[0]+6
        c.save(D+'out/'+out+'.png',optimize=True)
    combo(['rice','trophy','cup'],'record',66); combo(['chung','gai','che'],'sweet',60)
