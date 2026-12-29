"""Dựng bài 52 "Road Safety" (lớp 7, Unit 7) từ mã nguồn bài 48 trong kho (game/src-walkbus).  python3 gen.py [build]
   Sửa nội dung ở data.py, truyện ở intro.jsx + art.js, giọng ở giong.py, rồi chạy lại. Thư mục dựng: /home/claude/roadsafety (cần node_modules ở /home/claude/nm, phông VT323 ở /home/claude/w6/fonts)."""
import sys,os,re,json,shutil,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from data import *
R=os.path.abspath(H+'/../../..')+'/'; B=R+'game/src-walkbus/'; D='/home/claude/roadsafety/'; js=lambda v:json.dumps(v,ensure_ascii=False); rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s): open(p,'w',encoding='utf8').write(s)
def rep(s,a,b,n=1): assert s.count(a)==n,(a[:70],s.count(a)); return s.replace(a,b)
def cut(s,a,b,new): i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
for f in os.listdir(B+'src'):
    if f in('App.jsx','voices.js','words.js','img','nhieu.js'): continue
    (shutil.copytree if os.path.isdir(B+'src/'+f) else shutil.copy)(B+'src/'+f,D+'src/'+f,**({'dirs_exist_ok':True} if os.path.isdir(B+'src/'+f) else {}))
