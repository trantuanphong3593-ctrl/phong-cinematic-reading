from base import *
import base64,time,pickle,math
from kb import K
DUR=json.load(open('voice/dur.json')); GAP=.5
CUR=r"""(()=>{const go=()=>{if(!document.documentElement||document.getElementById('__cur'))return;const c=document.createElement('div');c.id='__cur';c.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;transform:translate(-60px,-60px)';
c.innerHTML='<svg width="34" height="34" viewBox="0 0 34 34"><path d="M4 2 L4 26 L10.5 20.5 L14.8 30 L19.3 28 L15 18.8 L24 18.4 Z" fill="#fff" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/></svg>';document.documentElement.appendChild(c);
const P=(x,y)=>{c.style.transform=`translate(${x-4}px,${y-2}px)`};window.__p=P;const s=sessionStorage.__xy;if(s){const a=s.split(',');P(+a[0],+a[1])}
addEventListener('mousemove',e=>{P(e.clientX,e.clientY);sessionStorage.__xy=e.clientX+','+e.clientY},true);
addEventListener('mousedown',e=>{const r=document.createElement('div');r.style.cssText=`position:fixed;left:${e.clientX-26}px;top:${e.clientY-26}px;width:52px;height:52px;border-radius:50%;border:5px solid #ffd84a;z-index:2147483646;pointer-events:none`;document.documentElement.appendChild(r);r.animate([{transform:'scale(.3)',opacity:1},{transform:'scale(1.5)',opacity:0}],{duration:550}).onfinish=()=>r.remove()},true);
window.__ring=(x,y,w,h,ms)=>{const r=document.createElement('div');r.style.cssText=`position:fixed;left:${x-7}px;top:${y-7}px;width:${w+14}px;height:${h+14}px;border:5px solid #ff4fa3;border-radius:10px;z-index:2147483645;pointer-events:none;box-sizing:border-box;box-shadow:0 0 0 3px #fff8`;document.documentElement.appendChild(r);r.animate([{opacity:0},{opacity:1,offset:.12},{opacity:.55,offset:.35},{opacity:1,offset:.6},{opacity:1,offset:.9},{opacity:0}],{duration:ms}).onfinish=()=>r.remove()}};
if(document.documentElement)go();document.addEventListener('DOMContentLoaded',go)})()"""
class Cam:
    def __init__(s,p,store):
        s.b=p.chromium.launch(args=['--force-device-scale-factor=1.3125','--window-size=1280,720','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--mute-audio'])
        s.c=s.b.new_context(no_viewport=True); s.c.route('**/script.google.com/**',api); s.c.add_init_script(CUR)
        s.g=s.c.new_page(); s.cd=s.c.new_cdp_session(s.g); s.F=[]; s.ack=[]; s.on=False; s.x,s.y=900,500
        s.cd.on('Page.screencastFrame',lambda e:(s.F.append((e['metadata']['timestamp'],e['data'])) if s.on else None,s.ack.append(e['sessionId'])))
        s.g.goto(B+'site.json'); s.g.evaluate("o=>{for(const k in o)localStorage[k]=typeof o[k]==='string'?o[k]:JSON.stringify(o[k])}",store)
    def W(s,ms):
        t=time.time()+ms/1000
        while True:
            while s.ack: s.cd.send('Page.screencastFrameAck',{'sessionId':s.ack.pop(0)})
            r=t-time.time()
            if r<=0: break
            s.g.wait_for_timeout(min(12,max(1,r*1000)))
    def rec(s,on=True):
        if on and not s.on: s.on=True; s.cd.send('Page.startScreencast',{'format':'jpeg','quality':90})
        elif not on and s.on: s.cd.send('Page.stopScreencast'); s.on=False
    def go(s,u,w=1800): s.g.goto(B+u); s.g.mouse.move(s.x,s.y); s.W(w)
    def L(s,q): return s.g.locator(q).first if isinstance(q,str) else q
    def box(s,q): return s.L(q).bounding_box()
    def mv(s,x,y,ms=550):
        x0,y0=s.x,s.y; n=max(6,ms//22); 
        for i in range(1,n+1):
            k=i/n; k=k*k*(3-2*k); s.g.mouse.move(x0+(x-x0)*k,y0+(y-y0)*k); s.W(16)
        s.x,s.y=x,y
    def to(s,q,ms=550,dx=.5,dy=.6): b=s.box(q); s.mv(b['x']+b['width']*dx,b['y']+b['height']*dy,ms)
    def ck(s,q,ms=550,**k): s.to(q,ms,**k); s.W(120); s.g.mouse.down(); s.W(70); s.g.mouse.up(); s.W(60)
    def ring(s,q,ms=2200): b=s.box(q); s.g.evaluate('a=>__ring(...a)',[b['x'],b['y'],b['width'],b['height'],ms])
    def sc(s,y,ms=800): 
        a=s.g.evaluate('scrollY'); n=ms//24
        for i in range(1,n+1): k=i/n; k=k*k*(3-2*k); s.g.evaluate('y=>scrollTo({top:y,behavior:"instant"})',a+(y-a)*k); s.W(16)
D={q['q']:q for q in json.load(open('/home/claude/phong-cinematic-reading/lessons/bai-40/quiz.json'))['questions']}
def ans(t):
    n=lambda s:re.sub(r'\W+|_','',s); t=re.split(r'Câu \d+/\d+|CÂU \d+/\d+',t)[-1]; return str(max([q for q in D.values() if n(q['q']) in n(t)],key=lambda q:len(q['q']))['answer'])
def opts(g): return [x for x in g.locator('main button').all() if x.is_visible() and x.is_enabled()]
WHO={'lop':'7/1','stt':'1','ten':'Nguyễn Văn An'}; ME='7/1|1'
gate=lambda *a:{'bai-40':{ME:{k:1 for k in a}}}
ALL=('intro','game','practice','ok')
def play(sc,store,pre,acts):
    """quay một cảnh: acts[i](cam) chạy cùng câu i"""
    L=[k for k in K if k[0]==sc][0][2]; M=[]
    with sync_playwright() as p:
        c=Cam(p,store); pre(c); c.rec(); c.W(350); t0=time.time()-.2
        for i,_ in enumerate(L):
            a=time.time(); M.append(a-t0); acts[i](c); r=DUR[f'{sc}-{i}']+GAP-(time.time()-a)
            if r<0: print('  hành động dài hơn lời',sc,i,round(r,2))
            c.W(max(0,r)*1000)
        c.W(250); T=time.time()-t0; c.rec(False); F=[(max(0,t-t0),d) for t,d in c.F]; c.b.close()
    pickle.dump({'F':F,'M':M,'T':T},open(f'vid/{sc}.pkl','wb')); g=[F[i+1][0]-F[i][0] for i in range(len(F)-1)]; print(sc,len(F),round(T,1),'fps',round(len(F)/T),flush=True)
