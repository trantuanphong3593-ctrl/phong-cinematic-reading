"""Giọng thu sẵn bài 52 (Kokoro): python3 giong.py  -> <dựng>/src/voices.js, words.js. Bài đọc bf_emma; Leo bm_fable nâng tông, Mina af_heart, Ben am_puck (như các bài Grammar)."""
import sys,os,re,json,subprocess,importlib.util
R='/home/claude/phong-cinematic-reading'; sys.path.insert(0,R+'/tools')
from viet import make,data_url
from data import *
sp=importlib.util.spec_from_file_location('vb',R+'/tools/voice-boost.py'); vb=importlib.util.module_from_spec(sp); sp.loader.exec_module(vb)
D='/home/claude/kokoro/roadsafety'; OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/roadsafety/src'; os.makedirs(D,exist_ok=True)
up=lambda k:f'asetrate=24000*{k},aresample=24000,atempo={1/k:.4f}'
CAST={'mina':('af_heart',.92,''),'ben':('am_puck',.92,''),'leo':('bm_fable',.95,up(1.13)),'doc':('bf_emma',.9,''),'tu':('af_heart',.9,''),'tu2':('af_bella',.9,'')}
def mk(n,w,t,sp=None):
    v,s,fx=CAST[w]; f=f'{D}/{n}.mp3'; mem=f+'.txt'; key=f'{v}|{sp or s}|{fx}|{t}'
    if not(os.path.exists(f) and os.path.exists(mem) and open(mem).read()==key):
        g=f'{D}/_{n}.mp3'; make(g,t.replace('’',"'").replace(' / ',' or '),v,sp or s)
        if fx: h=g[:-4]+'x.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-i',g,'-af',fx,'-ar','24000','-ac','1','-b:a','96k',h],check=True); g=h
        b=vb.boost(open(g,'rb').read()); assert vb.TAG in b[:400]; open(f,'wb').write(b); open(mem,'w').write(key)
    return f
js=lambda v:json.dumps(v,ensure_ascii=False)
A=[(k,mk(k,w,t)) for w,k,t,_ in SAY]; B=[mk(f'r{i:02d}','doc',t,1.0 if i in(3,8,13) else None) for i,t in enumerate(S)]; C=[(w,mk('w-'+w.replace(' ','_'),'tu2' if w=='footpath' else 'tu',w)) for w,_,_ in V]
dur=lambda p:int(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)*1000)
o='// Tự sinh (tools/unit7/bai-52/giong.py): giọng Kokoro thu sẵn, mp3 nhúng dạng data URL.\nexport const READ = [\n'+''.join(f"  '{data_url(f)}',\n" for f in B)+'];\nexport const VOICE = {\n'+''.join(f"  {k}: '{data_url(f)}',\n" for k,f in A)+'};\nREAD.forEach((u, i) => { VOICE[\'r\' + i] = u; });\nexport const DUR = {'+', '.join(f'{k}: {dur(f)}' for k,f in A)+'};\n'
os.makedirs(OUT,exist_ok=True); open(OUT+'/voices.js','w').write(o); open(OUT+'/words.js','w').write('// Tự sinh (tools/unit7/bai-52/giong.py)\nexport const WORDS = {\n'+''.join(f"  {js(w)}: '{data_url(f)}',\n" for w,f in C)+'};\n'); print(len(A),len(B),len(C),len(o)//1024,'KB',[(k,dur(f)) for k,f in A])
