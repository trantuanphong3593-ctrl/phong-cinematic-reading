"""Đọc tên bài hát theo thanh điệu tiếng Việt: Kokoro đọc từng tiếng (ký hiệu âm), rồi WORLD đặt lại độ dài và đường cao độ theo thanh.
   python3 ten-viet.py  -> /home/claude/kokoro/phamtuyen/nhucobac.wav (24 kHz). Cần: pip install pyworld"""
import sys,numpy as np,pyworld as pw,soundfile as sf
from kokoro_onnx import Kokoro
SR=24000; K='/home/claude/kokoro/'
# đường cao độ (thời điểm 0..1, tỉ lệ so với giọng nền), dáng chung của giọng Bắc
THANH={'ngang':[(0,1.05),(1,1.03)],'sac':[(0,1.0),(.35,1.0),(1,1.36)],'sac_tac':[(0,1.12),(1,1.42)],'huyen':[(0,.93),(1,.76)],'nang':[(0,.95),(.5,.86),(1,.68)]}
#      chữ, ký hiệu âm, thanh, độ dài (giây)
TIENG=[('Như','ɲˈɨː','ngang',.24),('có','kˈɔː','sac',.27),('Bác','bˈɑːk','sac_tac',.27),('trong','tʃˈɔŋ','ngang',.27),('ngày','ŋˈʌɪ','huyen',.30),('đại','dˈaɪ','nang',.27),('thắng','tˈʌŋ','sac',.42)]
def gon(a,th=.02):   # cắt im lặng hai đầu
    e=np.sqrt(np.convolve(a**2,np.ones(240)/240,'same')); i=np.where(e>th*e.max())[0]; return a[i[0]:i[-1]+1]
def tieng(k,ph,thanh,dai,voice,nen):
    a,_=k.create(ph,voice=voice,speed=.9,lang='en-gb',is_phonemes=True); a=gon(a.astype(np.float64)); f0,t=pw.harvest(a,SR,f0_floor=90,f0_ceil=420,frame_period=5); sp=pw.cheaptrick(a,f0,t,SR); ap=pw.d4c(a,f0,t,SR)
    v=np.where(f0>0)[0]; s0=v[0] if len(v) else 0; s1=v[-1]+1; dau=np.arange(max(0,s0-14),s0)   # phụ âm đầu vô thanh giữ nguyên tốc độ
    m=max(8,round(dai*1000/5)-len(dau)); giua=np.linspace(s0,s1-1,m); ix=np.concatenate([dau,giua]); lo=np.floor(ix).astype(int); hi=np.minimum(lo+1,len(f0)-1); w=(ix-lo)[:,None]
    S=np.exp((1-w)*np.log(sp[lo]+1e-16)+w*np.log(sp[hi]+1e-16)); A=(1-w)*ap[lo]+w*ap[hi]; P=THANH[thanh]; q=np.interp(np.linspace(0,1,m),[p[0] for p in P],[p[1] for p in P]); F=np.concatenate([np.zeros(len(dau)),nen*q]); vv=np.round(ix).astype(int); co=np.concatenate([np.zeros(len(dau),bool),np.ones(m,bool)])
    F=np.where(co,F,0); y=pw.synthesize(F,np.ascontiguousarray(S),np.ascontiguousarray(np.clip(A,1e-6,1-1e-6)),SR,5); n=int(.012*SR); y[:n]*=np.linspace(0,1,n); r=int((.03 if thanh in('nang','sac_tac') else .05)*SR); y[-r:]*=np.linspace(1,0,r)**1.3; return y/np.sqrt(np.mean(y**2))*.09
def doc(out,voice='bf_emma',nen=205,L=TIENG):
    k=Kokoro(K+'kokoro-v1.0.onnx',K+'voices-v1.0.bin'); R=[]
    for i,(c,ph,th,d) in enumerate(L):
        R.append(tieng(k,ph,th,d,voice,nen*(1-.008*i))); R.append(np.zeros(int((.045 if th in('nang','sac_tac') else .012)*SR)))
    y=np.concatenate(R); sf.write(out,y/np.abs(y).max()*.8,SR); return y
if __name__=='__main__': y=doc(K+'phamtuyen/nhucobac.wav'); print(round(len(y)/SR,2),'giây')
