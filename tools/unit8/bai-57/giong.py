"""Giọng thu sẵn bài 57 (Kokoro): python3 giong.py  -> <dựng>/src/voices.js, words.js. Hiếu là người kể nên bài đọc và lời Hiếu đều am_puck; thầy Phong bm_george (như thầy giáo ở Grammar Past Simple)."""
import sys,os,re,json,subprocess,importlib.util
R='/home/claude/phong-cinematic-reading'; sys.path.insert(0,R+'/tools')
import viet; viet.PHON.append((r'\bHieu\b','hjˈiːʊ'))   # Hiếu
from viet import make,data_url
from data import *
sp=importlib.util.spec_from_file_location('vb',R+'/tools/voice-boost.py'); vb=importlib.util.module_from_spec(sp); sp.loader.exec_module(vb)
D='/home/claude/kokoro/code2027'; OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/code2027/src'; os.makedirs(D,exist_ok=True)
up=lambda k:f'asetrate=24000*{k},aresample=24000,atempo={1/k:.4f}'
CAST={'hieu':('am_puck',.92,''),'phong':('bm_george',.92,''),'doc':('am_puck',.9,''),'tu':('af_heart',.9,''),'tu2':('af_bella',.9,'')}
def mk(n,w,t,sp=None):
    v,s,fx=CAST[w]; f=f'{D}/{n}.mp3'; mem=f+'.txt'; key=f'{v}|{sp or s}|{fx}|{t}'
    if not(os.path.exists(f) and os.path.exists(mem) and open(mem).read()==key):
        g=f'{D}/_{n}.mp3'; make(g,t.replace('’',"'").replace(' / ',' or '),v,sp or s)
        if fx: h=g[:-4]+'x.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-i',g,'-af',fx,'-ar','24000','-ac','1','-b:a','96k',h],check=True); g=h
        b=vb.boost(open(g,'rb').read()); assert vb.TAG in b[:400]; open(f,'wb').write(b); open(mem,'w').write(key)
    return f
js=lambda v:json.dumps(v,ensure_ascii=False)
A=[(k,mk(k,w,t)) for w,k,t,_ in SAY]; B=[mk(f'r{i:02d}','doc',DOC.get(i,t)) for i,t in enumerate(S)]; C=[(w,mk('w-'+w.replace(' ','_'),'tu',w.replace('-',' '))) for w,_,_ in V]
dur=lambda p:int(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)*1000)
o='// Tự sinh (tools/unit8/bai-57/giong.py): giọng Kokoro thu sẵn, mp3 nhúng dạng data URL.\nexport const READ = [\n'+''.join(f"  '{data_url(f)}',\n" for f in B)+'];\nexport const VOICE = {\n'+''.join(f"  {k}: '{data_url(f)}',\n" for k,f in A)+'};\nREAD.forEach((u, i) => { VOICE[\'r\' + i] = u; });\nexport const DUR = {'+', '.join(f'{k}: {dur(f)}' for k,f in A)+'};\n'
os.makedirs(OUT,exist_ok=True); open(OUT+'/voices.js','w').write(o); open(OUT+'/words.js','w').write('// Tự sinh (tools/unit8/bai-57/giong.py)\nexport const WORDS = {\n'+''.join(f"  {js(w.lower())}: '{data_url(f)}',\n" for w,f in C)+'};\n'); print(len(A),len(B),len(C),len(o)//1024,'KB',[(k,dur(f)) for k,f in A])
