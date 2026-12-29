"""Cho máy nghe lại mọi đoạn giọng của bài 52 rồi so với chữ. python3 nghe-lai.py"""
import sys,glob,subprocess,re,difflib,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sherpa_onnx as so,numpy as np
from data import S,SAY,V
d='/home/claude/kokoro/roadsafety/'
M=[p for p in glob.glob('/tmp/asr/**/small.en-encoder*.onnx',recursive=True)+glob.glob('/home/claude/**/small.en-encoder*.onnx',recursive=True)]; m=[p for p in M if 'int8' in p] or M; m=m[0]; b=m.replace('encoder','decoder'); tk=glob.glob(os.path.dirname(m)+'/small.en-tokens.txt')[0]
R=so.OfflineRecognizer.from_whisper(encoder=m,decoder=b,tokens=tk,num_threads=2)
def h(f):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','apad=pad_dur=0.6','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4'); s=R.create_stream(); s.accept_waveform(16000,a); R.decode_stream(s); return s.result.text.strip()
n=lambda s:re.sub(r"[^a-z0-9 ]",'',s.lower().replace('’','').replace("'",'')).split()
T=[(f'r{i:02d}',t.replace(' / ',' or ')) for i,t in enumerate(S)]+[(k,e) for _,k,e,_ in SAY]+[('w-'+w.replace(' ','_'),w) for w,_,_ in V]
for f,t in T:
    o=h(d+f+'.mp3'); s=difflib.SequenceMatcher(None,n(t),n(o)).ratio(); print(f,round(s,2),'' if s==1 else t+'  ⇒ '+o)
