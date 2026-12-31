"""Phần riêng của bài 58 (gen.py gọi): nhãn câu từ vựng & so sánh hơn, 4 bộ giao diện trong Cửa Hàng."""
import re
def rep(s,a,b): assert s.count(a)==1,(a[:80],s.count(a)); return s.replace(a,b)
TH=[('gold','Hoàng Kim','#2a1c04','#ffcf33','#fff1a0','#1c1202','#3a2808','#553c10','radial-gradient(#5a4210 1px,transparent 1.5px)'),('neon','Neon Cyber','#0a0620','#19e3ff','#ff3df2','#080418','#150c38','#251560','linear-gradient(rgba(25,227,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(255,61,242,.13) 1px,transparent 1px)'),('metro','Metro Xanh','#06323c','#3fd0d8','#ffe34a','#04242c','#0c4652','#125a68','repeating-linear-gradient(0deg,rgba(63,208,216,.12) 0 2px,transparent 2px 22px)')]
def app(s,H,D):
    s=rep(s,"mc: 'Trắc nghiệm' }","mc: 'Trắc nghiệm', cloze: 'Từ vựng & So sánh hơn' }")
    return rep(s,"questions: QUESTIONS.slice(0, PER), vocab","questions: QUESTIONS.slice(0, PER).map(q => (q.type === 'cloze' ? { ...q, type: 'mc' } : q)), vocab")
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
