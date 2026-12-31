"""Phần riêng của bài 59 (gen.py gọi): tab 🎧 Góc Âm Nhạc, luyện riêng Phần A/B/C, 3 bộ giao diện trong Cửa Hàng."""
import re,shutil
def rep(s,a,b,n=1): assert s.count(a)==n,(a[:80],s.count(a)); return s.replace(a,b)
TH=[('gold','Hoàng Kim','#2a1c04','#ffcf33','#fff1a0','#1c1202','#3a2808','#553c10','radial-gradient(#5a4210 1px,transparent 1.5px)'),('trungthu','Trung Thu','#0e1240','#ffb03a','#ff6a5a','#090c2e','#1a1f5c','#2b2f78','radial-gradient(circle at 20px 20px,rgba(255,196,90,.32) 1.5px,transparent 2.5px),radial-gradient(circle at 60px 54px,rgba(255,110,90,.26) 1.5px,transparent 2.5px)'),('rung','Rừng Xanh','#0c2e1c','#8fd66a','#ffe98a','#082214','#14452a','#1e5c38','repeating-linear-gradient(45deg,rgba(143,214,106,.09) 0 3px,transparent 3px 16px)')]
CHIPS="""        {!DECK && <div className="flex flex-wrap gap-2 px-4 py-2 border-b-4 border-slate-700 bg-slate-950" role="group" aria-label="Chọn phần luyện tập" data-parts>
          {[['', '🎯 Tổng hợp · 10 câu'], ['A', 'A. Đọc hiểu · 7'], ['B', 'B. Điền từ · 4'], ['C', 'C. Ngữ pháp · 4']].map(([k, n]) => <button key={k} type="button" data-part={k || 'all'} aria-pressed={part === k} onClick={() => restart(k)} className={`font-pixel text-lg min-h-[44px] px-3 border-2 ${part === k ? 'border-yellow-300 bg-yellow-300 text-amber-950' : 'border-slate-500 bg-slate-800 text-white'}`}>{n}</button>)}
          <p className="w-full text-[14px] text-slate-300">{part ? 'Đang luyện riêng một phần. Muốn nộp điểm cho thầy cô, em chọn 🎯 Tổng hợp.' : 'Làm xong phần Tổng hợp thì nộp điểm được cho thầy cô.'}</p>
        </div>}
"""
BTN='className="font-pixel text-2xl min-h-[48px] px-5 '
def app(s,H,D):
    shutil.copy(H+'/MusicCorner.jsx',D+'src/MusicCorner.jsx')
    s=rep(s,"import React, {","import { MusicCorner } from './MusicCorner.jsx';   // 🎧 Góc Âm Nhạc\nimport React, {")
    s=rep(s,"{ tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type]","(Q.type === 'cloze' ? (Q.q.includes(' (') ? 'Ngữ pháp · Past Simple hay Present Perfect?' : Q.q.includes('____') ? 'Từ vựng · Điền từ' : 'Từ vựng') : { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type])")
    s=rep(s,"questions: QUESTIONS.slice(0, PER), vocab","questions: QUESTIONS.slice(0, PER).map(({ part, ...q }) => (q.type === 'cloze' ? { ...q, type: 'mc' } : q)), vocab")
    # --- tab Góc Âm Nhạc ---
    s=rep(s,"location.hash === '#luyen-tap' ? 'practice'","location.hash === '#goc-nhac' ? 'music' : location.hash === '#luyen-tap' ? 'practice'")
    s=rep(s,"mode === 'practice' ? '#luyen-tap'","mode === 'music' ? '#goc-nhac' : mode === 'practice' ? '#luyen-tap'")
    A="          <button type=\"button\" className={tab(mode === 'lesson')}"
    s=rep(s,A,"          <button type=\"button\" className={tab(mode === 'music')} aria-pressed={mode === 'music'} data-tab-music onClick={() => switchTo('music')} aria-label=\"Góc Âm Nhạc\">🎧<span className=\"hidden sm:inline\"> Nhạc</span></button>\n"+A)
    s=rep(s,"          : mode === 'practice'\n","          : mode === 'music'\n            ? <MusicCorner Sound={Sound} onLesson={() => switchTo('lesson')} />\n          : mode === 'practice'\n")
    s=rep(s,"<Intro imgs={imgs} onLesson={() => switchTo('lesson')} />","<Intro imgs={imgs} onMusic={() => switchTo('music')} />")
    s=rep(s,"<Lesson onIntro={() => switchTo('intro')} />","<Lesson onIntro={() => switchTo('intro')} onMusic={() => switchTo('music')} />"); s=rep(s,"function Lesson({ onIntro })","function Lesson({ onIntro, onMusic })")
    # --- luyện riêng từng phần: đúng nguyên các câu thầy đưa, không ghi điểm ---
    s=rep(s,"  const run = useRef(null); if (!run.current && !DECK)","  const [part, setPart] = useState(''), NQ = QS.length;   // '' = Tổng hợp (nộp điểm) · A, B, C = luyện riêng\n  const run = useRef(null); if (!run.current && !DECK && !part)")
    s=rep(s,"  const restart = () => {\n    setRm(null); setWrongs([]);\n    if (!DECK) { setQS(drawQuiz(QUESTIONS, PER, LESSON_ID)); run.current = makeRun(LESSON_ID); }","  const restart = (p = part) => {\n    setRm(null); setWrongs([]); setPart(p); setPop(null);\n    if (!DECK) { setQS(p ? drawQuiz(QUESTIONS.filter(q => q.part === p), 0, LESSON_ID) : drawQuiz(QUESTIONS, PER, LESSON_ID)); run.current = p ? null : makeRun(LESSON_ID); }")
    s=rep(s,"onClick={restart}","onClick={() => restart()}")
    s=rep(s,"      !DECK && saveProgress({ quiz: { right, total: NQ }, stars: starsOf(right) });","      !DECK && !part && saveProgress({ quiz: { right, total: NQ }, stars: starsOf(right) });")
    s=rep(s,"      setAttempt({ sid: Send.newId(),","      if (!part) setAttempt({ sid: Send.newId(),")
    s=rep(s,"  const stars = starsOf(right);","  const stars = part ? (right >= NQ ? 3 : right >= NQ - 1 ? 2 : right >= Math.ceil(NQ / 3) ? 1 : 0) : starsOf(right);")
    s=rep(s,"        {!over || (rm && !rm.done) ? (\n",CHIPS+"        {!over || (rm && !rm.done) ? (\n")
    s=rep(s,"{DECK && <p data-deck-nosend","{part && <p data-part-nosend className=\"mt-3 text-[16px] text-sky-200\">Em vừa luyện xong Phần {part}. Chọn 🎯 Tổng hợp ở trên để làm 10 câu và nộp điểm.</p>}\n            {DECK && <p data-deck-nosend")
    A="              <button type=\"button\" onClick={() => { Sound.play('click'); onIntro(); }} className=\"font-pixel text-2xl min-h-[48px]"
    return rep(s,A,"              <button type=\"button\" data-go-music onClick={() => { Sound.play('click'); onMusic(); }} "+BTN+"bg-red-700 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]\">🎧 GÓC ÂM NHẠC</button>\n"+A)
