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
# Câu có tên bài hát: đoạn tiếng Anh giọng Kokoro, tên bài giọng Việt thật (ten-viet.py), nghỉ ngắn ở chỗ ghép. ('v', ...) = tiếng Việt, số = giây nghỉ
SAO,VOI,ME,BAC=('v','Chiếc đèn ông sao.'),('v','Chú voi con ở Bản Đôn.'),('v','Cô và mẹ.'),('v','Như có Bác trong ngày đại thắng.')
GHEP={'r07':('doc',['His most popular children\'s songs are,',.16,SAO,.24,'the star-shaped lantern,',.36,VOI,.24,'the little elephant in,',.08,('v','Bản Đôn.'),.34,'and,',.1,ME]),
 'r08':('doc',['Vietnamese children still sing,',.14,SAO,.2,'every Mid-Autumn Festival.']),
 'r09':('doc',['One of his most famous historical songs is,',.18,BAC,.3,'as if Uncle Ho were present on the joyous day of great victory.']),
 'a1':('mina',['Yes!',.2,SAO,.4,'Now, let\'s go back to the stage.'])}
def ghep(n):
    import numpy as np,soundfile as sf
    sp2=importlib.util.spec_from_file_location('tv',os.path.dirname(os.path.abspath(__file__))+'/ten-viet.py'); tv=importlib.util.module_from_spec(sp2); sp2.loader.exec_module(tv)
    w,L=GHEP[n]; v,s,_=CAST[w]; cao=1.12 if w=='mina' else 1.0; f=f'{D}/{n}.mp3'; mem=f+'.txt'; moc=f+'.moc'; key='giọng Việt vais1000 v3|'+repr((v,s,cao,L))
    if not(os.path.exists(f) and os.path.exists(mem) and open(mem).read()==key):
        rm=lambda x:np.sqrt(np.mean(x[np.abs(x)>.01]**2)); R=[]; dem=0
        for x in L:
            if isinstance(x,float): R.append(np.zeros(int(x*24000))); continue
            if isinstance(x,tuple): a=tv.doc(x[1],cao=cao)
            else:
                g=f'{D}/_{n}{dem}.mp3'; dem+=1; make(g,x,v,s); a=tv.gon(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',g,'-ar','24000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4').astype(float))
            a=a*(.11/rm(a)); k=120; a[:k]*=np.linspace(0,1,k); a[-k:]*=np.linspace(1,0,k); R.append(a)
        t=.05; M=[]
        for x,a in zip(L,R):
            if not isinstance(x,float): M.append((x[1] if isinstance(x,tuple) else x,round(t,2)))
            t+=len(a)/24000
        y=np.concatenate([np.zeros(1200),*R,np.zeros(3600)]); sf.write('/tmp/ghep.wav',y/max(1,np.abs(y).max()/.95),24000); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/ghep.wav','-ac','1','-b:a','64k',f'{D}/_{n}.mp3'],check=True)
        b=vb.boost(open(f'{D}/_{n}.mp3','rb').read()); assert vb.TAG in b[:400]; open(f,'wb').write(b); open(mem,'w').write(key); open(moc,'w').write(repr(M))
    print(n,open(moc).read()); return f
js=lambda v:json.dumps(v,ensure_ascii=False)
A=[(k,ghep(k) if k in GHEP else mk(k,w,t)) for w,k,t,_ in SAY]; B=[ghep(f'r{i:02d}') if f'r{i:02d}' in GHEP else mk(f'r{i:02d}','doc',DOC.get(i,t)) for i,t in enumerate(S)]; C=[(w,mk('w-'+w.replace(' ','_'),'tu',w.replace('-',' '))) for w,_,_ in V]
dur=lambda p:int(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)*1000)
o='// Tự sinh (tools/rieng/bai-59/giong.py): giọng Kokoro thu sẵn, mp3 nhúng dạng data URL.\nexport const READ = [\n'+''.join(f"  '{data_url(f)}',\n" for f in B)+'];\nexport const VOICE = {\n'+''.join(f"  {k}: '{data_url(f)}',\n" for k,f in A)+'};\nREAD.forEach((u, i) => { VOICE[\'r\' + i] = u; });\nexport const DUR = {'+', '.join(f'{k}: {dur(f)}' for k,f in A)+'};\n'
os.makedirs(OUT,exist_ok=True); open(OUT+'/voices.js','w').write(o); open(OUT+'/words.js','w').write('// Tự sinh (tools/rieng/bai-59/giong.py)\nexport const WORDS = {\n'+''.join(f"  {js(w.lower())}: '{data_url(f)}',\n" for w,f in C)+'};\n'); print(len(A),len(B),len(C),len(o)//1024,'KB',[(k,dur(f)) for k,f in A])
