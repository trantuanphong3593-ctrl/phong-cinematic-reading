# Tách thú từ các tờ Canva (nền phẳng) → tờ 8x2 ô 64x64, chân ở đáy. python3 gen-pets16.py
from PIL import Image; import numpy as np, glob, sys
from scipy import ndimage as nd
G=lambda k: glob.glob(f'/tmp/claude-tool-results/*/{k}*')[0]
def split(path,n,th=95):
    a=np.array(Image.open(path).convert('RGBA')).astype(int); bg=np.median(a[:4].reshape(-1,4),0)[:3]; mag=bg[0]>120 and bg[2]>120
    m=np.abs(a[...,:3]-bg).sum(-1)<th; lab,k=nd.label(m); keep=[i for i in range(1,k+1) if (lab==i).sum()>5]; b=np.isin(lab,keep); a[b]=0
    for _ in range(2):   # khử viền ám màu nền
        near=nd.binary_dilation(a[...,3]==0)&(a[...,3]>0); R,Gc,B=a[...,0],a[...,1],a[...,2]
        a[(R>Gc+80)&(B>Gc+80)&(np.abs(R-B)<110)]=0 if mag else a[(R>Gc+80)&(B>Gc+80)&(np.abs(R-B)<110)]
        a[(Gc>R+45)&(Gc>B+45)]=0 if not mag else a[(Gc>R+45)&(Gc>B+45)]
        tint=(R>Gc+45)&(B>Gc+45) if mag else (Gc>R+40)&(Gc>B+40); a[near&tint]=0
    L,k=nd.label(nd.binary_dilation(a[...,3]>0,iterations=1)); sz=[(L==i).sum() for i in range(1,k+1)]; top=sorted(np.argsort(sz)[-n:]+1,key=lambda i:np.argwhere(L==i)[:,1].min()); out=[]
    for i in top: c=a.copy(); c[L!=i]=0; c=Image.fromarray(c.astype('uint8')); out.append(c.crop(c.getbbox()))
    return out
if __name__=='__main__':
    J='/home/claude/bak-pets16-phuquoc/juice/img/'
    def old(f,n,i): im=Image.open(J+f).convert('RGBA'); w=im.width/n; c=im.crop((round(i*w),0,round((i+1)*w),im.height)); a=np.array(c); a[a[...,3]<40]=0; g=(a[...,1]>150)&(a[...,0]<90)&(a[...,2]<90) if f=='pets2.png' else np.zeros(a.shape[:2],bool); a[g]=0; L,k=nd.label(nd.binary_dilation(a[...,3]>0)); a[L!=1+np.argmax([(L==i).sum() for i in range(1,k+1)])]=0; c=Image.fromarray(a); return c.crop(c.getbbox())
    A=split(G('mcp-Canva-blob-1797948835430'),4); B=split(G('mcp-Canva-blob-1797949117780'),3)
    C=split(G(sys.argv[1]),3) if len(sys.argv)>1 else [old('pets1.png',5,4),old('pets2.png',4,2),old('pets1.png',5,4)]
    # Sao La: thân nâu trơn, chỉ giữ đốm trắng ngay trên móng (bỏ vằn ngang)
    q=np.array(B[2]).astype(int); H=q.shape[0]
    for y in range(int(H*.65),H):
        if H-9<=y<=H-5: continue
        for x in range(q.shape[1]):
            r,g,b,al=q[y,x]
            if al and .3*r+.59*g+.11*b>78: n=((x*7+y*3)%5)*2; q[y,x]=[88+n,54+n,30+n,al]
    B[2]=Image.fromarray(q.astype('uint8'))
    order=[old('pets1.png',5,0),old('pets1.png',5,1),old('pets1.png',5,2),A[0],A[1],A[2],A[3],old('pets1.png',5,3),old('pets2.png',4,0),B[0],B[1],C[0],C[1],old('pets2.png',4,3),B[2],C[2]]
    S=Image.new('RGBA',(512,160))
    for i,c in enumerate(order):
        if c.height>80 or c.width>64: print('to',i,c.size)
        print(i,c.size,end=' '); S.paste(c,(i%8*64+(64-c.width)//2,i//8*80+80-c.height))
    S.quantize(256,method=2).save('/home/claude/phuquoc/src/juice/img/pets16.png',optimize=True)
    from PIL import ImageDraw
    W=Image.new('RGB',(1536,4*484))
    for n in range(4):
        q=S.crop((n%2*256,n//2*80,n%2*256+256,n//2*80+80)).resize((1536,480),0); W.paste(q,(0,n*484),q); d=ImageDraw.Draw(W)
        for x in range(0,256,8): d.line([(x*6,n*484),(x*6,n*484+480)],fill=(255,255,255) if x%64==0 else (95,95,130))
        for y in range(0,80,8): d.line([(0,n*484+y*6),(1536,n*484+y*6)],fill=(95,95,130)); d.text((2,n*484+y*6),str(y-16),fill='white')
    W.crop((0,484*2,1536,484*4)).save('/tmp/t6/at.png'); S.save('/tmp/t6/atlas.png')
def acc(path):   # tờ phụ kiện 3x2 → 6 ô 64x44, mỗi món phóng vừa ô
    a=np.array(Image.open(path).convert('RGBA')).astype(int); bg=np.median(a[:4].reshape(-1,4),0)[:3]
    m=np.abs(a[...,:3]-bg).sum(-1)<110; lab,k=nd.label(m); a[np.isin(lab,[i for i in range(1,k+1) if (lab==i).sum()>5])]=0
    for _ in range(2):
        near=nd.binary_dilation(a[...,3]==0)&(a[...,3]>0); a[near&(a[...,1]>a[...,0]+35)&(a[...,1]>a[...,2]+12)]=0
    im=Image.fromarray(a.astype('uint8')); W,H=im.size; S=Image.new('RGBA',(384,44))
    for i in range(6):
        c=im.crop((i%3*W//3,i//3*H//2,(i%3+1)*W//3,(i//3+1)*H//2)); q=np.array(c); L,k=nd.label(nd.binary_dilation(q[...,3]>0,iterations=2)); sz=[(L==j).sum() for j in range(1,k+1)]
        for j in range(1,k+1):
            if sz[j-1]<max(sz)*.3: q[L==j]=0
        c=Image.fromarray(q); c=c.crop(c.getbbox()); s=min(64/c.width,44/c.height,1); c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS) if s<1 else c; print(i,c.size,end=' ')
        S.paste(c,(i*64+(64-c.width)//2,(44-c.height) if i==1 else (44-c.height)//2))
    S.quantize(128,method=2).save('/home/claude/phuquoc/src/juice/img/petacc.png',optimize=True)
