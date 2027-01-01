import ncnn, numpy as np
from PIL import Image
def esr(im, par, scale, tin='data', tout='output'):
    n=ncnn.Net(); n.opt.use_vulkan_compute=False; n.opt.num_threads=2; n.opt.use_fp16_packed=False; n.opt.use_fp16_storage=False; n.opt.use_fp16_arithmetic=False; n.opt.use_bf16_storage=False; n.opt.use_winograd_convolution=False; n.opt.use_sgemm_convolution=False; n.opt.use_packing_layout=False; n.load_param(par+'.param'); n.load_model(par+'.bin')
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; a=np.pad(a,((12,12),(12,12),(0,0)),'reflect')
    ex=n.create_extractor(); ex.input(tin,ncnn.Mat(np.ascontiguousarray(a.transpose(2,0,1))).clone()); r,o=ex.extract(tout); o=np.array(o).transpose(1,2,0); p=12*scale
    return Image.fromarray((o[p:-p,p:-p].clip(0,1)*255).round().astype(np.uint8))
# 1/1/2027: gọi nhiều cỡ ảnh trong một tiến trình làm bẩn góc ảnh -> mỗi lần chạy một tiến trình riêng rồi đối chiếu với ảnh gốc, sai thì làm lại
import multiprocessing as mp
_esr=esr
def _chay(q,*a): q.put(np.asarray(_esr(*a)))
def esr(im0,par,scale):
    return _esr2(im0,par,scale)
def _esr2(im,par,scale):
    nho=lambda x:np.asarray(x.convert('RGB').resize((max(1,im.width//8),max(1,im.height//8)),Image.BOX)).astype(int); g=nho(im)
    for lan in range(6):
        q=mp.Queue(); pr=mp.Process(target=_chay,args=(q,im.copy(),par,scale)); pr.start(); r=Image.fromarray(q.get()); pr.join(); d=np.abs(nho(r)-g).max(2)
        if np.percentile(d,97)<26: return r
        if lan==0: # màu quá gắt (sát 0 hoặc 255) làm mạng tràn số: nén dải màu rồi trải lại
            im2=Image.fromarray((np.asarray(im.convert('RGB')).astype(float)*.78+28).round().astype(np.uint8)); q=mp.Queue(); pr=mp.Process(target=_chay,args=(q,im2,par,scale)); pr.start(); r=Image.fromarray(((q.get().astype(float)-28)/.78).clip(0,255).round().astype(np.uint8)); pr.join(); d=np.abs(nho(r)-g).max(2)
            if np.percentile(d,97)<26: return r
        print('  làm lại',lan,np.percentile(d,97),d.max(),flush=True)
    raise SystemExit('ảnh vẫn bẩn')
