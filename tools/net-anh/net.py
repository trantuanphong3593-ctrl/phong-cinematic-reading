import ncnn, numpy as np
from PIL import Image
def esr(im, par, scale, tin='data', tout='output'):
    n=ncnn.Net(); n.opt.use_vulkan_compute=False; n.opt.num_threads=2; n.opt.use_fp16_packed=False; n.opt.use_fp16_storage=False; n.opt.use_fp16_arithmetic=False; n.opt.use_bf16_storage=False; n.load_param(par+'.param'); n.load_model(par+'.bin')
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; a=np.pad(a,((12,12),(12,12),(0,0)),'reflect')
    ex=n.create_extractor(); ex.input(tin,ncnn.Mat(np.ascontiguousarray(a.transpose(2,0,1))).clone()); r,o=ex.extract(tout); o=np.array(o).transpose(1,2,0); p=12*scale
    return Image.fromarray((o[p:-p,p:-p].clip(0,1)*255).round().astype(np.uint8))
# 1/1/2027: gọi nhiều cỡ ảnh trong một tiến trình làm bẩn góc ảnh -> mỗi lần chạy một tiến trình riêng rồi đối chiếu với ảnh gốc, sai thì làm lại
import multiprocessing as mp
_esr=esr
def _chay(q,*a): q.put(np.asarray(_esr(*a)))
def esr(im0,par,scale):
    im=Image.new('RGB',((im0.width+31)//32*32+8,(im0.height+31)//32*32+8)); px=np.asarray(im0.convert('RGB')); im=Image.fromarray(np.pad(px,((0,im.height-im0.height),(0,im.width-im0.width),(0,0)),'edge'))
    return _esr2(im,par,scale).crop((0,0,im0.width*scale,im0.height*scale))
def _esr2(im,par,scale):
    nho=lambda x:np.asarray(x.convert('RGB').resize((max(1,im.width//8),max(1,im.height//8)),Image.BOX)).astype(int); g=nho(im)
    for lan in range(6):
        q=mp.Queue(); pr=mp.Process(target=_chay,args=(q,im.copy(),par,scale)); pr.start(); r=Image.fromarray(q.get()); pr.join(); d=np.abs(nho(r)-g).max(2)
        if np.percentile(d,97)<26: return r
        print('  làm lại',lan,np.percentile(d,97),d.max(),flush=True)
    raise SystemExit('ảnh vẫn bẩn')
