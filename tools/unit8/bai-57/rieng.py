"""Phần riêng của bài 57 (gen.py gọi): tab ✍️ Thẻ Mục Tiêu 2027, nhãn câu từ vựng & ngữ pháp, 4 bộ giao diện trong Cửa Hàng."""
import re,shutil
def rep(s,a,b): assert s.count(a)==1,(a[:80],s.count(a)); return s.replace(a,b)
TH=[('gold','Hoàng Kim','#2a1c04','#ffcf33','#fff1a0','#1c1202','#3a2808','#553c10','radial-gradient(#5a4210 1px,transparent 1.5px)'),('neon','Neon Cyber','#0a0620','#19e3ff','#ff3df2','#080418','#150c38','#251560','linear-gradient(rgba(25,227,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(255,61,242,.13) 1px,transparent 1px)'),('board','Bảng Xanh','#12382a','#e8f4e0','#ffe98a','#0c2a1f','#184a38','#216048','radial-gradient(rgba(255,255,255,.1) 1px,transparent 1.5px)')]
def app(s,H,D):
    shutil.copy(H+'/GoalCard.jsx',D+'src/GoalCard.jsx')
    s=rep(s,"import React, {","import { GoalCard } from './GoalCard.jsx';   // ✍️ Thẻ Mục Tiêu 2027\nimport React, {")
    s=rep(s,"mc: 'Trắc nghiệm' }","mc: 'Trắc nghiệm', cloze: 'Từ vựng & Ngữ pháp' }")
    s=rep(s,"questions: QUESTIONS.slice(0, PER), vocab","questions: QUESTIONS.slice(0, PER).map(q => (q.type === 'cloze' ? { ...q, type: 'mc' } : q)), vocab")
    s=rep(s,"location.hash === '#luyen-tap' ? 'practice'","location.hash === '#the-2027' ? 'card' : location.hash === '#luyen-tap' ? 'practice'")
    s=rep(s,"mode === 'practice' ? '#luyen-tap'","mode === 'card' ? '#the-2027' : mode === 'practice' ? '#luyen-tap'")
    A="          <button type=\"button\" className={tab(mode === 'practice')}"
    s=rep(s,A,"          <button type=\"button\" className={tab(mode === 'card')} aria-pressed={mode === 'card'} data-tab-card onClick={() => switchTo('card')}>✍️ <span className=\"hidden sm:inline\">Thẻ </span>2027</button>\n"+A)
    s=rep(s,"          : mode === 'practice'\n","          : mode === 'card'\n            ? <GoalCard Sound={Sound} imgs={imgs} isDef={isDef} onPractice={() => switchTo('practice')} />\n          : mode === 'practice'\n")
    s=rep(s,"<Lesson onIntro={() => switchTo('intro')} />","<Lesson onIntro={() => switchTo('intro')} onCard={() => switchTo('card')} />"); s=rep(s,"function Lesson({ onIntro })","function Lesson({ onIntro, onCard })")
    A="              <button type=\"button\" onClick={() => { Sound.play('click'); onIntro(); }} className=\"font-pixel text-2xl min-h-[48px]"
    return rep(s,A,"              <button type=\"button\" data-go-card onClick={() => { Sound.play('click'); onCard(); }} className=\"font-pixel text-2xl min-h-[48px] px-5 bg-emerald-400 text-black shadow-[inset_-3px_-3px_0_#15803d,0_0_0_3px_#000,0_0_0_5px_#fff]\">✍️ LÀM THẺ 2027 CỦA EM</button>\n"+A)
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
