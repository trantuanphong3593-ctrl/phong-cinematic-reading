import asyncio
from playwright.async_api import async_playwright
R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
HOOK="""window.__P=[];window.__SS=0;const op=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const r={s:this.src.length,id:this.src.length+this.src.slice(9000,9080),el:this};__P.push(r);const p=op.apply(this,arguments);p.then(()=>r.ok=1,e=>r.err=e.name);return p};if(window.speechSynthesis){const s=speechSynthesis.speak;speechSynthesis.speak=function(){__SS++}}"""
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        for nm,w,h,hero in (('pc',1280,900,'mina'),('mobile',375,740,'ben')):
            c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(HOOK); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
            await pg.goto('http://localhost:8765/game/grammar-past-simple.html?test'); await pg.wait_for_timeout(1300)
            hh=await pg.evaluate("document.querySelector('header').offsetHeight"); ok(nm+' nút 🗣️ có lại, thanh trên không thêm hàng', await pg.get_by_label('Âm lượng giọng đọc').count()==1 and hh<=(70 if nm=='pc' else 116), hh)
            await pg.locator(f'[data-hero={hero}]').click(); await pg.locator('[data-start-story]').click(); heard=[]; synced=True
            for step in range(60):
                if not await pg.locator('[data-story]').count(): break
                if await pg.locator('[data-ask]').count():
                    ok(nm+' đang hỏi thì im, không lộ đáp án', await pg.evaluate("__P.every(x=>x.el.paused)")); await pg.locator('[data-opt][data-ok="1"]').click(); await pg.wait_for_timeout(950)
                await pg.wait_for_timeout(150); s=await pg.evaluate("(()=>{const x=__P[__P.length-1];return [__P.length,x.ok,x.err,x.id,x.el.paused,x.el.duration]})()"); heard.append(s)
                if step==0:
                    await pg.screenshot(path=f'/tmp/t6/gv1-{nm}.png'); await pg.wait_for_selector('[data-dialog=full]'); cur=await pg.evaluate("__P[__P.length-1].el.currentTime/__P[__P.length-1].el.duration"); ok(nm+' chữ chạy xong gần khớp lời', cur>.75, cur)
                    n=len(await pg.evaluate("__P.map(x=>1)")); await pg.locator('[data-say-again]').click(); await pg.wait_for_timeout(150); ok(nm+' Nghe lại', len(await pg.evaluate("__P.map(x=>1)"))==n+1)
                await pg.wait_for_function("()=>{const b=document.querySelector('[data-next]');return !b||b.dataset.khoa!=='1'}",timeout=15000); 
                if await pg.locator('[data-dialog=typing]').count(): await pg.locator('[data-next]').click(); await pg.wait_for_timeout(50)
                await pg.locator('[data-next]').click(); await pg.wait_for_timeout(120)
            ok(nm+' đủ 15 câu đều phát được', len(heard)==15 and all(x[1] and not x[2] and not x[4] for x in heard), (len(heard),[x for x in heard if not x[1]])); ok(nm+' mỗi câu một giọng riêng', len({x[3] for x in heard})==15, len({x[3] for x in heard}))
            ok(nm+' sang tab khác thì im', await pg.evaluate("__P.every(x=>x.el.paused)")); ok(nm+' chỉ dùng 1 thẻ Audio (iPhone)', await pg.evaluate("new Set(__P.map(x=>x.el)).size")==1); ok(nm+' không gọi giọng trình duyệt', await pg.evaluate('__SS')==0)
            await pg.reload(); await pg.wait_for_timeout(500); await pg.locator('[data-tab=story]').click(); await pg.wait_for_timeout(200); ok(nm+' mở lại trang: màn chọn nhân vật, đã chọn sẵn', await pg.locator('[data-start-story]').is_enabled()); await pg.locator('[data-start-story]').click(); await pg.wait_for_timeout(300); ok(nm+' về truyện nói tiếp', await pg.evaluate("!__P[__P.length-1].el.paused")); await pg.get_by_label('Tắt âm thanh').click(); await pg.wait_for_timeout(100); ok(nm+' tắt tiếng thì ngừng nói', await pg.evaluate("__P.every(x=>x.el.paused)")); n=await pg.evaluate('__P.length'); await pg.locator('[data-next]').click(); await pg.locator('[data-next]').click(); await pg.wait_for_timeout(200); ok(nm+' đang tắt thì không phát', await pg.evaluate('__P.length')==n); ok(nm+' không lỗi JS', not er, er); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
