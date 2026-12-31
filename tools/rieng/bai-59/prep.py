"""Ảnh Canva bài 59 (raw/, 600x337 px) -> img/. Mina, Ben: hero.png dùng chung. python3 prep.py"""
import numpy as np, os, shutil
from PIL import Image, ImageFilter
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/'; O=H+'raw/'; I=H+'img/'; os.makedirs(I,exist_ok=True)
def nen(f,n,box=None):
    im=Image.open(O+f).convert('RGB'); im=im.crop(box or (1,1,im.width-1,im.height-1)).resize((640,360),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2)); im.save(I+n+'.webp',quality=90,method=6); print(n,os.path.getsize(I+n+'.webp')//1024,'KB')
def key(im):   # nền hồng (và bóng hồng sẫm dưới chân) -> trong suốt
    a=np.array(im.convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g; fg=nd.binary_erosion(~(m>60),iterations=1); lab,k=nd.label(fg); sz=nd.sum(fg,lab,range(1,k+1)); fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>150])
    near=nd.binary_dilation(~nd.binary_fill_holes(fg),iterations=3)&(m>8); a[...,0]=np.where(near,r-m*.9,r); a[...,2]=np.where(near,b-m*.9,b); return Image.fromarray(np.dstack([a.clip(0,255),fg*255]).astype(np.uint8),'RGBA')
def thu(s,w,h):
    q=np.array(s).astype(np.float32); al=q[...,3:]/255; q[...,:3]*=al; b=np.array(Image.fromarray(q.astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32); z=np.maximum(b[...,3:],1)/255; b[...,:3]=np.clip(b[...,:3]/z,0,255); return Image.fromarray(b.astype(np.uint8),'RGBA')
def luu(im,n): im.quantize(256,method=Image.Quantize.FASTOCTREE).save(I+n+'.png',optimize=True); print(n,im.size,os.path.getsize(I+n+'.png')//1024,'KB')
sat=lambda s:s.crop(s.getbbox())
def tach(im):   # nền hồng tím đều màu -> trong suốt, viền hết ám hồng
    a=np.array(im.convert('RGB')).astype(float); nb=np.median(np.concatenate([a[:6].reshape(-1,3),a[:, :6].reshape(-1,3)]),0); d=np.sqrt(((a-nb)**2).sum(2)); al=np.clip((d-26)/60,0,1); al[al<.12]=0; lab,k=nd.label(al>0); sz=nd.sum(al>0,lab,range(1,k+1)); al[~np.isin(lab,[i+1 for i,s in enumerate(sz) if s>120])]=0
    q=np.maximum(al,.25)[...,None]; edge=nd.binary_dilation(al==0,iterations=3)[...,None]; c=np.where(edge,(a-(1-q)*nb)/q,a); al=np.where(edge[...,0],al,1); return Image.fromarray(np.dstack([c.clip(0,255),al*255]).astype(np.uint8),'RGBA')
def dai(L,n,cao):
    w=max(i.width for i in L)+6; h=max(i.height for i in L); im=Image.new('RGBA',(w*len(L),h)); [im.paste(s,(w*k+(w-s.width)//2,h-s.height)) for k,s in enumerate(L)]; luu(thu(im,round(w*cao/h)*len(L),cao),n)
if __name__=='__main__':
    L=[]
    for f in(1,2,3,4): k=tach(Image.open(O+f'do{f}.png').crop((1,1,597,336))); L+=[sat(k.crop((0,0,300,335))),sat(k.crop((300,0,596,335)))]
    L=[thu(s,round(s.width*q),round(s.height*q)) for s in L for q in[min(190/s.height,200/s.width)]]; dai(L,'icon',150)
    shutil.copy(O+'hero.png',I+'hero.png')
    P=[('host1',0,205,108),('host1',205,470,346),('host2',205,410,299),('host3',165,345,260),('host3',360,600,473)]; half=128; im=Image.new('RGBA',(half*10,337))   # ảnh, mép trái, mép phải, tâm hai chân
    for i,(f,a,b,c) in enumerate(P): im.paste(key(Image.open(O+f+'.png').crop((a,0,b,337))),(i*2*half+half-(c-a),0))
    im.paste(im.crop((8*half,0,10*half,337)).transpose(Image.FLIP_LEFT_RIGHT),(2*half,0))   # dáng 1 gốc bị vẽ thừa một tay (3 tay): thay bằng dáng 4 lật ngang, tay cầm micro + tay mở về phía bảng
    bb=im.getbbox(); im=im.crop((0,bb[1],im.width,bb[3])); luu(thu(im,round(2*half*250/im.height)*5,250),'host')
    nen('stage.png','stage'); nen('mid.png','mid'); nen('bandon.png','bandon')
