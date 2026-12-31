"""Đi hết phần truyện bài 56 như học sinh, chụp từng cảnh vào /tmp/s. python3 thu.py [pc|ph|nho|ngang] [mina|ben]"""
import sys,time
from playwright.sync_api import sync_playwright
VP={'pc':(1100,900),'ph':(390,844),'nho':(320,640),'ngang':(844,390),'lap':(1366,657)}; tag=sys.argv[1] if len(sys.argv)>1 else 'pc'; ai=sys.argv[2] if len(sys.argv)>2 else 'mina'
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); w,h=VP[tag]; c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5 if w<900 else 1); p=c.new_page(); err=[]; p.on('pageerror',lambda e:err.append(str(e))); c.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True}))
    p.add_init_script("localStorage['rq-who']=JSON.stringify({lop:'6',ten:'Em Thử',khac:true})"); p.goto('http://localhost:8765/game/new-year-tet-customs.html'); k=0
    st=lambda:p.evaluate("(()=>{const c=document.querySelector('canvas[data-scene]');return c.dataset.scene+':'+c.dataset.step})()")
    def shot(n): global k; k+=1; p.screenshot(path=f'/tmp/s/56-{tag}-{k:02d}-{n}.jpg',type='jpeg',quality=80)
    def wait(f,tm=60):
        t=time.time()
        while time.time()-t<tm:
            if f(st()): return
            p.wait_for_timeout(100)
        raise SystemExit('chờ mãi '+st())
    def bam(sel,f):
        t=time.time()
        while time.time()-t<40:
            if f(st()): return
            try: p.locator(sel).click(timeout=500)
            except Exception: pass
            p.wait_for_timeout(250)
        raise SystemExit(f'kẹt {st()} {sel}')
    p.wait_for_timeout(1800); shot('chao'); bam(f'[data-hero={ai}]',lambda s:s.startswith('s1'))
    for n in(1,2,3):
        last=''
        while st().endswith('read'):
            q=p.locator('[data-line]').inner_text()
            if q!=last: last=q; p.wait_for_timeout(2300); shot('doc')
            p.wait_for_timeout(150)
        p.wait_for_timeout(1200); shot('hoi'); t=time.time()
        while time.time()-t<20 and not p.evaluate("!!document.querySelector('.ring-rose-400')"):
            try: p.locator('[data-ok=false]').click(timeout=500)
            except Exception: pass
            p.wait_for_timeout(200)
        p.wait_for_timeout(250); shot('sai'); bam('[data-ok=true]',lambda s:not s.endswith('ask')); p.wait_for_timeout(2300); shot('dung'); wait(lambda s:s.endswith('done')); p.wait_for_timeout(1200); shot('xong')
        if n<3: bam('text=CẢNH TIẾP THEO',lambda s:s.startswith(f's{n+1}'))
    p.locator('[data-finish]').click(); p.wait_for_timeout(1200); shot('baihoc'); print(tag,p.url,'lỗi:',err[:3],'tràn ngang',p.evaluate("document.documentElement.scrollWidth-innerWidth"),'story',p.evaluate("localStorage.getItem('rq-stars-bai-56')")); b.close()
