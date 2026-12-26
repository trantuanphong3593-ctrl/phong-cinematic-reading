import json,sys
from playwright.sync_api import sync_playwright
# đi hết truyện: bấm mọi nút đang hiện trong khung cảnh
with sync_playwright() as p:
    b=p.chromium.launch()
    for L in sys.argv[1:]:
        c=b.new_context(viewport={'width':1280,'height':850}); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True}))
        pg.goto('http://localhost:8765/site.json'); pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'9/5',stt:3,ten:'A'})"); pg.goto(f'http://localhost:8765/lesson.html?id={L}'); pg.wait_for_function("!document.getElementById('btnStart').disabled"); log=[]
        for k in range(600):
            t=pg.evaluate("""()=>{const v=e=>e&&!e.disabled&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden';for(const s of ['.skip-task','#btnStart','#btnNext']){const e=document.querySelector(s);if(v(e)){e.click();return s}}
            for(const e of document.querySelectorAll('button'))if(v(e)&&!/EN|VI|🔊|🔇|🗣|Nghe lại|Nghĩa|Đọc|Về|◀|Trước/.test(e.innerText)&&e.innerText.trim()&&!e.closest('header,nav')){e.click();return e.className+'|'+e.innerText.slice(0,25)}return ''}""")
            if t and (not log or log[-1]!=t): log.append(t)
            pg.wait_for_timeout(400)
            if pg.evaluate("localStorage['rq-gate-v1']"): break
        print(L,k,pg.evaluate("localStorage['rq-gate-v1']"),er,[x for x in log if '|' in x]); pg.screenshot(path=f'/tmp/s3-{L}.png')
