"""Dựng 4 bài Unit 6 lớp 7 (42–45) từ khung bài 39 + mã chung bài 40.  python3 gen.py [voice] [build]"""
import sys,os,re,json,shutil,subprocess; sys.path.insert(0,'/home/claude/u6'); sys.path.insert(0,'/home/claude/kokoro')
from data import L,NO; from art import ART
from PIL import Image
C='/home/claude/'; RP=C+'phong-cinematic-reading/'; js=lambda v:json.dumps(v,ensure_ascii=False)
IMG={'gate':('u6/raw/gate.png','webp'),'river':('tcs/src/img/hue.png','webp'),'yard42':('comm/src/img/garden.webp','webp'),'yard':('u6/raw/yard.png','webp'),'art':('u6/raw/art.png','webp'),'garden':('comm/src/img/garden.webp','webp'),'landmarks':('london/src/img/landmarks.webp','webp'),'thames':('london/src/img/thames.webp','webp')}
FALL={'yard':'comm/src/img/garden.webp','art':'geo/src/img/club.webp'}
SPRITE={'lan':'heritage/src/img/lan.png','nam':'heritage/src/img/nam.png','mi':'heritage/src/img/mi.png'}
EXTRA={'bai-43':['minh','banana','orange','clay'],'bai-44':['hung','reporter','writer'],'bai-45':['rowers']}   # ảnh Gemini của thầy: u6/raw/<tên>.png (đã tách nền)
def rep(s,a,b,n=1): assert s.count(a)==n,(a[:70],s.count(a)); return s.replace(a,b)
def cut(s,a,b,new): i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
def qline(q): return '  { type: %s, q: %s%s, answer: %s, ev: %s,\n    explain: %s }'%("'"+q['type']+"'",js(q['q']),'' if 'options' not in q else ', options: '+js(q['options']),js(q['answer']),js(q['ev']),js(q['explain']))
def build(k):
    x=L[k]; a=ART[k]; D=C+x['dir']+'/'; os.makedirs(D+'src/img',exist_ok=True); os.makedirs(D+'build',exist_ok=True)
    for f in('Arena.jsx','Practice.jsx','input.css'): shutil.copy(C+'phuquoc/src/'+f,D+'src/'+f)
    for f in('arcade','arena','deck','gate','juice','online','pixelfx','quizbank','sotu','sports'): shutil.copytree(C+'phuquoc/src/'+f,D+'src/'+f,dirs_exist_ok=True)
    p=D+'src/Practice.jsx'; z=open(p,encoding='utf8').read()   # từ gây nhiễu không được hợp nghĩa với chỗ trống (vocab[k].no)
    if 'no: vocab[k].no' not in z:
        z=rep(z,"type: vocab[k].type || '', ex }","type: vocab[k].type || '', ex, no: vocab[k].no || [] }")
        z=rep(z,"others.filter(x => x.w.toLowerCase() !== it.w.toLowerCase())","others.filter(x => x.w.toLowerCase() !== it.w.toLowerCase() && !(mode === 'cloze' && it.no.includes(x.k)))"); open(p,'w',encoding='utf8').write(z)
    for f in('tailwind.config.js','package.json'): shutil.copy(C+'london/'+f,D+f)
    if not os.path.exists(D+'node_modules'): os.symlink(os.path.realpath(C+'london/node_modules'),D+'node_modules')
    imp='';da='';info=''
    for key,f,name,hint in a['assets']:
        n='yard42' if (k,f)==('bai-42','yard') else f; src=C+IMG[n][0]
        if not os.path.exists(src): src=C+FALL[f]
        im=Image.open(src).convert('RGB'); im=im.resize((640,360),Image.LANCZOS) if im.size!=(640,360) else im
        if src.endswith('.webp'): shutil.copy(src,D+f'src/img/{f}.webp')
        else: im.save(D+f'src/img/{f}.webp',quality=88,method=6)
        v='IMG_'+f.upper(); imp+=f"import {v} from './img/{f}.webp';\n"; da+=f"  {key}: {v},   // {name}\n"; info+=f"  {key}: {{ name: {js(name)}, hint: {js(hint)} }},\n"
    sp=[(n,C+SPRITE[n]) for n in a['spr']]+[(n,C+f'u6/raw/{n}.png') for n in EXTRA.get(k,[]) if os.path.exists(C+f'u6/raw/{n}.png')]
    for n,f in sp: shutil.copy(f,D+f'src/img/{n}.png'); imp+=f"import S_{n.upper()} from './img/{n}.png';\n"
    imp+='const SPR_SRC = { '+', '.join(f'{n}: S_{n.upper()}' for n,_ in sp)+' };\n'
    s=open(C+'london/src/App.jsx',encoding='utf8').read()
    s=f"""/* =====================================================================
   {x['h1']} — Bài {k[-2:]}, Lớp 7 · {x['grade_unit']}
   Bài đọc, câu hỏi do Claude viết mới theo chủ đề Unit 6 (không chép sách). Sinh từ tools/unit6/ (data.py, art.py, intro.jsx, gen.py): sửa ở đó rồi chạy lại.
   Khung: bài 39; mã chung: bài 40. Giọng Kokoro thu sẵn (không dùng giọng trình duyệt).
   ===================================================================== */
"""+s[s.index('import React,'):]
    s=cut(s,"import IMG_THAMES","/* ------------------------- Ảnh dùng trong game",imp+'\n')
    s=cut(s,"const DEFAULT_ASSETS = {","const isDef","const DEFAULT_ASSETS = {\n"+da+"};\n")
    s=cut(s,"const ASSET_INFO = {","/* ------------------------- Lưu trên máy","const ASSET_INFO = {\n"+info+"};\n\n")
    s=rep(s,"const LESSON_ID = 'bai-39';",f"const LESSON_ID = '{k}';"); s=rep(s,"const CLASSES = ['9/5', '9/12', '9'];","const CLASSES = ['7/1', '7/3', '7/7', '7'];")
    # không dùng Web Speech API: thiếu mp3 thì im
    s=re.sub(r"      const fallback = \(\) => \{.*?\n      \};\n","      const fallback = () => {};\n",s,count=1,flags=re.S)
    subs='{\n'+',\n'.join(f"  {n}: {{ who: {js(w)}, v: {js(v)}, en: {js(e)}, vi: {js(t)} }}" for n,(w,v,e,t) in x['subs'].items())+'\n}'
    cfg=dict(x['cfg'],h1=x['h1'],bg=a['bg'])
    intro=open(C+'u6/intro.jsx',encoding='utf8').read().replace('/*ART*/',a['js']).replace('/*SUBS*/',subs).replace('/*CFG*/',json.dumps(cfg,ensure_ascii=False,indent=1))
    s=cut(s,"/* ========================= TRANH PIXEL BÀI 39","/* ========================= Cài đặt ảnh (Modal)",intro)
    P=x.get('P') ; body='const SENTENCES = DECK ? DECK.sentences : '+json.dumps(x['S'],ensure_ascii=False,indent=2)+';\n'
    body+=('const PARAS = '+js(P)+';\n') if P else ('const TURNS = '+js(x['T'])+';   // [người nói, các câu]\n')
    body+='const VOCAB = DECK ? DECK.vocab : {\n'+',\n'.join(f"  {js(w)}: {{ type: {js(t)}, vi: {js(v)}, no: {js(NO[k][w])} }}" for w,t,v in x['V'])+'\n};\n'
    body+='const VOCAB_RE = DECK ? DECK.re : /\\b('+'|'.join(re.escape(w).replace('\\ ',' ').replace('\\-','-') for w,_,_ in sorted(x['V'],key=lambda v:-len(v[0])))+')\\b/gi;\n'
    body+='const QUESTIONS = DECK ? DECK.questions : [\n'+',\n'.join(qline(q) for q in x['Q'])+'\n];\n'
    s=cut(s,"/* ========================= PHẦN 2:","const PER = 6;",f"/* ========================= PHẦN 2: GAME BÀI HỌC ========================= */\n// Dòng 0 là tiêu đề. 6 câu hỏi đầu là đề gốc (tỉ lệ dạng câu mỗi lần chơi).\n"+body)
    if not P:
        s=cut(s,"      {PARAS.map(","    </div>","""      <p className="mb-2 italic">{L(1)}</p>
      {TURNS.map(([who, ps], k) => <div key={k} className={`mb-2 max-w-[92%] border-l-4 px-2 py-1 ${who === 'Mr Hung' ? 'ml-auto bg-sky-100 border-sky-600' : who === 'Lan' ? 'bg-rose-100 border-rose-500' : 'bg-emerald-100 border-emerald-600'}`} data-turn={who}>
        <b className="font-pixel text-xl leading-none text-slate-600">{who}</b><p>{ps.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p></div>)}
""")
    s=rep(s,'text-center leading-none mb-2">🇬🇧 {L(0)}',f'text-center leading-none mb-2">{x["emoji"]} {{L(0)}}')
    s=rep(s,'"📜 Bài đọc · London"',js('📜 Bài đọc · '+x['title'])); s=rep(s,'🇬🇧 CHUYÊN GIA KHÁM PHÁ LONDON 16-BIT',x['emoji']+' '+x['role'])
    s=rep(s,'Em đã trở thành Chuyên gia khám phá London.','Em trả lời đúng hết rồi!'); s=rep(s,'LONDON - COSMOPOLITAN CAPITAL</h1>',x['h1']+'</h1>')
    if k!='bai-45': assert 'London' not in re.sub(r'loadDeck|//.*','',s) ,[m for m in re.findall(r'.{40}London.{30}',s)][:3]
    open(D+'src/App.jsx','w',encoding='utf8').write(s)
    b=open(C+'london/build.py',encoding='utf8').read(); b=rep(b,'London - Cosmopolitan Capital · Reading Game',x['title']+' · Reading Game'); b=rep(b,'game/src-london/','game/src-'+x['dir']+'/'); b=rep(b,"build/london.html","build/"+x['page']+".html"); open(D+'build.py','w',encoding='utf8').write(b)
    # tên bài trên nhãn Sổ từ
    t=D+'src/sotu/titles.js'; z=open(t,encoding='utf8').read()
    for kk,xx in L.items():
        if f'  {int(kk[-2:])}: ' not in z: i=z.rindex('};'); z=z[:i]+f'  {int(kk[-2:])}: {js(xx["title"])},\n'+z[i:]
    open(t,'w',encoding='utf8').write(z)
