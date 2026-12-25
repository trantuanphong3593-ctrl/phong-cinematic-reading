import asyncio, json
from playwright.async_api import async_playwright
U='http://localhost:8765/game/grammar-present-perfect.html?test'; R=[]
HOOK=open('/tmp/t6/gvoice.py').read(); HOOK=HOOK[HOOK.index('HOOK="""')+8:]; HOOK=HOOK[:HOOK.index('"""')]
L="(()=>{const x=__P[__P.length-1];return x?[__P.length,!!x.ok,x.err||'',x.el.paused]:[0]})()"
T1={'If I finish my homework, I will play games.','If it is sunny tomorrow, we will go to the beach.',"If you don't hurry, you will miss the bus."}
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        for nm,w,h,hero in (('pc',1280,900,'ben'),('mobile',375,740,'mina')):
            c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(HOOK); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None); sh=lambda n,f=False: pg.screenshot(path=f'/tmp/t6/f{n}-{nm}.png',full_page=f)
            coins=lambda: pg.evaluate("(JSON.parse(localStorage['rq-juice-v1']||'{}').coins)||0"); ov=lambda: pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
            await pg.goto(U); await pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'9/5',stt:5,ten:'Hoc Sinh A'})"); await pg.reload(); await pg.wait_for_timeout(1200); await sh('0')
            tt=await pg.locator('header').inner_text(); ok(nm+' thanh trên', await pg.locator('[data-tab]').count()==4 and await pg.evaluate("document.querySelector('header').offsetHeight")<=(70 if nm=='pc' else 116)); 
            if nm=='pc': ok('tên tab đúng', all(x in tt for x in ('Cốt Truyện','Học Viện Ngữ Pháp','Luyện Tập Nối Cầu','Khu Vui Chơi')), tt)
            await pg.locator(f'[data-hero={hero}]').click(); await pg.locator('[data-start-story]').click(); said=0; seen=set(); hint=0
            for _ in range(60):
                if not await pg.locator('[data-story]').count(): break
                s=await pg.locator('[data-story]').get_attribute('data-story'); ph=await pg.locator('[data-story]').get_attribute('data-phase')
                if await pg.locator('[data-ask]').count():
                    await pg.wait_for_timeout(250); ok(f'{nm} cảnh {s}: hỏi thì im', await pg.evaluate("__P.every(x=>x.el.paused)")); await sh(f's{s}ask')
                    if await pg.locator('[data-word]').count():
                        await pg.locator('[data-word="1"]').click(); await pg.wait_for_timeout(80); hint+=await pg.locator('[data-hint]').count(); ok(nm+' chưa bấm chỗ sai thì chưa có đáp án', await pg.locator('[data-opt]').count()==0); await pg.locator('[data-wrong="1"]').click()
                    else: await pg.locator('[data-opt][data-ok="0"]').first.click(); await pg.wait_for_timeout(80); hint+=await pg.locator('[data-hint]').count()
                    await pg.locator('[data-opt][data-ok="1"]').click(); await pg.wait_for_timeout(1000); continue
                await pg.wait_for_timeout(200); st=await pg.evaluate(L); said+=st[1] and not st[3]
                if (s,ph) not in seen: seen.add((s,ph)); await pg.wait_for_timeout(3600 if (s,ph)==('4','after') else 700); await sh(f's{s}{ph}')
                await pg.wait_for_function("()=>{const b=document.querySelector('[data-next]');return !b||b.dataset.khoa!=='1'}",timeout=15000); 
                if await pg.locator('[data-dialog=typing]').count(): await pg.locator('[data-next]').click(); await pg.wait_for_timeout(50)
                await pg.locator('[data-next]').click(); await pg.wait_for_timeout(120)
            ok(nm+' đủ 4 cảnh, 12 câu thoại đều có tiếng', said==12 and len(seen)==8, (said,sorted(seen))); ok(nm+' 3 lần sai đều có gợi ý', hint==3, hint); ok(nm+' vào Học Viện', await pg.locator('[data-academy="1"]').count()==1); ok(nm+' xu 3 câu', await coins()>=30, await coins())
            bad=[]
            for k in range(4):
                await pg.wait_for_timeout(400)
                for i in range(await pg.locator('[data-hear]').count()):
                    q=pg.locator('[data-hear]').nth(i); await q.click(); await pg.wait_for_timeout(110); s=await pg.evaluate(L); 
                    if not s[1] or s[3]: bad.append((k,i,s))
                await pg.mouse.move(2,400); await sh(f'l{k+1}',True); ok(f'{nm} thẻ {k+1} không tràn', await ov() and await pg.locator('[data-lecture]').get_attribute('data-lecture')==str(k+1))
                if k<3: await pg.locator('[data-card-next]').click()
            ok(nm+' nút nghe ở 4 thẻ', not bad, bad); await pg.locator('[data-understood]').click(); await pg.wait_for_timeout(300); c0=await coins()
            import itertools
            EX={'p+':'They have already finished the map.','p-':"They haven't finished the map yet.",'p?':'Have they finished the map yet?','s+':'She has already finished the map.','s-':"She hasn't finished the map yet.",'s?':'Has she finished the map yet?'}
            wrong=[]
            for g,z in itertools.product('ps','+-?'):
                await pg.locator(f'[data-group={g}]').click(); await pg.locator(f'[data-sign="{z}"]').click(); await pg.wait_for_timeout(620)
                vis=await pg.evaluate("[...document.querySelectorAll('[data-block]')].map(e=>{const r=e.getBoundingClientRect(),t=e.querySelector('span span:last-child'),q=t.getBoundingClientRect();return [Math.round(r.top/20),r.left,t.textContent,q.width<=r.width-8]}).sort((a,b)=>a[0]-b[0]||a[1]-b[1])"); got=' '.join(x[2] for x in vis)
                if got!=EX[g+z] or not all(x[3] for x in vis): wrong.append((g+z,got))
                if g+z in ('s-','p+'): await sh('t1'+g+{'-':'n','+':'p'}[z],True)
                for q in range(await pg.locator('[data-hear]').count()):
                    await pg.locator('[data-hear]').nth(q).click(); await pg.wait_for_timeout(70); st=await pg.evaluate(L)
                    if not st[1] or st[3]: wrong.append((g+z,'nghe',q,st))
            ok(nm+' trạm 1: 6 công thức ghép đúng, nghe được', not wrong, wrong); await pg.locator('[data-block="T"]').click(); ok(nm+' giải thích yet','CUỐI' in await pg.locator('[data-say]').inner_text()); await pg.wait_for_timeout(700); ok(nm+' trạm 1 xong', await pg.locator('[data-st="1"]').get_attribute('data-done')=='1'); ok(nm+' trạm 1 không tràn', await ov())
            G={'2020':'since','three years':'for','last Monday':'since','two hours':'for','I was a child':'since','a long time':'for','yesterday':'since','five days':'for'}
            await pg.locator('[data-st="2"]').click(); v=await pg.locator('[data-verb]').get_attribute('data-verb'); await pg.locator('[data-basket="%s"]'%('for' if G[v]=='since' else 'since')).click(); await pg.wait_for_timeout(100); ok(nm+' trạm 2 sai có gợi ý', await pg.locator('[data-say=bad]').count()==1); hh=0
            for k in range(8):
                v=await pg.locator('[data-verb]').get_attribute('data-verb')
                if nm=='pc': await pg.keyboard.press('ArrowLeft' if G[v]=='since' else 'ArrowRight')
                else: await pg.locator(f'[data-basket="{G[v]}"]').click()
                await pg.wait_for_timeout(520); st=await pg.evaluate(L); hh+=st[1] and not st[3]; ovv=await ov()
                if v=='I was a child' or not ovv: await sh('t2',True)
                if not ovv: ok(nm+' trạm 2 tràn: '+v, False)
                await pg.wait_for_timeout(2050)
            ok(nm+' trạm 2: đọc 8/8 cụm', hh==8, hh); ok(nm+' trạm 2 xong', await pg.locator('[data-st="2"]').get_attribute('data-done')=='1')
            await pg.locator('[data-st="3"]').click(); await pg.locator('[data-fill="2"] [data-pick="already"]').click(); await pg.wait_for_timeout(80); ok(nm+' trạm 3 sai có gợi ý','khẳng định' in await pg.locator('[data-fill="2"]').inner_text()); await sh('t3a',True); hh=0
            for i in range(4): await pg.locator(f'[data-fill="{i}"] [data-ok="1"]').click(); await pg.wait_for_timeout(520); st=await pg.evaluate(L); hh+=st[1] and not st[3]
            print('   ',[(await pg.locator(f'[data-fill="{i}"] p').first.inner_text()).replace('\n',' ') for i in range(4)]); await pg.wait_for_timeout(500); ok(nm+' trạm 3 đọc 4/4 và xong', hh==4 and await pg.locator('[data-st="3"]').get_attribute('data-done')=='1',hh); ok(nm+' trạm 3 không tràn', await ov())
            await pg.locator('[data-st="4"]').click()
            for i in range(4):
                await pg.locator(f'[data-bug="{i}"] [data-word="0"]').click(); ww=pg.locator(f'[data-bug="{i}"] [data-wrong="1"]'); await ww.nth((await ww.count())-1 if nm=='mobile' else 0).click(); await pg.locator(f'[data-bug="{i}"] [data-fix][data-ok="1"]').click(); await pg.wait_for_timeout(500); st=await pg.evaluate(L); ok(f'{nm} trạm 4 câu {i+1}', st[1] and not st[3])
            print('   ',[(await pg.locator(f'[data-bug="{i}"] p').first.inner_text()).replace('\n',' ') for i in range(4)]); await pg.wait_for_timeout(700); await sh('t4',True); c1=await coins(); ok(nm+' 4 trạm +20 xu', c1-c0==20,(c0,c1)); ok(nm+' trạm 4 không tràn', await ov())
            await pg.locator('[data-to-quiz]').click(); await pg.wait_for_selector('[data-quiz=play]'); kinds=[]
            for k in range(8):
                kinds.append(await pg.locator('[data-quiz] .text-indigo-200').inner_text())
                if k==0: await pg.locator('[data-power=fifty]').click(); ok(nm+' 50:50', await pg.locator('[data-opt].invisible').count()==2); await pg.locator('[data-power=freeze]').click(); await pg.locator('[data-power=shield]').click()
                await pg.locator('[data-opt][data-ok="%d"]:not(.invisible)'%(0 if k in (0,5) else 1)).first.click(); await pg.wait_for_timeout(100)
                if k==0: ok(nm+' khiên giữ tim', await pg.locator('[data-hearts]').get_attribute('data-hearts')=='3'); await sh('q')
                await pg.locator('[data-next]').click()
            ok(nm+' 8 câu trộn 4 nhóm, mỗi nhóm 2', all(sum(z in x for x in kinds)==2 for z in ('Have / Has','Since','Already','Hoàn thành')), kinds); ok(nm+' CẦU ĐÃ NỐI XONG, 6/8', await pg.locator('[data-quiz=over]').get_attribute('data-right')=='6' and 'CẦU ĐÃ NỐI XONG' in await pg.locator('[data-quiz]').inner_text()); await pg.locator('[data-rematch]').click()
            for k in range(2): await pg.locator('[data-opt][data-ok="1"]').click(); await pg.locator('[data-next]').click()
            ok(nm+' phục thù → huy hiệu', await pg.locator('[data-perfect]').count()==1); await sh('qe')
            await pg.locator('[data-tab=arcade]').click(); await pg.wait_for_timeout(300); ok(nm+' 3 game', await pg.locator('[data-card]').count()==3)
            for g in ('meteor','whack'): await pg.locator(f'[data-play={g}]').click(); await pg.wait_for_timeout(1500); await sh('g'+g); ok(nm+' '+g, len(await pg.locator('[data-q]').inner_text())>5 and await ov()); await pg.locator('[data-back]').click()
            await pg.locator('[data-play=pen]').click(); await pg.locator('[data-start]').click(); await pg.wait_for_timeout(1500); ok(nm+' luân lưu nhãn PRESENT PERFECT','PRESENT PERFECT' in await pg.locator('main').inner_text()); await pg.locator('button[data-ok="1"]:not([disabled])').first.click(); await pg.wait_for_timeout(300); ok(nm+' 3 góc sút', await pg.locator('[data-corner]').count()==3); await sh('gpen')
            g=json.loads(await pg.evaluate("localStorage['rq-grammar-v1']")); ok(nm+' tiến độ riêng chủ điểm', list(g)==['np-present-perfect'] and len(g['np-present-perfect']['9/5|5']['st'])==4, g); ok(nm+' không gọi giọng trình duyệt, không ghi Sổ từ', await pg.evaluate("__SS===0&&!localStorage['rq-sotu-v1']"))
            await pg.locator('[data-tab=story]').click(); await pg.locator('[data-assets-btn]').click(); ok(nm+' 4 khóa ảnh', [await x.get_attribute('data-asset') for x in await pg.locator('[data-asset]').all()]==['timeBridgeBg','towerIslandBg','leoEngineerSprite','heroSprite'])
            for k in ('timeBridgeBg','towerIslandBg','leoEngineerSprite','heroSprite'): await pg.locator(f'[data-asset={k}] input[type=url]').fill('https://khong-co.example/x.png'); await pg.locator(f'[data-asset={k}] button:has-text("Dùng")').first.click()
            await pg.wait_for_timeout(900); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await sh('fb'); ok(nm+' không lỗi JS', not er, er[:3]); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
