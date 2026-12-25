"""Truyện Grammar: bấm liên tục không cắt giọng, đi hết được truyện.  (http.server 8765; giọng nhanh gấp 6)"""
import sys,glob,os
from playwright.sync_api import sync_playwright
bad=[]
H="""(()=>{const P=HTMLMediaElement.prototype,pl=P.play,pa=P.pause;window.__cat=0;window.__doc=0;P.play=function(){this.defaultPlaybackRate=this.playbackRate=6;__doc++;return pl.call(this)};P.pause=function(){if(!this.ended&&!this.paused&&this.duration>.5&&this.currentTime<this.duration-.15)__cat++;return pa.call(this)}})()"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for f in sys.argv[1:] or sorted(os.path.basename(x) for x in glob.glob('game/grammar-*.html')):
        for mute in(0,1):
            c=b.new_context(viewport={'width':1000,'height':860}); c.add_init_script(H+(";localStorage.setItem('rq-muted','1')" if mute else '')); pg=c.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x))); pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
            pg.goto('http://localhost:8765/game/'+f); pg.wait_for_selector('[data-hero=ben]'); pg.click('[data-hero=ben]'); pg.click('[data-start-story]'); pg.wait_for_selector('[data-dialog]'); t=pg.inner_text('[data-dialog] [lang=en]')
            for _ in range(5): pg.click('[data-next]'); pg.wait_for_timeout(15)
            giu=pg.inner_text('[data-dialog] [lang=en]')==t; n=0; ok=0
            if mute: pg.wait_for_function("()=>document.querySelector('[data-next]').dataset.khoa==='0'",timeout=12000); pg.click('[data-next]'); pg.click('[data-next]'); pg.wait_for_timeout(200); ok=pg.inner_text('[data-dialog] [lang=en]')!=t
            else:
                while n<2600:
                    n+=1
                    if not pg.locator('[data-story]').count(): ok=1; break
                    pg.evaluate("()=>{const g=document.querySelector('[data-word][data-wrong=\"1\"]:not([disabled])')||document.querySelector('[data-opt][data-ok=\"1\"]:not([disabled])')||document.querySelector('[data-next]');g&&g.click()}"); pg.wait_for_timeout(45)
            r=(giu and ok and not e and not pg.evaluate('__cat')); bad+=[] if r else [f]; print('PASS' if r else 'FAIL',f,'tắt tiếng' if mute else f"đọc {pg.evaluate('__doc')} cắt {pg.evaluate('__cat')}",'' if r else (giu,ok,e[:1]),flush=True); c.close()
    b.close()
sys.exit(bool(bad))