def voice(k):
    from viet import make as _mk,data_url
    x=L[k]; d=C+'kokoro/'+x['dir']; W={'Lan':'af_heart','Nam':'am_puck','Mr Hung':'bm_george'}
    dur=lambda p:int(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)*1000)
    def SAY(t):
        for a,b in((u'’',"'"),('“',''),('”',''),('1,500','fifteen hundred'),('1896','eighteen ninety-six'),('1975','nineteen seventy-five'),(' - ',', ')): t=t.replace(a,b)
        return t
    WV={'taught':'bf_emma','learnt':'bf_emma','gym':'bf_emma','royal':'bf_emma'}   # đọc từ rời bằng giọng nào nghe rõ hơn (đã thử bằng máy nghe)
    NAMES=re.compile(r'Quoc Hoc|Giap|Minh|Hung'); mk=_mk
    def make(f,t,g):   # tham số "names": chỉ thu lại câu có tên Việt và các từ trong WV
        if 'names' in sys.argv and os.path.exists(f) and not NAMES.search(t) and t not in WV: return
        mk(f,t,g)
    turn={i:w for w,ps in x.get('T',[]) for i in ps}; vs={};rs=[];ws={}
    for n,(who,v,en,vi) in x['subs'].items():
        g='af_heart' if v[0] in 'nw' else W.get(who, W['Mr Hung'] if x.get('T') else x['voice'])
        f=f'{d}/{v}.mp3'; p=make(f,SAY(en),g); vs[v]=f
    for i,t in enumerate(x['S']): f=f'{d}/r{i:02d}.mp3'; make(f,SAY(t+('.' if i==0 else '')),W[turn[i]] if i in turn else x['voice']); rs.append(f)
    for w,_,_ in x['V']: f=f'{d}/w-{w.replace(" ","_")}.mp3'; make(f,w,WV.get(w,'af_heart')); ws[w]=f
    subprocess.run(['python3',RP+'tools/voice-boost.py',d],check=True,stdout=subprocess.DEVNULL)
    o="// Tự sinh (tools/unit6/gen.py): giọng Kokoro thu sẵn, mp3 nhúng dạng data URL.\nexport const VOICE = {\n"+''.join(f"  {q}: '{data_url(f)}',\n" for q,f in vs.items())+'};\nexport const DUR = {'+', '.join(f'{q}: {dur(f)}' for q,f in vs.items())+'};\nexport const READ = [\n'+''.join(f"  '{data_url(f)}',\n" for f in rs)+'];\n'
    open(C+x['dir']+'/src/voices.js','w').write(o); open(C+x['dir']+'/src/words.js','w').write("// Tự sinh (tools/unit6/gen.py)\nexport const WORDS = {\n"+''.join(f"  {js(w)}: '{data_url(f)}',\n" for w,f in ws.items())+'};\n'); print(k,len(vs),len(rs),len(ws),len(o)//1024,'KB')
for k in L:
    build(k)
    if 'voice' in sys.argv: voice(k)
    if 'build' in sys.argv: subprocess.run(['python3','build.py'],cwd=C+L[k]['dir'],check=True)
