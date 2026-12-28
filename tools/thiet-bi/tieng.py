"""python3 tieng.py [trang...] (máy chủ 8790): vào từ danh sách thì truyện tự đọc; mở thẳng thì hiện nút Bấm để nghe, chạm là đọc."""
import sys,glob,os
from playwright.sync_api import sync_playwright
G=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..'); B='http://localhost:8790/'
HOOK="(()=>{const pl=HTMLMediaElement.prototype.play;window.__p=[];HTMLMediaElement.prototype.play=function(){const o={k:/^data:audio.wav/.test(this.src)?126:999,t:Math.round(performance.now()),r:'?'};__p.push(o);const p=pl.apply(this,arguments);p.then(()=>o.r='ok',e=>o.r=e.name);return p}})()"
P=sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(G+'/game/*.html')) if '__nghe=' in open(f,encoding='utf8').read()]
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',ignore_default_args=['--mute-audio'],args=['--autoplay-policy=document-user-activation-required'])
    for f in P:
        u=f if '.html' in f else f'game/{f}.html'; er=[]; e=[]
        c=b.new_context(viewport={'width':1366,'height':700}); c.add_init_script(HOOK); g=c.new_page(); g.on('pageerror',lambda x:er.append(str(x)[:80]))
        g.goto(B+u); g.wait_for_selector('canvas',state='attached'); g.wait_for_timeout(1500)
        if not g.locator('#bam-nghe').is_visible(): e.append('không hiện nút')
        if f==P[0]: g.screenshot(path='/tmp/bam.png')
        if [x for x in g.evaluate('__p') if x['k']>200 or x['r']=='ok']: e.append('đọc trước khi chạm?')
        try: g.locator('#bam-nghe').click(timeout=1500)
        except Exception: e.append('không bấm được')
        g.wait_for_timeout(700); r=[x for x in g.evaluate('__p') if x['k']>200]
        if len(r)!=1 or r[0]['r']!='ok': e.append(('sau chạm',r))
        if g.locator('#bam-nghe').is_visible(): e.append('nút không ẩn')
        c.close()
        c=b.new_context(viewport={'width':1366,'height':700}); c.add_init_script(HOOK); g=c.new_page(); g.on('pageerror',lambda x:er.append(str(x)[:80])); g.goto(B+'site.json')
        g.evaluate("u=>{document.body.innerHTML='<a id=x style=\"font-size:60px\">vào</a>';x.href=u}",B+u); g.click('#x'); g.wait_for_selector('canvas',state='attached'); g.wait_for_timeout(1500)
        r=[x for x in g.evaluate('__p') if x['k']>200]
        if not r or r[0]['r']!='ok': e.append(('từ menu không tự đọc',r))
        if g.locator('#bam-nghe').count() and g.locator('#bam-nghe').is_visible(): e.append('nút hiện thừa')
        c.close(); e+=er; bad+=bool(e); print(f,'✔' if not e else e,flush=True)
print('CHƯA ĐẠT',bad,'/',len(P))
