# Bài 3 (12/2026): tách nhân vật Gemini nền xanh. Ảnh gốc *_raw.png (chụp 800x447) trong /home/claude/b3img; ra out/. Dùng: keyed(), pieces(), save(), unstar() (che dấu sao Gemini), sheet().
import numpy as np
from PIL import Image
from scipy import ndimage
def keyed(path):
    im=Image.open(path).convert('RGB'); a=np.array(im).astype(int); h,w=a.shape[:2]
    # mask gemini star bottom-right
    bgc=np.median(a[5:40,5:40].reshape(-1,3),0)
    bx=a[350:405,700:770]; st=(bx[...,1]>190)&(bx[...,0]>100)&(bx[...,2]>100)&(abs(bx[...,0]-bx[...,2])<60)
    bx[st]=bgc; a[350:405,700:770]=bx
    d=np.sqrt(((a-bgc)**2).sum(-1)); near=d<110
    lab,n=ndimage.label(near); sizes=ndimage.sum(near,lab,range(1,n+1))
    mask=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>60])
    al=np.where(mask,0,255)
    edge=ndimage.binary_dilation(mask,iterations=1)&~mask
    al=np.where(edge&(d<170),120,al)
    # despill green
    g=a[...,1]; mx=np.maximum(a[...,0],a[...,2])
    sp=(al>0)&(g>mx+22)
    a[...,1]=np.where(sp,mx+5,g)
    gr=(a[...,1]>170)&(a[...,0]<140)&(a[...,2]<140)&(a[...,1]>mx+60); al=np.where(gr,0,al)
    out=np.dstack([a,al]).astype('uint8')
    return Image.fromarray(out,'RGBA')
def pieces(im, minh=60, dil=3):
    al=np.array(im.getchannel('A'))>150
    lab,n=ndimage.label(ndimage.binary_dilation(al,iterations=dil))
    out=[]
    for i,s in enumerate(ndimage.find_objects(lab)):
        if s is None: continue
        hh=s[0].stop-s[0].start; ww=s[1].stop-s[1].start
        if hh<minh: continue
        c=np.array(im)[s].copy(); c[...,3]=np.where(lab[s]==i+1,c[...,3],0)
        out.append((s[1].start,Image.fromarray(c,'RGBA')))
    out.sort(key=lambda t:t[0]); return [p for _,p in out]
def save(p,path,H):
    w,h=p.size; nw=max(1,round(w*H/h)); p.resize((nw,H),Image.LANCZOS).save(path,optimize=True); return nw

import cv2
def unstar(src,dst,th=30):
    a=np.array(Image.open(src).convert('RGB')); y0,x0=350,705
    L=a[y0:y0+50,x0:x0+55].astype(int).sum(2); med=cv2.medianBlur(a,21)[y0:y0+50,x0:x0+55].astype(int).sum(2)
    m=np.zeros(a.shape[:2],np.uint8); m[y0:y0+50,x0:x0+55]=((L-med)>th).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((5,5),np.uint8))
    Image.fromarray(cv2.inpaint(a[...,::-1].copy(),m,6,cv2.INPAINT_TELEA)[...,::-1]).save(dst)
def sheet(names,out,H=200):
    s=Image.new('RGBA',(110*len(names),H+20),(40,40,60,255)); x=5
    for n in names:
        p=Image.open('out/'+n+'.png'); s.alpha_composite(p,(x,10)); x+=p.size[0]+8
    s.save(out)
