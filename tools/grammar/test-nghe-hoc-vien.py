import asyncio
from playwright.async_api import async_playwright
R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
HOOK="""window.__P=[];window.__SS=0;const op=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const r={s:this.src.length,id:this.src.length+this.src.slice(9000,9080),el:this};__P.push(r);const p=op.apply(this,arguments);p.then(()=>r.ok=1,e=>r.err=e.name);return p};if(window.speechSynthesis){const s=speechSynthesis.speak;speechSynthesis.speak=function(){__SS++}}"""
L="(()=>{const x=__P[__P.length-1];return x?[__P.length,!!x.ok,x.err||'',x.el.paused,x.el.duration]:[0]})()"
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        for nm,w,h in (('pc',1280,900),('mobile',375,740)):
            c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(HOOK); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
            await pg.goto('http://localhost:8765/game/grammar-past-simple.html?test#hoc-vien'); await pg.wait_for_timeout(700); tot=0; bad=[]
            ov=lambda: pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
            for k in range(4):
                n=await pg.locator('[data-hear]').count(); tot+=n
                for i in range(n):
                    q=pg.locator('[data-hear]').nth(i); a=(await pg.evaluate(L))[0]; await q.click(); await pg.wait_for_timeout(110); s=await pg.evaluate(L)
                    if not (s[0]==a+1 and s[1] and not s[3] and await q.get_attribute('data-on')=='1'): bad.append((k,i,s))
                bx=await pg.evaluate("[...document.querySelectorAll('[data-hear]')].map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)})"); ok(f'{nm} thẻ {k+1}: {n} nút, đủ lớn để chạm, không tràn', n>0 and min(bx)>=43 and await ov(), (min(bx) if bx else 0)); await pg.mouse.move(2,300); await pg.screenshot(path=f'/tmp/t6/gh{k+1}-{nm}.png',full_page=True)
                if k==0: await pg.locator('[data-hear]').last.click(); await pg.wait_for_timeout(80); ok(nm+' bấm lần nữa thì dừng',(await pg.evaluate(L))[3])
                if k<3: await pg.locator('[data-hear]').first.click(); await pg.wait_for_timeout(80); await pg.locator('[data-card-next]').click(); await pg.wait_for_timeout(400); ok(f'{nm} sang thẻ {k+2} thì im',(await pg.evaluate(L))[3])
            ok(nm+' mọi nút đều phát', not bad, bad[:4]); await pg.locator('[data-understood]').click(); await pg.wait_for_timeout(300)
            for kd in 'vb':
                for sg in '+-?':
                    await pg.locator(f'[data-kind={kd}]').click(); await pg.locator(f'[data-sign="{sg}"]').click(); await pg.wait_for_timeout(60); n=await pg.locator('[data-hear]').count(); await pg.locator('[data-hear]').first.click(); await pg.wait_for_timeout(100); s=await pg.evaluate(L); ok(f'{nm} trạm 1 {kd}{sg}', n==2 and s[1] and not s[3], (n,s))
            ok(nm+' trạm 1 không tràn', await ov()); await pg.wait_for_timeout(900); await pg.screenshot(path=f'/tmp/t6/ghs1-{nm}.png')
            await pg.locator('[data-st="2"]').click(); REG={'play','clean','study','lock'}; g=0
            for k in range(8):
                v=await pg.locator('[data-verb]').get_attribute('data-verb'); a=(await pg.evaluate(L))[0]; await pg.locator('[data-basket="%d"]'%(1 if v in REG else 0)).click(); await pg.wait_for_timeout(520); s=await pg.evaluate(L); g+=s[0]==a+1 and s[1] and not s[3]; await pg.wait_for_timeout(1900)
            ok(nm+' trạm 2: Leo đọc 8/8 cặp', g==8, g); await pg.locator('[data-st="3"]').click(); g=0
            for k in range(4):
                await pg.locator(f'[data-flip="{k}"] [data-flip-btn]').click(); await pg.wait_for_timeout(100); await pg.locator(f'[data-flip="{k}"] [data-chk][data-ok="1"]').click(); await pg.wait_for_timeout(520); s=await pg.evaluate(L); g+=s[1] and not s[3] and await pg.locator(f'[data-flip="{k}"] [data-hear]').count()==1
            ok(nm+' trạm 3: đọc 4/4', g==4, g); await pg.locator('[data-st="4"]').click(); g=0
            for k,wd in enumerate((2,2,1,1)):
                await pg.locator(f'[data-bug="{k}"] [data-word="{wd}"]').click(); a=(await pg.evaluate(L))[0]; ok0=await pg.locator(f'[data-bug="{k}"] [data-hear]').count()==0; await pg.locator(f'[data-bug="{k}"] [data-fix][data-ok="1"]').click(); await pg.wait_for_timeout(520); s=await pg.evaluate(L); g+=ok0 and s[0]==a+1 and s[1] and not s[3]
            ok(nm+' trạm 4: sửa đúng mới đọc, 4/4', g==4, g); await pg.wait_for_timeout(700); await pg.screenshot(path=f'/tmp/t6/ghs4-{nm}.png',full_page=True); ok(nm+' trạm 4 không tràn', await ov())
            await pg.locator('[data-bug="0"] [data-hear]').click(); await pg.wait_for_timeout(80); await pg.locator('[data-tab=quiz]').click(); await pg.wait_for_timeout(150); ok(nm+' đổi tab thì im',(await pg.evaluate(L))[3]); await pg.locator('[data-tab=academy]').click(); await pg.get_by_label('Tắt âm thanh').click(); a=(await pg.evaluate(L))[0]; await pg.locator('[data-hear]').first.click(); await pg.wait_for_timeout(100); ok(nm+' tắt âm thanh: nút hiện 🔇, không phát', (await pg.evaluate(L))[0]==a and '🔇' in await pg.locator('[data-hear]').first.inner_text())
            ok(nm+' 1 thẻ Audio, không gọi giọng trình duyệt', await pg.evaluate("new Set(__P.map(x=>x.el)).size==1&&__SS==0")); ok(nm+' không lỗi JS', not er, er[:2]); await c.close()
        # iPhone: tiếng đầu tiên là câu tự đọc sau 0,35 giây
        c=await b.new_context(); await c.add_init_script(HOOK); pg=await c.new_page(); await pg.goto('http://localhost:8765/game/grammar-past-simple.html?test#hoc-vien'); await pg.wait_for_timeout(500); await pg.locator('[data-understood]').click(); await pg.locator('[data-st="4"]').click(); await pg.locator('[data-bug="0"] [data-word="2"]').click(); await pg.locator('[data-bug="0"] [data-fix][data-ok="1"]').click(); await pg.wait_for_timeout(600); z=await pg.evaluate("[__P.length,__P[1]&&__P[1].ok,__P[1]&&!__P[1].el.paused]"); ok('lần đầu tự đọc: mở khóa rồi phát', z==[2,1,True], z)
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
