"""Nghe hết mới qua: lần chạm đầu, nút khoá / mở, tắt tiếng, thẻ từ; truyện + sách của bài 1–3.   (http.server 8765)"""
import json,sys,time,random
from playwright.sync_api import sync_playwright
B='http://localhost:8765/'; bad=[]; n=0
def T(x,c,e=''):
    global n; n+=1; print('PASS' if c else 'FAIL',x,e if not c else '',flush=True); c or bad.append(x)
H="""(()=>{const P=HTMLMediaElement.prototype,pl=P.play,pa=P.pause;window.__cat=0;window.__a=null;P.play=function(){this.defaultPlaybackRate=this.playbackRate=2;__a=this;this.__p=1;return pl.call(this)};P.pause=function(){if(this.__p&&!this.ended&&!this.paused)__cat++;return pa.call(this)}})()"""
rout=lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort()
with sync_playwright() as p:
    b=p.chromium.launch()   # chặn tự phát tiếng như trình duyệt thật
    c=b.new_context(viewport={'width':1100,'height':860}); c.add_init_script(H); pg=c.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x))); pg.route('**/*',rout)
    pg.goto(B+'game/quoc-hoc-hue.html'); pg.wait_for_selector('[data-title]'); pg.wait_for_timeout(600)
    ban=lambda:pg.locator('[data-nghe-ban]').count(); G=pg.locator('section button.font-pixel').last
    T('chưa chạm: nút không mờ',ban()==0); G.click(); pg.wait_for_timeout(300)
    T('chạm lần đầu: đọc câu mở đầu, chưa chuyển cảnh',pg.locator('[data-title]').count()==1 and ban()==1 and pg.evaluate('!!__a&&!__a.paused')); T('có lời nhắc',pg.locator('#nghe-nhac').is_visible()); pg.screenshot(path='/tmp/nghe1.png')
    for _ in range(12): G.click(force=True); pg.wait_for_timeout(60)
    T('bấm liên tục: vẫn ở cảnh cũ, giọng không bị cắt',pg.locator('[data-title]').count()==1 and pg.evaluate('__cat')==0)
    pg.wait_for_function("()=>!document.querySelector('[data-nghe-ban]')",timeout=25000); T('đọc xong nút sáng lại',True); G.click(); pg.wait_for_selector('[data-ask]',timeout=4000); T('bấm lại thì qua cảnh sau',True)
    pg.wait_for_timeout(700); pg.locator('button[data-ok=true]').click(force=True); T('chưa nghe hết câu hỏi: chưa chọn được',pg.locator('[data-tag=ask]').count()==0)
    pg.locator('button[aria-label^="Nghe"]').first.click(); pg.wait_for_timeout(200); T('nút Nghe lại luôn bấm được',pg.evaluate('!__a.paused'))
    pg.locator('header button',has_text='3.').click(); pg.wait_for_selector('[data-start=flash]'); pg.click('[data-start=flash]'); pg.wait_for_timeout(120); t=pg.inner_text('[data-mode=flash] p'); pg.click('[aria-label="Thẻ sau"]',force=True); T('thẻ từ: chưa nghe hết chưa lật',pg.inner_text('[data-mode=flash] p')==t); pg.wait_for_timeout(1500); pg.click('[aria-label="Thẻ sau"]'); pg.wait_for_timeout(150); T('thẻ từ: nghe xong thì sang thẻ',pg.inner_text('[data-mode=flash] p')!=t); T('không lỗi JS',not e,e[:2]); c.close()
    # tắt tiếng
    c=b.new_context(viewport={'width':390,'height':800}); pg=c.new_page(); pg.route('**/*',rout); pg.goto(B+'site.json'); pg.evaluate("localStorage.setItem('rq-muted','1')"); pg.goto(B+'game/westminster-school.html'); pg.wait_for_selector('[data-title]'); G=pg.locator('section button.font-pixel').last; pg.wait_for_timeout(500); G.click(force=True); pg.wait_for_timeout(900)
    T('tắt tiếng: vẫn chờ đọc chữ',pg.locator('[data-title]').count()==1 and 'Đọc hết' in pg.inner_text('#nghe-nhac')); pg.wait_for_function("()=>!document.querySelector('[data-nghe-ban]')",timeout=30000); G.click(); pg.wait_for_selector('[data-ask]',timeout=4000); T('tắt tiếng: hết giờ đọc thì qua được',True); c.close()
    # truyện bài 1, 2, 3
    for L in('bai-01','bai-02','bai-03'):
        c=b.new_context(viewport={'width':1100,'height':860}); c.add_init_script(H); pg=c.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x))); pg.route('**/*',rout); pg.goto(B+f'lesson.html?id={L}'); pg.wait_for_selector('#btnStart:enabled'); T(L+' ẩn nút Bỏ qua truyện khi chưa xem',not pg.locator('#btnSkip').is_visible()); pg.click('#btnStart'); pg.wait_for_timeout(500)
        i=pg.inner_text('#count'); 
        if pg.locator('#btnNext').is_visible():
            for _ in range(10): pg.locator('#btnNext').click(force=True); pg.wait_for_timeout(50)
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); T(L+' bấm Tiếp liên tục: vẫn ở cảnh cũ',pg.inner_text('#count')==i and pg.evaluate('__cat')==0,(i,pg.inner_text('#count')))
        t0=time.time(); k=0
        while time.time()-t0<150 and k<7:   # đi 7 cảnh, luôn bấm loạn
            cu=pg.inner_text('#count')
            for s in('.story-btn','.kid','.skip-task','#btnNext'):
                q=pg.locator(s); q=q.nth(random.randrange(q.count())) if q.count() else q
                if q.count() and q.is_visible() and q.is_enabled(): q.click(force=True); break
            pg.wait_for_timeout(120)
            if not pg.locator('#start').is_hidden(): break
            if pg.inner_text('#count')!=cu: k+=1
        T(L+' đi tiếp được, không giọng nào bị cắt',k>=5 and pg.evaluate('__cat')==0,(k,pg.evaluate('__cat'))); T(L+' không lỗi JS',not e,e[:2])
        # sách
        pg.goto(B+f'lesson.html?id={L}#doc-sach'); pg.reload(); pg.wait_for_timeout(1500)
        if pg.locator('#bookView').is_visible():
            pg.click('#bkPara'); pg.wait_for_timeout(500); P=pg.inner_text('#bkPos'); pg.evaluate('__cat=0')
            for _ in range(8): pg.locator('#bkNext').click(force=True); pg.wait_for_timeout(50)
            T(L+' sách: đang đọc đoạn, bấm Tiếp không nhảy câu',pg.inner_text('#bkPos')==P and pg.evaluate('__cat')==0,(P,pg.inner_text('#bkPos')))
            pg.click('#bkPara'); pg.wait_for_timeout(60); pg.click('#bkPara'); pg.wait_for_timeout(60); pg.click('#bkPara'); pg.wait_for_timeout(60); pg.click('#bkPara'); pg.evaluate('__cat=0')
            seq=[pg.inner_text('#bkPos')]; t0=time.time()
            while time.time()-t0<14:
                x=pg.inner_text('#bkPos')
                if x!=seq[-1]: seq.append(x)
                pg.wait_for_timeout(60)
            nums=[int(x.split('câu ')[1].split('/')[0]) for x in seq if x.startswith(seq[0].split(' ·')[0])]; T(L+' sách: bật tắt nhanh vẫn đọc từng câu theo thứ tự',nums==list(range(nums[0],nums[0]+len(nums))) and len(nums)>1 and pg.evaluate('__cat')==0,(seq,pg.evaluate('__cat')))
        c.close()
    b.close()
print(f'{n-len(bad)}/{n}',bad); sys.exit(bool(bad))
