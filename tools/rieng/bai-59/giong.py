"""Giọng thu sẵn bài 59 (Kokoro): python3 giong.py  -> <dựng>/src/voices.js, words.js. Thầy MC bm_george, Mina af_heart, bài đọc bf_emma."""
import sys,os,re,json,subprocess,importlib.util
R='/home/claude/phong-cinematic-reading'; sys.path.insert(0,R+'/tools')
import viet
from viet import make,data_url
from data import *
# tên riêng, tên bài hát đọc gần tiếng Việt (ký hiệu âm)
viet.PHON=[(r'\bNhu Co Bac Trong Ngay Dai Thang\b','ɲˈuː kˈɔː bˈɑːk tʃˈɔŋ ŋˈaɪ dˈaɪ tˈɑːŋ'),(r'\bChu Voi Con O Ban Don\b','tʃˈuː vˈɔɪ kˈɔn ˈɜː bˈɑːn dˈoʊn'),(r'\bChiec Den Ong Sao\b','tʃˈiːək dˈɛn ˈoʊŋ sˈaʊ'),(r'\bCo Va Me\b','kˈoʊ vˈɑː mˈɛ'),(r'\bBan Don\b','bˈɑːn dˈoʊn'),(r'\bPham Tuyen\b','fˈɑːm twˈiːən'),(r'\bHai Duong\b','hˈaɪ zˈuːəŋ')]+viet.PHON
sp=importlib.util.spec_from_file_location('vb',R+'/tools/voice-boost.py'); vb=importlib.util.module_from_spec(sp); sp.loader.exec_module(vb)
D='/home/claude/kokoro/phamtuyen'; OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/phamtuyen/src'; os.makedirs(D,exist_ok=True)
up=lambda k:f'asetrate=24000*{k},aresample=24000,atempo={1/k:.4f}'
CAST={'host':('bm_george',.9,''),'mina':('af_heart',.92,''),'doc':('bf_emma',.88,''),'tu':('af_heart',.9,''),'tu2':('af_bella',.9,'')}
def mk(n,w,t,sp=None):
    v,s,fx=CAST[w]; f=f'{D}/{n}.mp3'; mem=f+'.txt'; key=f'{v}|{sp or s}|{fx}|{t}'
    if not(os.path.exists(f) and os.path.exists(mem) and open(mem).read()==key):
        g=f'{D}/_{n}.mp3'; make(g,t.replace('’',"'").replace(' / ',' or '),v,sp or s)
        if fx: h=g[:-4]+'x.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-i',g,'-af',fx,'-ar','24000','-ac','1','-b:a','96k',h],check=True); g=h
        b=vb.boost(open(g,'rb').read()); assert vb.TAG in b[:400]; open(f,'wb').write(b); open(mem,'w').write(key)
    return f
def cau9():   # câu 9: tên bài hát "Như có Bác trong ngày đại thắng" đọc theo thanh điệu tiếng Việt (ten-viet.py), ghép vào giữa hai vế tiếng Anh
    import numpy as np,soundfile as sf
    sp2=importlib.util.spec_from_file_location('tv',os.path.dirname(os.path.abspath(__file__))+'/ten-viet.py'); tv=importlib.util.module_from_spec(sp2); sp2.loader.exec_module(tv)
    f=D+'/r09.mp3'; key='tên Việt v1|'+repr((tv.TIENG,tv.THANH)); mem=f+'.txt'
    if os.path.exists(f) and os.path.exists(mem) and open(mem).read()==key: return f
    L=[]
    for i,t in enumerate(['One of his most famous historical songs is,','as if Uncle Ho were present on the joyous day of great victory.']):
        g=f'{D}/_r09{i}.mp3'; make(g,t,'bf_emma',.88); a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',g,'-ar','24000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4').astype(float); L.append(tv.gon(a))
    n=tv.doc(D+'/nhucobac.wav'); rm=lambda x:np.sqrt(np.mean(x[np.abs(x)>.01]**2)); n=n*rm(np.concatenate(L))/rm(n); z=lambda s:np.zeros(int(s*24000)); y=np.concatenate([z(.05),L[0],z(.22),n,z(.32),L[1],z(.15)]); print('câu 9: tên bài từ',round((.27+len(L[0])/24000),2),'vế sau từ',round(.59+(len(L[0])+len(n))/24000,2),'dài',round(len(y)/24000,2))
    sf.write('/tmp/r09.wav',y/max(1,np.abs(y).max()/.95),24000); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/r09.wav','-ac','1','-b:a','64k',D+'/_r09.mp3'],check=True); b=vb.boost(open(D+'/_r09.mp3','rb').read()); assert vb.TAG in b[:400]; open(f,'wb').write(b); open(mem,'w').write(key); return f
js=lambda v:json.dumps(v,ensure_ascii=False)
A=[(k,mk(k,w,t)) for w,k,t,_ in SAY]; B=[cau9() if i==9 else mk(f'r{i:02d}','doc',DOC.get(i,t)) for i,t in enumerate(S)]; C=[(w,mk('w-'+w.replace(' ','_'),'tu',w.replace('-',' '))) for w,_,_ in V]
dur=lambda p:int(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)*1000)
o='// Tự sinh (tools/rieng/bai-59/giong.py): giọng Kokoro thu sẵn, mp3 nhúng dạng data URL.\nexport const READ = [\n'+''.join(f"  '{data_url(f)}',\n" for f in B)+'];\nexport const VOICE = {\n'+''.join(f"  {k}: '{data_url(f)}',\n" for k,f in A)+'};\nREAD.forEach((u, i) => { VOICE[\'r\' + i] = u; });\nexport const DUR = {'+', '.join(f'{k}: {dur(f)}' for k,f in A)+'};\n'
os.makedirs(OUT,exist_ok=True); open(OUT+'/voices.js','w').write(o); open(OUT+'/words.js','w').write('// Tự sinh (tools/rieng/bai-59/giong.py)\nexport const WORDS = {\n'+''.join(f"  {js(w.lower())}: '{data_url(f)}',\n" for w,f in C)+'};\n'); print(len(A),len(B),len(C),len(o)//1024,'KB',[(k,dur(f)) for k,f in A])
