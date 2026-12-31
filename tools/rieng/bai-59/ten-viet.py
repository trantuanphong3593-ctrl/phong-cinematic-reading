"""Đọc tên bài hát bằng giọng Việt thật: Piper vi_VN-vais1000-medium (dữ liệu VAIS-1000, giấy phép CC BY 4.0, phải ghi nguồn).
   Tải (thầy đồng ý 31/12/2026): github.com/k2-fsa/sherpa-onnx, releases/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2 -> /home/claude/viettts/vais/
   Chữ -> ký hiệu âm bằng espeak-ng (giọng vi) đúng như lúc luyện giọng, rồi chạy ONNX."""
import json,unicodedata,numpy as np,onnxruntime as ort,espeakng_loader
from math import gcd
from scipy.signal import resample_poly
from phonemizer.backend.espeak.wrapper import EspeakWrapper
from phonemizer.backend import EspeakBackend
B='/home/claude/viettts/vais/x-vits-piper-vi_VN-vais1000-medium/vits-piper-vi_VN-vais1000-medium/'; SR=24000; _s=None
def gon(a,th=.02):   # cắt im lặng hai đầu
    e=np.sqrt(np.convolve(a**2,np.ones(240)/240,'same')); i=np.where(e>th*e.max())[0]; return a[max(0,i[0]-120):i[-1]+240]
def doc(chu,cham=1.5,cao=1.0):   # cham: đọc chậm lại; cao: nâng giọng (Mina)
    global _s
    if _s is None:
        EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path()); J=json.load(open(B+'vi_VN-vais1000-medium.onnx.json')); _s=(ort.InferenceSession(B+'vi_VN-vais1000-medium.onnx'),J['phoneme_id_map'],J['audio']['sample_rate'],EspeakBackend('vi',preserve_punctuation=True,with_stress=True,language_switch='remove-flags'))
    S,M,sr,E=_s; ph=unicodedata.normalize('NFD',E.phonemize([chu],strip=True)[0]); assert all(c in M for c in ph),(chu,ph); ids=[*M['^'],*M['_']]
    for c in ph: ids+=[*M[c],*M['_']]
    ids+=M['$']; ort.set_seed(0); y=S.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([.45,cham*cao,.5],np.float32)})[0].squeeze().astype(float)
    r=int(round(sr*cao)); g=gcd(SR,r); return gon(resample_poly(y,SR//g,r//g))
