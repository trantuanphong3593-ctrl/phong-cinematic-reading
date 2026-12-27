import sys; sys.path.insert(0,'tts')
from tt import *; from kb import K; import json,os
def pitch_trim(x,sr):
    e=np.abs(x); k=np.where(np.convolve(e,np.ones(441)/441,'same')>.006)[0]; return x[max(0,k[0]-int(.05*sr)):k[-1]+int(.12*sr)]
os.makedirs('voice',exist_ok=True); R={}
for sid in [int(sys.argv[1])]:
  for sc,_,L in K:
    for i,(cap,sayt) in enumerate(L):
        t=sayt or cap; best=None
        for tr,(st,sp) in enumerate([(16,1.0),(20,.97),(24,1.02),(12,1.0),(32,.95),(28,1.0)]):
            x,sr=say(t,sid,sp,st); h=asr(x,sr); s=score(t,h)
            if best is None or s>best[0]: best=(s,x,sr,h)
            if s>=.999: break
        x=pitch_trim(best[1],best[2]); sf.write(f'voice/{sc}-{i}.wav',x,best[2]); R[f'{sc}-{i}']=len(x)/best[2]
        print(sc,i,round(best[0],2),round(R[f'{sc}-{i}'],1),'' if best[0]>=.999 else best[3],flush=True)
json.dump(R,open('voice/dur.json','w')); print(sum(R.values()))