def giaodien(D):
    p=D+'src/juice/Juice.jsx'; u=open(p,encoding='utf8').read(); u=rep(u,"name: 'Classic Dark'","name: 'Cổ điển'")
    u=rep(u,"  { id: 'gb', name:",''.join(f"  {{ id: '{i}', name: '{n}', cols: ['{b}', '{l}', '{t}'] }},\n" for i,n,b,l,t,*_ in TH)+"  { id: 'gb', name:")
    css=''.join(f"""html[data-rqt={i}] #rq-edge{{display:block;box-shadow:inset 0 0 0 4px {p2},inset 0 0 0 7px {l}}}
html[data-rqt={i}] #root>div{{background-color:{b}!important;background-image:{im}!important}}
html[data-rqt={i}] #root header[class*=sticky]{{background:{h}!important}}
html[data-rqt={i}] #root .border-white,html[data-rqt={i}] #root header[class*=sticky]{{border-color:{l}!important}}
html[data-rqt={i}] #root [class*="shadow-[0_0_0_3px_#fff]"]{{box-shadow:0 0 0 3px {l}!important}}
html[data-rqt={i}] #root .bg-slate-900,html[data-rqt={i}] #root .bg-slate-950,html[data-rqt={i}] #root .bg-indigo-950{{background-color:{q}!important}}
html[data-rqt={i}] #root .bg-slate-800{{background-color:{p2}!important}}
""" for i,n,b,l,t,h,q,p2,im in TH)
    k='html[data-rqt=gb] #rq-edge{'; u=rep(u,k,css+k); open(p,'w',encoding='utf8').write(u)
