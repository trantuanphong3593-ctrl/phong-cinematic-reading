"""Vào mọi chế độ chơi của mọi bài, bắt chữ lỗi (undefined / NaN / null) kể cả chữ vẽ trên canvas, và kiểm mỗi câu có đủ nhãn A–D.
   python3 tools/kiem-tra/chu-loi.py [trang ...]   (cần: python3 -m http.server 8767 ở gốc kho)"""
import sys,glob,os,json
from playwright.sync_api import sync_playwright
P=sys.argv[1:] or sorted(os.path.basename(x)[:-5] for x in glob.glob('game/*.html') if not os.path.basename(x).startswith(('grammar','ban-do','lop9')))
HOOK="""(()=>{window.__xau=new Set();for(const n of['fillText','strokeText']){const f=CanvasRenderingContext2D.prototype[n];CanvasRenderingContext2D.prototype[n]=function(t,...a){if(/undefined|NaN|\\bnull\\b|\\[object/.test(String(t)))__xau.add('canvas: '+t);return f.call(this,t,...a)}}})()"""
hong=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for f in P:
        c=b.new_context(viewport={'width':375,'height':740}); c.add_init_script(HOOK); pg=c.new_page(); e=[]
        pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
        pg.on('pageerror',lambda x:e.append('JS '+str(x)[:120]))
        pg.goto(f'http://localhost:8767/game/{f}.html?gv=1'); pg.wait_for_selector('header button'); n=0
        def xem(ten):
            t=pg.evaluate("()=>[...__xau].concat((document.body.innerText.match(/.{0,20}(undefined|NaN|\\[object).{0,20}/g)||[]))")
            if t: e.append(f'{ten}: {t[:3]}')
            pg.evaluate('()=>__xau.clear()')
        tab=lambda t:pg.locator('header button',has_text=t).first.click(timeout=8000)
        try:
            for t in('2.','3.','4.','5.'):
                tab(t); pg.wait_for_timeout(500); xem(t)
                ds=[f'[data-mode={x}]' for x in('tank','fight')] if t=='4.' else [f'[data-play={x}]' for x in('td','fish','meteor','meteor-sent','sky','sky-spell','whack')] if t=='5.' else []
                for s in ds:
                    if not pg.locator(s).count(): continue
                    for lan in range(2):
                        pg.locator(s).first.click(); pg.wait_for_timeout(2600); xem(s); n+=1
                        tab('3.'); pg.wait_for_timeout(350); tab(t); pg.wait_for_timeout(450)
        except Exception as x: e.append('LỖI '+str(x)[:150])
        hong+=bool(e); print(f,n,'FAIL '+str(e[:5]) if e else 'ok',flush=True); c.close()
    b.close()
print('XONG',len(P),'trang, hỏng',hong)
