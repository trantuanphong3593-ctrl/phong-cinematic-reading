"""Đi hết Intro bài 51 như học sinh, chụp từng cảnh. python3 thu.py [pc|ph|nho|ngang ...]"""
import sys,time
from playwright.sync_api import sync_playwright
VP={'pc':(1100,900),'ph':(390,844),'nho':(320,640),'ngang':(844,390)}; bad=0
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for tag in(sys.argv[1:] or VP):
        w,h=VP[tag]; c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5); p=c.new_page(); err=[]; p.on('pageerror',lambda e:err.append(str(e))); c.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True}))
        p.add_init_script("localStorage['rq-who']=JSON.stringify({lop:'8',ten:'Em Thử',khac:true})"); p.goto('http://localhost:8765/game/can-gio-forest.html'); p.wait_for_timeout(1800)
        S=lambda k:p.screenshot(path=f'/tmp/s/51-{tag}-{k}.png'); st=lambda:p.evaluate("(()=>{const c=document.querySelector('canvas[data-scene]');return c.dataset.scene+':'+c.dataset.step})()")
        def tap(sel,until,tm=40):
            t=time.time()
            while time.time()-t<tm:
                if until(st()): return
                e=p.locator(sel); 
                if e.count(): 
                    try: e.last.click(timeout=800)
                    except Exception: pass
                p.wait_for_timeout(350)
            raise SystemExit(f'kẹt ở {st()} {sel}')
        def wait(f,tm=40):
            t=time.time()
            while time.time()-t<tm:
                if f(st()): return
                p.wait_for_timeout(100)
            raise SystemExit('chờ mãi '+st())
        S('1'); tap('section button.font-pixel',lambda s:s.startswith('visit')); p.wait_for_timeout(800); S('2')
        t=time.time()
        while 'not there' not in p.inner_text('section') and time.time()-t<20: p.locator('button[data-ok=false]').click(); p.wait_for_timeout(400)
        S('2b'); tap('button[data-ok=true]',lambda s:s=='visit:askOk'); p.wait_for_timeout(1300); S('3'); p.wait_for_timeout(1500); S('3b'); wait(lambda s:s=='visit:hold')
        t=time.time(); k=0
        while st()=='visit:hold' and time.time()-t<60:
            q=p.locator('.hold-btn').bounding_box(); p.mouse.move(q['x']+40,q['y']+20); p.mouse.down(); p.wait_for_timeout(1700); 
            if st()=='visit:hold' and int(p.locator('[data-trip]').get_attribute('data-trip') or 0)>3: k+=1; S(f'4{k}')
            p.mouse.up(); p.wait_for_timeout(100)
        p.wait_for_timeout(500); S('5'); wait(lambda s:s=='visit:done'); tap('section button.font-pixel',lambda s:s.startswith('cards')); wait(lambda s:s=='cards:open')
        for i in range(3):
            t=time.time()
            while p.locator(f'[data-spot="{i}"][aria-pressed=false]').count() and time.time()-t<30:
                try: p.locator(f'[data-spot="{i}"]').click(timeout=600)
                except Exception: pass
                p.wait_for_timeout(300)
            if i==1: p.wait_for_timeout(500); S('6')
        wait(lambda s:s=='cards:done'); p.wait_for_timeout(200); tap('section button.font-pixel',lambda s:s.startswith('finish')); p.wait_for_timeout(1000); S('7')
        t=time.time()
        while '#bai-hoc' not in p.url and p.locator('canvas[data-scene]').count() and time.time()-t<30: p.locator('section button.font-pixel').last.click(); p.wait_for_timeout(500)
        p.wait_for_timeout(1000); S('8'); o=p.evaluate("document.documentElement.scrollWidth-innerWidth"); print(tag,'xong, lỗi:',err[:3],'tràn ngang',o); bad+=len(err)+(o>0); c.close()
    b.close()
sys.exit(bad>0)
