# Làm nét nền 320x180 -> 640x360: 75% realesr-animevideov3 x2 (giữ nét gốc) + 25% x4plus-anime (viền rõ hơn). Ảnh vào src-*/img/*.webp
from net import *; import glob,os,sys
V='e1/realesrgan_ncnn_py/models/realesr-animevideov3-x2'; A='e1/realesrgan_ncnn_py/models/realesrgan-x4plus-anime'
G='/home/claude/phong-cinematic-reading/game/'
def net(im):
    # ảnh lớn: cắt ô 200x180 có viền chồng 16 để đỡ tốn bộ nhớ
    if im.width*im.height>62000:
        r=Image.new('RGB',(im.width*2,im.height*2)); S=200
        for y in range(0,im.height,S):
            for x in range(0,im.width,S):
                b=(max(0,x-16),max(0,y-16),min(im.width,x+S+16),min(im.height,y+S+16)); t=net(im.crop(b)); r.paste(t.crop(((x-b[0])*2,(y-b[1])*2,(min(x+S,im.width)-b[0])*2,(min(y+S,im.height)-b[1])*2)),(x*2,y*2))
        return r
    v=np.asarray(esr(im,V,2)).astype(float); a=np.asarray(esr(im,A,4).resize((im.width*2,im.height*2),Image.LANCZOS)).astype(float); return Image.fromarray((v*.75+a*.25).round().astype(np.uint8))
if __name__=='__main__':
    for d in 'puppet tet festival tcs facts pho heritage stilt singapore chaplin bunbo lai'.split():
        for f in sorted(glob.glob(f'{G}src-{d}/img/*.png')):
            im=Image.open(f)
            if im.size!=(320,180): continue
            o=f[:-4]+'.webp'; net(im.convert('RGB')).save(o,quality=86,method=6); print(d,os.path.basename(o),os.path.getsize(f)//1024,'->',os.path.getsize(o)//1024,'KB',flush=True)
