"""python3 ben.py [trang...] : độ bền. Chuyển qua lại 5 phần và mở mọi trò chơi nhiều vòng trên một trang, đo bộ nhớ, số phần tử, số bộ nghe và khung hình sau mỗi vòng."""
import sys
from playwright.sync_api import sync_playwright
P=sys.argv[1:] or ['walking-bus','pham-tuyen','unlocking-2027','grammar-wh-questions']
FPS="ms=>new Promise(r=>{let n=0,t=performance.now(),m=0,l=t;const f=x=>{n++;m=Math.max(m,x-l);l=x;x-t<ms?requestAnimationFrame(f):r([Math.round(n*1000/(x-t)),Math.round(m)])};requestAnimationFrame(f)})"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--js-flags=--expose-gc'])
    for f in P:
        c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); g=c.new_page(); e=[]; g.on('pageerror',lambda x:e.append(str(x)[:150])); g.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
        s=c.new_cdp_session(g); s.send('Performance.enable'); g.goto(f'http://localhost:8790/game/{f}.html?gv=1'); g.wait_for_selector('header button'); q='header nav button' if 'grammar' in f else 'header button'
        def do(v):
            g.evaluate('window.gc&&gc()'); m={x['name']:x['value'] for x in s.send('Performance.getMetrics')['metrics']}; print(f,'vòng',v,'bộ nhớ %.0f MB'%(m['JSHeapUsedSize']/1e6),'phần tử',int(m['Nodes']),'bộ nghe',int(m['JSEventListeners']),'khung/giây, khựng ms',g.evaluate(FPS,1200),flush=True)
        g.wait_for_timeout(1500); do(0)
        L=[i for i in range(g.locator(q).count()) if g.locator(q).nth(i).inner_text().strip()[:2] in('1.','2.','3.','4.','5.')]
        for v in range(1,7):
            for i in L:
                g.locator(q).nth(i).evaluate('e=>e.click()'); g.wait_for_timeout(250)
            for k in [x.get_attribute('data-play') for x in g.locator('[data-play]').all()]:
                g.locator(q).nth(L[-1]).evaluate('e=>e.click()'); g.wait_for_timeout(120); g.locator(q).nth(L[0]).evaluate('e=>e.click()'); g.wait_for_timeout(120); g.locator(q).nth(L[-1]).evaluate('e=>e.click()'); g.wait_for_timeout(150)
                if g.locator(f'[data-play="{k}"]').count(): g.locator(f'[data-play="{k}"]').first.evaluate('e=>e.click()'); g.wait_for_timeout(700)
            g.locator(q).nth(L[0]).evaluate('e=>e.click()'); g.wait_for_timeout(600)
            if v in(1,3,6): do(v)
        print('  lỗi JS:',e[:3]); c.close()
    b.close()
