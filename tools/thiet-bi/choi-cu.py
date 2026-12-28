"""python3 choi-cu.py <bản> <rộng> <cao> trang... : chơi thật từng game + đấu trường + làm bài trên trình duyệt cũ."""
import sys,json
from cdp import Br
from tv import CK,UA
V,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); b=Br(V,W,H,UA); b.c('Page.addScriptToEvaluateOnNewDocument',source="try{localStorage.setItem('rq-gv','1')}catch(e){}")
BOT="""(()=>{window.__bot=setInterval(()=>{const m=document.querySelector('main');if(!m)return;const L=[...m.querySelectorAll('button')].filter(e=>!e.disabled&&e.offsetParent&&!e.dataset.sub&&!/Thoát|Đổi Game|Đổi game|ĐỔI GAME|Danh sách|Đổi môn|CHỌN LẠI/.test(e.textContent));if(L.length)L[Math.floor(Math.random()*L.length)].click();const c=[...m.querySelectorAll('canvas')].pop();if(c){const r=c.getBoundingClientRect(),x=r.left+Math.random()*r.width,y=r.top+Math.random()*r.height;['pointerdown','pointermove','pointerup','mousedown','mouseup','click'].forEach(t=>c.dispatchEvent(new (t[0]=='p'&&window.PointerEvent?PointerEvent:MouseEvent)(t,{bubbles:true,clientX:x,clientY:y,pointerId:1})))}
document.dispatchEvent(new KeyboardEvent('keydown',{key:['1','2','3','4','7','8',' ','ArrowLeft','ArrowRight'][Math.floor(Math.random()*9)],bubbles:true}))},260)})()"""
FPS="new Promise(r=>{let k=0,o=performance.now();const f=t=>{k++;t-o<1500?requestAnimationFrame(f):r(Math.round(k/((t-o)/1000)))};requestAnimationFrame(f)})"
tab=lambda t:b.js(f"[...document.querySelectorAll('header button')].find(e=>e.textContent.trim().startsWith('{t}')).click()")
bad=0
def ket(n):
    global bad; x=b.js(CK); f=b.js(FPS)
    if b.err: x['err']=list(dict.fromkeys(b.err))[:3]; b.err=[]
    print(f'  {n}: {f} khung/giây',json.dumps(x,ensure_ascii=False) if x else 'ok',flush=True); bad+=bool(x)
for f in sys.argv[4:]:
    print(V,W,f); b.go(f'http://localhost:8790/game/{f}.html?gv=1'); b.wait("document.querySelector('header button')"); b.w(1200)
    for t in('2.','3.'): tab(t); b.w(500); b.js(BOT); b.w(5000); b.js('clearInterval(__bot)'); ket(t)
    for g in('td','fish','meteor','meteor-sent','sky','sky-spell','whack'):
        tab('3.'); b.w(400); tab('5.'); b.w(700)
        if not b.js(f"!!document.querySelector('[data-play={g}]')"): print('  thiếu',g); continue
        b.js(f"document.querySelector('[data-play={g}]').click()"); b.w(1500); b.js(BOT); b.w(5000); b.js('clearInterval(__bot)'); ket(g); b.shot(f'/tmp/tv/p-{V}-{f}-{g}.jpg')
    for md,sub in(('tank','action'),('fight','action'),('sport','sport')):
        tab('3.'); b.w(400); tab('4.'); b.w(700); b.js(f"(()=>{{const e=document.querySelector('[data-sub={sub}]')||document.querySelector('[data-sub]');e&&e.click()}})()"); b.w(600)
        b.js("(()=>{const v=[...document.querySelectorAll('main button')].find(e=>/ĐẤU VỚI MÁY/.test(e.textContent));if(v)v.click()})()"); b.w(400)
        b.js(f"document.querySelector('[data-mode={md}]').click()" if sub=='action' else "[...document.querySelectorAll('main button')].find(e=>/VÀO SÂN/.test(e.textContent)).click()")
        b.w(1500); b.js(BOT); b.w(6000); b.js('clearInterval(__bot)'); ket('4 '+md); b.shot(f'/tmp/tv/p-{V}-{f}-4{md}.jpg')
b.close(); print('LỖI',bad)
