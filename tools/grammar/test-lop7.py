# Hai bài Grammar lớp 7: at/on/in và It + should. python3 tools/grammar/test-lop7.py   (máy chủ thử cổng 8765)
import asyncio, json, itertools
from playwright.async_api import async_playwright
R=[]; H=open(__file__.replace('test-lop7','test-giong')).read(); H=H[H.index('HOOK="""')+8:]; H=H[:H.index('"""')]
L="(()=>{const x=__P[__P.length-1];return x?[__P.length,!!x.ok,x.err||'',x.el.paused]:[0]})()"
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
T={'grammar-prepositions':('np-prepositions',[a+b for a in 'tp' for b in ('at','on','in')],['0t','0p'],['1at','1on','1in'],10,[3,3,4,4],['schoolYardBg','schoolLibraryBg','leoGuideSprite','heroSprite'],14),
   'grammar-distance-should':('np-distance-should',[a+b for a in 'ds' for b in '+-?'],['0d','0s'],['1+','1-','1?'],8,[0,3,2,2],['cycleLaneBg','crosswalkBg','leoTrafficSprite','heroSprite'],14)}
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        for page,(tid,keys,sa,sb,nsort,bugs,assets,nline) in T.items():
            for nm,w,h,hero in (('pc',1280,900,'ben'),('mobile',375,740,'mina')):
                n0=f'{tid} {nm}'; c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(H); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); sh=lambda n,f=True: g.screenshot(path=f'/tmp/s/T-{tid[3:7]}-{nm}-{n}.jpg',type='jpeg',full_page=f)
                ov=lambda: g.evaluate('document.documentElement.scrollWidth<=innerWidth'); coins=lambda: g.evaluate("(JSON.parse(localStorage['rq-juice-v1']||'{}').coins)||0"); st=lambda: g.evaluate(L)
                await g.goto(f'http://localhost:8765/game/{page}.html?test'); await g.evaluate("localStorage['rq-who']=JSON.stringify({lop:'7/1',stt:5,ten:'Hoc Sinh A'})"); await g.reload(); await g.wait_for_timeout(1200)
                await g.locator(f'[data-hero={hero}]').click(); await g.locator('[data-start-story]').click(); said=0; tot=0; hint=0
                for _ in range(60):
                    if not await g.locator('[data-story]').count(): break
                    if await g.locator('[data-ask]').count():
                        if await g.locator('[data-word]').count(): await g.locator('[data-word="1"]').click(); await g.wait_for_timeout(80); hint+=await g.locator('[data-hint]').count(); await g.locator('[data-wrong="1"]').click()
                        else: await g.locator('[data-opt][data-ok="0"]').first.click(); await g.wait_for_timeout(80); hint+=await g.locator('[data-hint]').count()
                        await g.locator('[data-opt][data-ok="1"]').click(); await g.wait_for_timeout(1000); continue
                    await g.wait_for_timeout(250); s=await st(); tot+=1; said+=bool(s[1] and not s[3]); await g.wait_for_function("()=>{const b=document.querySelector('[data-next]');return !b||b.dataset.khoa!=='1'}",timeout=20000)
                    if await g.locator('[data-dialog=typing]').count(): await g.locator('[data-next]').click(); await g.wait_for_timeout(50)
                    await g.locator('[data-next]').click(); await g.wait_for_timeout(120)
                ok(f'{n0} câu thoại nào cũng có tiếng ({tot})',said==tot==nline-1 or said==tot,(said,tot)); ok(n0+' sai có gợi ý',hint==3,hint); ok(n0+' vào Học Viện',await g.locator('[data-academy="1"]').count()==1)
                bad=[]
                for k in range(4):
                    await g.wait_for_timeout(400)
                    for i in range(await g.locator('[data-hear]').count()):
                        await g.locator('[data-hear]').nth(i).click(); await g.wait_for_timeout(120); s=await st()
                        if not s[1] or s[3]: bad.append((k,i,s))
                    ok(f'{n0} thẻ {k+1} không tràn',await ov())
                    if k<3: await g.locator('[data-card-next]').click()
                ok(n0+' nút nghe 4 thẻ',not bad,bad); await g.locator('[data-understood]').click(); await g.wait_for_timeout(300); c0=await coins(); wrong=[]
                for (x,y),k in zip(itertools.product(sa,sb),keys):
                    await g.locator(f'[data-sw="{x}"]').click(); await g.locator(f'[data-sw="{y}"]').click(); await g.wait_for_timeout(560)
                    if await g.locator('[data-machine]').get_attribute('data-machine')!=k: wrong.append(k)
                    fit=await g.evaluate("[...document.querySelectorAll('[data-block][data-on=\"1\"]')].filter(e=>[...e.querySelectorAll('span span')].some(t=>t.scrollWidth>e.clientWidth-8||t.getBoundingClientRect().bottom>e.getBoundingClientRect().bottom-4)).map(e=>e.innerText)")
                    if fit: wrong.append((k,fit))
                    for q in range(await g.locator('[data-hear]').count()):
                        await g.locator('[data-hear]').nth(q).click(); await g.wait_for_timeout(90); s=await st()
                        if not s[1] or s[3]: wrong.append((k,'nghe',q,s))
                await sh('t1'); ok(n0+' trạm 1: 6 công thức',not wrong,wrong); await g.wait_for_timeout(700); ok(n0+' trạm 1 xong',await g.locator('[data-st="1"]').get_attribute('data-done')=='1'); ok(n0+' trạm 1 không tràn',await ov())
                await g.locator('[data-st="2"]').click(); hh=0
                for k in range(nsort):
                    r=await g.locator('[data-item]').get_attribute('data-basket-ok')
                    if k==0: await g.locator(f'[data-basket]:not([data-basket="{r}"])').first.click(); await g.wait_for_timeout(100); ok(n0+' trạm 2 sai có gợi ý',await g.locator('[data-say=bad]').count()==1)
                    if nm=='pc': i=await g.evaluate(f"[...document.querySelectorAll('[data-basket]')].findIndex(e=>e.dataset.basket==='{r}')"); await g.keyboard.press(str(i+1))
                    else: await g.locator(f'[data-basket="{r}"]').click()
                    await g.wait_for_timeout(560); s=await st(); hh+=bool(s[1] and not s[3])
                    if k==nsort-1: await sh('t2')
                    await g.wait_for_function(f"()=>document.querySelector('[data-station]').dataset.i==='{k+1}'",timeout=9000)
                ok(f'{n0} trạm 2 đọc {hh}/{nsort}, xong',hh==nsort and await g.locator('[data-st="2"]').get_attribute('data-done')=='1'); ok(n0+' trạm 2 không tràn',await ov())
                await g.locator('[data-st="3"]').click(); hh=0
                if 'prep' in tid:
                    for i in range(6):
                        if i==0: await g.locator('[data-fill="0"] [data-ok="0"]').first.click(); await g.wait_for_timeout(100); ok(n0+' trạm 3 sai có gợi ý',await g.locator('[data-fill="0"] [role=status]').count()==1)
                        await g.locator(f'[data-fill="{i}"] [data-ok="1"]').click(); await g.wait_for_timeout(560); s=await st(); hh+=bool(s[1] and not s[3])
                    N=6
                else:
                    for i in range(4):
                        if i==0: await g.locator('[data-order="0"] [data-ok="0"]').first.click(); await g.wait_for_timeout(100); ok(n0+' trạm 3 sai có gợi ý',await g.locator('[data-order="0"] [role=status]').count()==1)
                        for _ in range(4): await g.locator(f'[data-order="{i}"] [data-ok="1"]').click(); await g.wait_for_timeout(60)
                        await g.wait_for_timeout(560); s=await st(); hh+=bool(s[1] and not s[3])
                    N=4
                await g.wait_for_timeout(600); await sh('t3'); ok(f'{n0} trạm 3 đọc {hh}/{N}, xong',hh==N and await g.locator('[data-st="3"]').get_attribute('data-done')=='1'); ok(n0+' trạm 3 không tràn',await ov())
                await g.locator('[data-st="4"]').click()
                for i,wd in enumerate(bugs): await g.locator(f'[data-bug="{i}"] [data-word="{1 if wd!=1 else 0}"]').click(); await g.locator(f'[data-bug="{i}"] [data-word="{wd}"]').click(); await g.locator(f'[data-bug="{i}"] [data-fix][data-ok="1"]').click(); await g.wait_for_timeout(520); s=await st(); ok(f'{n0} trạm 4 câu {i+1}',s[1] and not s[3])
                await g.wait_for_timeout(700); ok(n0+' 4 trạm +20 xu',await coins()-c0==20,(c0,await coins())); await g.locator('[data-to-quiz]').click(); await g.wait_for_selector('[data-quiz=play]')
                for k in range(8): await g.locator('[data-opt][data-ok="%d"]'%(k not in (0,5))).first.click(); await g.wait_for_timeout(100); (k==0) and await sh('q'); await g.locator('[data-next]').click()
                ok(n0+' 6/8',await g.locator('[data-quiz=over]').get_attribute('data-right')=='6'); await g.locator('[data-rematch]').click()
                for k in range(2): await g.locator('[data-opt][data-ok="1"]').click(); await g.locator('[data-next]').click()
                ok(n0+' phục thù → huy hiệu',await g.locator('[data-perfect]').count()==1); await g.locator('[data-tab=arcade]').click(); await g.wait_for_timeout(300)
                for x in ('meteor','whack'): await g.locator(f'[data-play={x}]').click(); await g.wait_for_timeout(1500); await sh('g'+x,False); ok(f'{n0} {x}',len(await g.locator('[data-q]').inner_text())>5 and await ov()); await g.locator('[data-back]').click()
                await g.locator('[data-play=pen]').click(); await g.locator('[data-start]').click(); await g.wait_for_timeout(1500); await g.locator('button[data-ok="1"]:not([disabled])').first.click(); await g.wait_for_timeout(300); ok(n0+' luân lưu 3 góc',await g.locator('[data-corner]').count()==3)
                q=json.loads(await g.evaluate("localStorage['rq-grammar-v1']")); ok(n0+' tiến độ riêng',list(q)==[tid] and len(q[tid]['7/1|5']['st'])==4,q); ok(n0+' không dùng giọng trình duyệt',await g.evaluate('__SS===0'))
                await g.locator('[data-tab=story]').click(); await g.locator('[data-assets-btn]').click(); ok(n0+' 4 khóa ảnh',[await x.get_attribute('data-asset') for x in await g.locator('[data-asset]').all()]==assets)
                for k in assets: await g.locator(f'[data-asset={k}] input[type=url]').fill('http://localhost:8765/khong-co.png'); await g.locator(f'[data-asset={k}] button:has-text("Dùng")').first.click()
                await g.wait_for_timeout(900); await g.keyboard.press('Escape'); await g.wait_for_timeout(300); await g.wait_for_timeout(900); await sh('fb',False); ok(n0+' không lỗi JS',not er,er[:3]); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