os.makedirs(D+'src/img',exist_ok=True); os.makedirs(D+'build',exist_ok=True)
for f in('package.json','tailwind.config.js'): shutil.copy(B+f,D+f)
if not os.path.exists(D+'node_modules'): os.symlink('/home/claude/nm/node_modules',D+'node_modules')
# quiz.json: dùng cho bộ kiểm tra, từ nhiễu, ngân hàng câu hỏi
L=R+'lessons/bai-52/'; os.makedirs(L,exist_ok=True); mau=json.loads(rd(R+'lessons/bai-48/quiz.json'))
qz={'id':'bai-52','sentences':S,'vocab':({w:{'type':t,'vi':v} for w,t,v in V} if isinstance(mau['vocab'],dict) else [w for w,_,_ in V]),'questions':Q}; assert set(mau)==set(qz),(set(mau),set(qz)); wr(L+'quiz.json',json.dumps(qz,ensure_ascii=False,separators=(',',':')))
subprocess.run(['python3',R+'tools/nhieu/gen.py',D+'src/nhieu.js'],check=True)
AS=[('crosswalkBg','crosswalk.webp','Vạch kẻ sang đường','Ảnh ngang 16:9'),('cycleLaneBg','cyclelane.webp','Làn xe đạp','Ảnh ngang 16:9'),('busStopBg','busstop.webp','Trạm xe buýt','Ảnh ngang 16:9'),('leoTrafficSprite','leo.png','Mèo cảnh sát Leo','Ảnh PNG nền trong suốt')]
SP=[('hero','hero.png'),('bike','bike.png'),('car','car.png'),('bus','bus.png'),('light','light.png')]
for f in[a[1] for a in AS]+[x[1] for x in SP]: shutil.copy(H+'/img/'+f,D+'src/img/'+f)
s=rd(B+'src/App.jsx')
s="""/* =====================================================================
   ROAD SAFETY — Bài 52, Lớp 7 · Unit 7: Traffic (Reading)
   Bài đọc do thầy Phong đưa, giữ nguyên văn. Sinh từ tools/unit7/bai-52/ (data.py, intro.jsx, art.js, gen.py) + khung bài 48: sửa ở đó rồi chạy lại.
   Giọng Kokoro thu sẵn (không dùng Web Speech API).
   ===================================================================== */
"""+s[s.index('import React,'):]
imp=''.join(f"import A{i} from './img/{f}';\n" for i,(_,f,_,_) in enumerate(AS))+''.join(f"import S_{k.upper()} from './img/{f}';\n" for k,f in SP)+'const SPR_SRC = { '+', '.join(f'{k}: S_{k.upper()}' for k,_ in SP)+' };\n\n'
s=cut(s,"import IMG_STREET","/* ------------------------- Ảnh dùng trong game",imp)
s=cut(s,"const DEFAULT_ASSETS = {","const isDef","const DEFAULT_ASSETS = {\n"+''.join(f'  {k}: A{i},   // {n}\n' for i,(k,_,n,_) in enumerate(AS))+"};\n")
s=cut(s,"const ASSET_INFO = {","/* ------------------------- Lưu trên máy","const ASSET_INFO = {\n"+''.join(f'  {k}: {{ name: {js(n)}, hint: {js(h)} }},\n' for k,_,n,h in AS)+"};\n\n")
s=rep(s,"const LESSON_ID = 'bai-48';","const LESSON_ID = 'bai-52';")
s=rep(s,"    click: () => tone(","    blip: () => tone('square', 760 + Math.random() * 90, 0, 0.018, 0.022),   // chữ chạy kiểu game nhập vai\n    whistle: () => { [0, 0.2].forEach((d, k) => { for (let i = 0; i < (k ? 9 : 4); i++) tone('sine', i % 2 ? 2350 : 2140, 0, 0.034, 0.07, d + i * 0.03); noise(k ? 0.27 : 0.11, 4200, 3, 0.03, d); }); },   // còi giao thông nhẹ\n    click: () => tone(")
low={w.lower():v for w,_,v in V}; alt=sorted(low,key=len,reverse=True)
I=rd(H+'/intro.jsx').replace('/*ART*/',rd(H+'/art.js')).replace('/*LINES*/',js([list(x) for x in zip(S,SVI)])).replace('/*SAY*/',js({k:dict(who=w,v=k,en=e,vi=t) for w,k,e,t in SAY})).replace('/*SCENE*/',js(SC)).replace('/*KWRE*/','/\\b('+'|'.join(alt)+')\\b/i').replace('/*KW*/',js({w.lower():dict(type=t,vi=v) for w,t,v in V}))
s=cut(s,"/* ========================= TRANH & HOẠT CẢNH UNIT 6","/* ========================= Cài đặt ảnh (Modal)",I)
s=rep(s,"const v = vocabOf(pop.word), w =","const v = pop.v || vocabOf(pop.word), w =")
body='// Dòng 0 là tiêu đề; 3, 8, 13 là đầu mục. 10 câu hỏi đầu là đề gốc (tỉ lệ dạng câu mỗi lần chơi).\nconst SENTENCES = DECK ? DECK.sentences : '+json.dumps(S,ensure_ascii=False,indent=2)+';\n'
body+='const VOCAB = DECK ? DECK.vocab : {\n'+',\n'.join(f"  {js(w)}: {{ type: {js(t)}, vi: {js(v)} }}" for w,t,v in V)+'\n};\nconst VOCAB_RE = DECK ? DECK.re : /\\b('+'|'.join(alt)+')\\b/gi;\n'
body+='const QUESTIONS = DECK ? DECK.questions : [\n'+',\n'.join('  '+js(q) for q in Q)+'\n];\n'
s=cut(s,"/* ========================= PHẦN 2:","const PER = 6;","/* ========================= PHẦN 2: GAME BÀI HỌC (Đọc hiểu & Phục thù) ========================= */\n"+body)
s=rep(s,"const PER = 6;","const PER = 10;")
s=cut(s,"      <h3 className=\"font-pixel text-3xl text-red-800","    </div>\n  );\n}\n","""      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-2">🚦 {L(0)}</h3>
      <p data-para="1" className="indent-6">{L(1)} {L(2)}</p>
      {[[3, '🚶'], [8, '🚲'], [13, '🚌']].map(([h, e], k) => <div key={h} data-para={k + 2} className="mt-3">
        <p className="font-pixel text-2xl leading-none text-blue-900">{e} {L(h)}</p>
        <ol className="mt-1">{[1, 2, 3, 4].map(i => <li key={i} className="pl-6 -indent-6">{i}. {L(h + i)}</li>)}</ol>
      </div>)}
""")
s=rep(s,'"📜 Bài đọc · The Walking Bus"',js('📜 Bài đọc · Road Safety')); s=rep(s,'🚸 HÀNH KHÁCH XE BUÝT ĐI BỘ','🚦 ĐỌC HIỂU & PHỤC THÙ'); s=rep(s,'THE WALKING BUS</h1>','ROAD SAFETY</h1>')
assert not re.search(r'walking bus|walkbus',s,re.I),re.findall(r'.{30}walking bus.{20}',s,re.I)[:3]
wr(D+'src/App.jsx',s)
b=rd(B+'build.py'); b=rep(b,'The Walking Bus · Reading Game','Road Safety · Reading Game'); b=rep(b,'game/src-walkbus/','game/src-roadsafety/'); b=rep(b,'build/walking-bus.html','build/road-safety.html'); wr(D+'build.py',b)
t=D+'src/sotu/titles.js'; z=rd(R+'game/src-phuquoc/src/sotu/titles.js')
if '  52: ' not in z: i=z.rindex('};'); z=z[:i]+'  52: "Road Safety",\n'+z[i:]
wr(t,z)
if 'build' in sys.argv:
    subprocess.run(['python3','build.py'],cwd=D,check=True); shutil.copy(D+'build/road-safety.html',R+'game/road-safety.html')
    shutil.copytree(D+'src',R+'game/src-roadsafety/src',dirs_exist_ok=True); [shutil.copy(D+f,R+'game/src-roadsafety/'+f) for f in('build.py','package.json','tailwind.config.js')]
