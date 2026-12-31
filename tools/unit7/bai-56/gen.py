"""Dựng bài 56 "New Year’s Eve & Tet Customs" (lớp 6, Unit 6) từ mã nguồn bài 48 trong kho (game/src-walkbus).  python3 gen.py [build]
   Sửa nội dung ở data.py, truyện ở intro.jsx + art.js, giọng ở giong.py, rồi chạy lại. Thư mục dựng: /home/claude/newyear (cần node_modules ở /home/claude/nm, phông VT323 ở /home/claude/w6/fonts)."""
import sys,os,re,json,shutil,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from data import *
R=os.path.abspath(H+'/../../..')+'/'; B=R+'game/src-walkbus/'; D='/home/claude/newyear/'; js=lambda v:json.dumps(v,ensure_ascii=False); rd=lambda p:open(p,encoding='utf8').read()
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
L=R+'lessons/bai-56/'; os.makedirs(L,exist_ok=True); mau=json.loads(rd(R+'lessons/bai-48/quiz.json'))
qz={'id':'bai-56','sentences':S,'vocab':({w:{'type':t,'vi':v} for w,t,v in V} if isinstance(mau['vocab'],dict) else [w for w,_,_ in V]),'questions':Q}; assert set(mau)==set(qz),(set(mau),set(qz)); wr(L+'quiz.json',json.dumps(qz,ensure_ascii=False,separators=(',',':')))
subprocess.run(['python3',R+'tools/nhieu/gen.py',D+'src/nhieu.js'],check=True)
AS=[('timesSquareBg','square.webp','Quảng trường đêm giao thừa','Ảnh ngang 16:9'),('grandparentsHomeBg','home.webp','Nhà ông bà ngày Tết','Ảnh ngang 16:9'),('tetCustomsBg','lane.webp','Góc chợ quê ngày Tết','Ảnh ngang 16:9'),('leoNewYearSprite','leo.png','Mèo du xuân Leo','Ảnh PNG nền trong suốt')]
SP=[('hero','hero.png'),('win','win.png'),('folk','folk.png'),('pet','pet.png'),('prop','prop.png')]
for f in[a[1] for a in AS]+[x[1] for x in SP]: shutil.copy(H+'/img/'+f,D+'src/img/'+f)
s=rd(B+'src/App.jsx')
s="""/* =====================================================================
   NEW YEAR’S EVE & TET CUSTOMS — Bài 56, Lớp 6 · Unit 6: Our Tet holiday (Reading)
   Bài đọc do thầy Phong đưa, giữ nguyên văn. Sinh từ tools/unit7/bai-56/ (data.py, intro.jsx, art.js, gen.py) + khung bài 48: sửa ở đó rồi chạy lại.
   Giọng Kokoro thu sẵn (không dùng Web Speech API).
   ===================================================================== */
"""+s[s.index('import React,'):]
imp=''.join(f"import A{i} from './img/{f}';\n" for i,(_,f,_,_) in enumerate(AS))+''.join(f"import S_{k.upper()} from './img/{f}';\n" for k,f in SP)+'const SPR_SRC = { '+', '.join(f'{k}: S_{k.upper()}' for k,_ in SP)+' };\n\n'
s=cut(s,"import IMG_STREET","/* ------------------------- Ảnh dùng trong game",imp)
s=cut(s,"const DEFAULT_ASSETS = {","const isDef","const DEFAULT_ASSETS = {\n"+''.join(f'  {k}: A{i},   // {n}\n' for i,(k,_,n,_) in enumerate(AS))+"};\n")
s=cut(s,"const ASSET_INFO = {","/* ------------------------- Lưu trên máy","const ASSET_INFO = {\n"+''.join(f'  {k}: {{ name: {js(n)}, hint: {js(h)} }},\n' for k,_,n,h in AS)+"};\n\n")
s=rep(s,"const LESSON_ID = 'bai-48';","const LESSON_ID = 'bai-56';")
s=rep(s,"    click: () => tone(","    blip: () => tone('square', 760 + Math.random() * 90, 0, 0.018, 0.022),   // chữ chạy kiểu game nhập vai\n    clap: () => { noise(0.05, 1900, 1.2, 0.4); noise(0.03, 3600, 2, 0.25, 0.012); tone('square', 210, 120, 0.05, 0.1); },   // tiếng mõ gỗ\n    meo: () => { tone('triangle', 620, 940, 0.16, 0.12); tone('triangle', 940, 520, 0.3, 0.1, 0.15); },   // tiếng mèo\n    chuong: () => { [0, 0.55, 1.1].forEach(d => { tone('sine', 523, 520, 0.7, 0.16, d); tone('sine', 1047, 1040, 0.4, 0.06, d); }); },   // chuông đồng hồ\n    trong: () => { [0, 0.22, 0.44, 0.55, 0.66].forEach((d, i) => { tone('sine', i % 2 ? 128 : 104, 46, 0.24, 0.34, d); noise(0.05, 320, 1, 0.16, d); }); noise(0.4, 5200, 3, 0.05, 0.88); },   // trống hội\n    cheo: () => { tone('sine', 118, 58, 0.16, 0.2); noise(0.16, 900, 0.8, 0.07, 0.06); },   // nhịp trống chèo và mái chèo\n    magic: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => { tone('triangle', f, f * 1.02, 0.22, 0.08, i * 0.06); tone('sine', f * 2, 0, 0.12, 0.03, i * 0.06 + 0.03); }); },   // phép thuật lấp lánh\n    click: () => tone(")
s=rep(s,"const CLASSES = ['7/1', '7/3', '7/7', '7'];","const CLASSES = ['6'];")   # lớp 6 ghi chung mã 6
low={w.lower():v for w,_,v in V}; alt=sorted(low,key=len,reverse=True)
I=rd(H+'/intro.jsx').replace('/*ART*/',rd(H+'/art.js')).replace('/*LINES*/',js([list(x) for x in zip(S,SVI)])).replace('/*SAY*/',js({k:dict(who=w,v=k,en=e,vi=t) for w,k,e,t in SAY})).replace('/*SCENE*/',js(SC)).replace('/*KWRE*/','/\\b('+'|'.join(alt)+')\\b/i').replace('/*KW*/',js({w.lower():dict(type=t,vi=v) for w,t,v in V}))
s=cut(s,"/* ========================= TRANH & HOẠT CẢNH UNIT 6","/* ========================= Cài đặt ảnh (Modal)",I)
s=rep(s,"const v = vocabOf(pop.word), w =","const v = pop.v || vocabOf(pop.word), w =")
body='// Dòng 0 là tiêu đề. 10 câu hỏi đầu là đề gốc (tỉ lệ dạng câu mỗi lần chơi).\nconst SENTENCES = DECK ? DECK.sentences : '+json.dumps(S,ensure_ascii=False,indent=2)+';\n'
body+='const VOCAB = DECK ? DECK.vocab : {\n'+',\n'.join(f"  {js(w)}: {{ type: {js(t)}, vi: {js(v)} }}" for w,t,v in V)+'\n};\nconst VOCAB_RE = DECK ? DECK.re : /\\b('+'|'.join(alt)+')\\b/gi;\n'
body+='const QUESTIONS = DECK ? DECK.questions : [\n'+',\n'.join('  '+js(q) for q in Q)+'\n];\n'
s=cut(s,"/* ========================= PHẦN 2:","const PER = 6;","/* ========================= PHẦN 2: GAME BÀI HỌC (Đọc hiểu & Phục thù) ========================= */\n"+body)
s=rep(s,"const PER = 6;","const PER = 10;")
s=cut(s,"      <h3 className=\"font-pixel text-3xl text-red-800","    </div>\n  );\n}\n","""      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-1">🎆 {L(0)}</h3>
      {[[1, 2, 3], [4, 5, 6], [7, 8, 9, 10]].map((ps, k) => <p key={k} data-para={k + 1} className={`indent-6 ${k ? 'mt-3' : ''}`}>{ps.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>)}
""")
s=rep(s,'"📜 Bài đọc · The Walking Bus"',js('📜 Bài đọc · New Year’s Eve & Tet Customs')); s=rep(s,'🚸 HÀNH KHÁCH XE BUÝT ĐI BỘ','⚔️ ĐỌC HIỂU & PHỤC THÙ'); s=rep(s,'THE WALKING BUS</h1>','NEW YEAR’S EVE & TET CUSTOMS</h1>')
assert not re.search(r'walking bus|walkbus',s,re.I),re.findall(r'.{30}walking bus.{20}',s,re.I)[:3]
wr(D+'src/App.jsx',s)
b=rd(B+'build.py'); b=rep(b,'The Walking Bus · Reading Game','New Year’s Eve & Tet Customs · Reading Game'); b=rep(b,'game/src-walkbus/','game/src-newyear/'); b=rep(b,'build/walking-bus.html','build/new-year-tet-customs.html'); wr(D+'build.py',b)
t=D+'src/sotu/titles.js'; z=rd(R+'game/src-phuquoc/src/sotu/titles.js')
if '  56: ' not in z: i=z.rindex('};'); z=z[:i]+'  56: "New Year’s Eve & Tet Customs",\n'+z[i:]
wr(t,z)
if 'build' in sys.argv:
    subprocess.run(['python3','build.py'],cwd=D,check=True); shutil.copy(D+'build/new-year-tet-customs.html',R+'game/new-year-tet-customs.html')
    shutil.copytree(D+'src',R+'game/src-newyear/src',dirs_exist_ok=True); [shutil.copy(D+f,R+'game/src-newyear/'+f) for f in('build.py','package.json','tailwind.config.js')]
