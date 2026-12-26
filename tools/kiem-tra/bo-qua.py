"""Nút Bỏ qua: em chưa xem thì không thấy, em xem hết 1 lần mới thấy (theo từng học sinh); bấm Bỏ qua đi hết Intro mọi bài mà không kẹt.  (http.server 8765)"""
import json,sys,asyncio,os
from playwright.async_api import async_playwright
B='http://localhost:8765/'; bad=[]; n=0; A=json.dumps({'lop':'7/1','stt':'60','ten':'Em A'}); C=json.dumps({'lop':'7/1','stt':'61','ten':'Em B'})
def T(x,c,e=''):
    global n; n+=1; print('PASS' if c else 'FAIL',x,e if not c else '',flush=True); c or bad.append(x)
rout=lambda r:asyncio.ensure_future(r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
MK=open('tools/kiem-tra/bam-nhanh.py').read().split('MONKEY="""')[1].split('"""')[0].replace('NHIP','260').replace('const Z=()=>','setInterval(()=>{const s=document.querySelector("[data-bo-cau],#btnBo:not([hidden])");s&&s.click()},190);const Z=()=>')
async def one(b,l,sem):
    async with sem:
        k,p=l['id'],l['intro']; c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:90])); await pg.route('**/*',rout)
        await pg.goto(B+'site.json'); await pg.evaluate("([k,a])=>{localStorage.setItem('rq-who',a);localStorage.setItem('rq-gate-v1',JSON.stringify({[k]:{'7/1|60':{intro:1}}}))}",[k,A]); await pg.goto(B+p); await pg.wait_for_selector('[data-bo-qua]'); await pg.wait_for_timeout(700); ov=await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
        if k in('bai-10','bai-42'): await pg.screenshot(path=f'/tmp/bq-{k}.png')
        await pg.evaluate(MK); t=0; ok=0
        while t<90:
            await pg.wait_for_timeout(500); t+=.5
            if await pg.evaluate('window.__xong||0'): ok=1; break
        if not ok: await pg.screenshot(path=f'/tmp/bq-ket-{k}.png')
        T(f'{k} bỏ qua tới cuối trong {t:.0f} giây',ok and not er and ov<=1,(ok,er[:1],ov)); await c.close()
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); L=[l for l in json.load(open('lessons/index.json'))['lessons'] if l['number']>3]
        c=await b.new_context(viewport={'width':1100,'height':860}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); await pg.route('**/*',rout); U=B+'game/quoc-hoc-hue.html'
        await pg.goto(B+'site.json'); await pg.evaluate("a=>localStorage.setItem('rq-who',a)",A); await pg.goto(U); await pg.wait_for_selector('[data-title]'); T('em A chưa xem: không có nút Bỏ qua',await pg.locator('[data-bo-qua]').count()==0)
        await pg.evaluate("localStorage.setItem('rq-gate-v1',JSON.stringify({'bai-42':{'7/1|60':{intro:1}}}))"); await pg.reload(); await pg.wait_for_selector('[data-title]'); T('em A đã xem hết: có nút',await pg.locator('[data-bo-qua]').count()==1)
        await pg.locator('section button.font-pixel').last.click(); await pg.wait_for_timeout(500); T('đang đọc: nút chính vẫn khoá',await pg.locator('[data-nghe-ban]').count()==1); await pg.click('[data-bo-cau]'); await pg.wait_for_timeout(250); T('bấm Bỏ qua câu: nút sáng ngay',await pg.locator('[data-nghe-ban]').count()==0); await pg.locator('section button.font-pixel').last.click(); await pg.wait_for_selector('[data-ask]',timeout=3000)
        await pg.wait_for_timeout(700); await pg.click('[data-bo-cau]'); await pg.wait_for_timeout(200); await pg.locator('button[data-ok=true]').click(); await pg.wait_for_selector('[data-tag=ask]'); await pg.click('[data-bo-cau]'); await pg.wait_for_selector('.hold-btn',timeout=2000); T('câu hỏi: bỏ qua rồi chọn được, sang bước giữ nút',True)
        await pg.click('[data-bo-het]'); await pg.wait_for_selector('h3[lang=en]',timeout=3000); T('Vào bài học: sang tab 2',True)
        await pg.evaluate("a=>localStorage.setItem('rq-who',a)",C); await pg.goto(U+'?x=1'); await pg.wait_for_selector('[data-title]'); T('em B dùng chung máy, chưa xem: không có nút',await pg.locator('[data-bo-qua]').count()==0)
        await pg.goto(U+'?gv=1'); await pg.wait_for_selector('[data-title]'); T('giáo viên ?gv=1: có nút',await pg.locator('[data-bo-qua]').count()==1); await pg.goto(U+'?gv=0'); T('không lỗi JS',not er,er[:2])
        for i in(1,2,3):
            k=f'bai-0{i}'; await pg.evaluate("a=>{localStorage.setItem('rq-who',a);localStorage.removeItem('rq-gate-v1');localStorage.removeItem('rq-gv')}",A); await pg.goto(B+f'lesson.html?id={k}'); await pg.wait_for_selector('#btnStart:enabled'); h0=await pg.evaluate("document.getElementById('btnSkip').hidden"); await pg.evaluate("k=>localStorage.setItem('rq-gate-v1',JSON.stringify({[k]:{'7/1|60':{intro:1}}}))",k); await pg.reload(); await pg.wait_for_selector('#btnStart:enabled'); h1=await pg.evaluate("document.getElementById('btnSkip').hidden"); await pg.evaluate("a=>localStorage.setItem('rq-who',a)",C); await pg.reload(); await pg.wait_for_selector('#btnStart:enabled'); h2=await pg.evaluate("document.getElementById('btnSkip').hidden"); T(f'{k} truyện: A chưa xem ẩn, A đã xem hiện, B ẩn',(h0,h1,h2)==(True,False,True),(h0,h1,h2))
        await pg.goto(B+'intro-bai-03.html'); await pg.wait_for_timeout(800); h=await pg.locator('#btnBo').is_visible(); await pg.evaluate("localStorage.setItem('rq-intro-bai-03:7/1|61','1')"); await pg.reload(); await pg.wait_for_timeout(900); T('game Intro bài 3: chỉ em đã xem mới có nút',not h and await pg.locator('#btnBo').is_visible()); await pg.screenshot(path='/tmp/bq-3.png'); await pg.click('#btnBo'); await pg.wait_for_timeout(300); T('game Intro bài 3: bỏ qua thì nút sáng',await pg.locator('[data-nghe-ban]').count()==0)
        for f in sorted(x for x in os.listdir('game') if x.startswith('grammar-')):
            await pg.goto(B+'game/'+f); await pg.wait_for_selector('[data-hero=ben]'); await pg.click('[data-hero=ben]'); await pg.click('[data-start-story]'); await pg.wait_for_selector('[data-dialog]'); a=await pg.locator('[data-bo-cau]').count(); tp=await pg.evaluate("document.title"); await pg.evaluate("localStorage.setItem('rq-gv','1')"); await pg.reload(); await pg.wait_for_selector('[data-start-story]')
            if await pg.locator('[data-start-story]').is_disabled(): await pg.click('[data-hero=ben]')
            await pg.click('[data-start-story]'); await pg.wait_for_selector('[data-bo-cau]'); t=await pg.inner_text('[data-dialog] [lang=en]'); await pg.click('[data-bo-cau]'); await pg.wait_for_timeout(200); T(f+' chưa xem không có nút, đã xem bấm qua câu được',a==0 and (await pg.locator('[data-dialog]').count()==0 or await pg.inner_text('[data-dialog] [lang=en]')!=t),a); await pg.evaluate("localStorage.removeItem('rq-gv')")
        await c.close(); sem=asyncio.Semaphore(4); await asyncio.gather(*[one(b,l,sem) for l in L]); await b.close(); print(f'{n-len(bad)}/{n}',bad); sys.exit(bool(bad))
asyncio.run(main())
