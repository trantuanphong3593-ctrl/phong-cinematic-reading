import asyncio, json
from playwright.async_api import async_playwright
U='http://localhost:8765/game/grammar-conditionals.html?test'; R=[]
HOOK=open('/tmp/t6/gvoice.py').read(); HOOK=HOOK[HOOK.index('HOOK="""')+8:]; HOOK=HOOK[:HOOK.index('"""')]
L="(()=>{const x=__P[__P.length-1];return x?[__P.length,!!x.ok,x.err||'',x.el.paused]:[0]})()"
T1={'If I finish my homework, I will play games.','If it is sunny tomorrow, we will go to the beach.',"If you don't hurry, you will miss the bus."}
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        for nm,w,h,hero in (('pc',1280,900,'ben'),('mobile',375,740,'mina')):
            c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script(HOOK); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None); sh=lambda n,f=False: pg.screenshot(path=f'/tmp/t6/c{n}-{nm}.png',full_page=f)
            coins=lambda: pg.evaluate("(JSON.parse(localStorage['rq-juice-v1']||'{}').coins)||0"); ov=lambda: pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
            await pg.goto(U); await pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'9/5',stt:5,ten:'Hoc Sinh A'})"); await pg.reload(); await pg.wait_for_timeout(1200); await sh('0')
            tt=await pg.locator('header').inner_text(); ok(nm+' thanh trên', await pg.locator('[data-tab]').count()==4 and await pg.evaluate("document.querySelector('header').offsetHeight")<=(70 if nm=='pc' else 116)); 
            if nm=='pc': ok('tên tab đúng', all(x in tt for x in ('Cốt Truyện','Học Viện Ngữ Pháp','Luyện Tập Sửa Máy','Khu Vui Chơi')), tt)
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
                if (s,ph) not in seen: seen.add((s,ph)); await pg.wait_for_timeout(2700 if (s,ph)==('3','reply') else 600); await sh(f's{s}{ph}')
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
            exp={'1f':'If it rains, we will stay at home.','1l':'We will stay at home if it rains.','2l':'I would study harder if I were you.','2f':'If I were you, I would study harder.'}
            for ty,od in (('1','f'),('1','l'),('2','l'),('2','f')):
                await pg.locator(f'[data-type="{ty}"]').click(); await pg.locator(f'[data-order="{od}"]').click(); await pg.wait_for_timeout(650)
                vis=await pg.evaluate("[...document.querySelectorAll('[data-block]')].filter(e=>getComputedStyle(e).opacity>.5).map(e=>{const r=e.getBoundingClientRect(),s=e.querySelector('span'),t=e.querySelector('b,span span:last-child');const q=t.getBoundingClientRect();return [Math.round(r.top/20),r.left,(t.textContent),q.width<=r.width-6]}).sort((a,b)=>a[0]-b[0]||a[1]-b[1])"); got=' '.join(x[2] for x in vis).replace(' ,',','); ok(f'{nm} trạm 1 {ty}{od}: khối ghép đúng câu, dấu phẩy {"có" if od=="f" else "ẩn"}', got==exp[ty+od] and all(x[3] for x in vis), (got,[x[2] for x in vis if not x[3]])); await sh(f't1{ty}{od}')
            for i in ('If','S1','V1','CM','S2','M','V','C'): await pg.locator(f'[data-block="{i}"]').click()
            ok(nm+' bấm khối có giải thích', 'Phần còn lại' in await pg.locator('[data-say]').inner_text()); await pg.wait_for_timeout(700); ok(nm+' trạm 1 xong', await pg.locator('[data-st="1"]').get_attribute('data-done')=='1'); ok(nm+' trạm 1 không tràn', await ov())
            await pg.locator('[data-st="2"]').click(); v=await pg.locator('[data-verb]').get_attribute('data-verb'); await pg.locator('[data-basket="%d"]'%(2 if v in T1 else 1)).click(); await pg.wait_for_timeout(100); ok(nm+' trạm 2 sai có gợi ý', await pg.locator('[data-say=bad]').count()==1)
            for k in range(6):
                v=await pg.locator('[data-verb]').get_attribute('data-verb'); await pg.locator('[data-basket="%d"]'%(1 if v in T1 else 2)).click(); await pg.wait_for_timeout(550)
                if k==0: s=await pg.evaluate(L); ok(nm+' trạm 2 đúng thì Leo đọc', s[1] and not s[3]); await pg.wait_for_timeout(5200); ok(nm+' trạm 2 tự sang câu', await pg.locator('[data-station="2"]').get_attribute('data-i')=='1')
                else: 
                    if k==3: await sh('t2',True)
                    await pg.get_by_role('button',name='Câu tiếp ▶').click(); await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(300); ok(nm+' trạm 2 xong', await pg.locator('[data-st="2"]').get_attribute('data-done')=='1'); await pg.locator('[data-st="3"]').click(); e=lambda s,i: pg.locator(f'[data-end={s}][data-id="{i}"]')
            await e('L',0).click(); await e('R',1).click(); await pg.wait_for_timeout(80); ok(nm+' trạm 3 nối sai loại: báo chập mạch', 'chập mạch' in await pg.locator('[data-say]').inner_text()); await e('L',0).click(); await e('R',2).click(); await pg.wait_for_timeout(80); ok(nm+' trạm 3 đúng loại sai nghĩa', 'chưa hợp nghĩa' in await pg.locator('[data-say]').inner_text())
            for i in range(4):
                a,z=(('L','R') if i%2 else ('R','L')); await e(a,i).click(); await e(z,i).click(); await pg.wait_for_timeout(750); s=await pg.evaluate(L)
                if i==1: ok(nm+' trạm 3 đọc câu vừa nối', s[1] and not s[3])
                if i==2: await sh('t3',True)
            ok(nm+' trạm 3: 4 dây', await pg.locator('[data-wire]').count()==4); await pg.wait_for_timeout(600); ok(nm+' trạm 3 xong', await pg.locator('[data-st="3"]').get_attribute('data-done')=='1'); ok(nm+' trạm 3 không tràn', await ov())
            await pg.locator('[data-st="4"]').click(); await pg.locator('[data-bug="1"] [data-word="0"]').click(); await pg.wait_for_timeout(60); await sh('t4a',True)
            alt=nm=='mobile'
            for i in range(4):
                for _ in range(2 if i==0 else 1):
                    ww=pg.locator(f'[data-bug="{i}"] [data-wrong="1"]'); n=await ww.count(); await ww.nth(n-1 if alt else 0).click(); await pg.locator(f'[data-bug="{i}"] [data-fix][data-ok="0"]').first.click(); await pg.locator(f'[data-bug="{i}"] [data-fix][data-ok="1"]').click()
                await pg.wait_for_timeout(520); s=await pg.evaluate(L); ok(f'{nm} trạm 4 câu {i+1}: đọc câu đúng', s[1] and not s[3] and await pg.locator(f'[data-bug="{i}"]').get_attribute('data-fixed')=='1', s)
            print('   ', [ (await pg.locator(f'[data-bug="{i}"] p').first.inner_text()).replace('\n',' ') for i in range(4)]); await pg.wait_for_timeout(700); await sh('t4',True); c1=await coins(); ok(nm+' 4 trạm +20 xu', c1-c0==20,(c0,c1)); ok(nm+' trạm 4 không tràn', await ov())
            await pg.locator('[data-to-quiz]').click(); await pg.wait_for_selector('[data-quiz=play]'); kinds=[]
            for k in range(8):
                kinds.append(await pg.locator('[data-quiz] .text-indigo-200').inner_text())
                if k==0: await pg.locator('[data-power=fifty]').click(); ok(nm+' 50:50', await pg.locator('[data-opt].invisible').count()==2); await pg.locator('[data-power=freeze]').click(); await pg.locator('[data-power=shield]').click()
                await pg.locator('[data-opt][data-ok="%d"]:not(.invisible)'%(0 if k in (0,5) else 1)).first.click(); await pg.wait_for_timeout(100)
                if k==0: ok(nm+' khiên giữ tim', await pg.locator('[data-hearts]').get_attribute('data-hearts')=='3'); await sh('q')
                await pg.locator('[data-next]').click()
            ok(nm+' 8 câu trộn 3 nhóm', sum('Loại 1' in x for x in kinds)==3 and sum('Loại 2' in x for x in kinds)==3 and sum('Unless' in x for x in kinds)==2, kinds); ok(nm+' SỬA MÁY XONG, 6/8', await pg.locator('[data-quiz=over]').get_attribute('data-right')=='6' and 'SỬA MÁY XONG' in await pg.locator('[data-quiz]').inner_text()); await pg.locator('[data-rematch]').click()
            for k in range(2): await pg.locator('[data-opt][data-ok="1"]').click(); await pg.locator('[data-next]').click()
            ok(nm+' phục thù → huy hiệu', await pg.locator('[data-perfect]').count()==1); await sh('qe')
            await pg.locator('[data-tab=arcade]').click(); await pg.wait_for_timeout(300); ok(nm+' 3 game', await pg.locator('[data-card]').count()==3)
            for g in ('meteor','whack'): await pg.locator(f'[data-play={g}]').click(); await pg.wait_for_timeout(1500); await sh('g'+g); ok(nm+' '+g, len(await pg.locator('[data-q]').inner_text())>5 and await ov()); await pg.locator('[data-back]').click()
            await pg.locator('[data-play=pen]').click(); await pg.locator('[data-start]').click(); await pg.wait_for_timeout(1500); ok(nm+' luân lưu nhãn CONDITIONALS','CONDITIONALS' in await pg.locator('main').inner_text()); await pg.locator('button[data-ok="1"]:not([disabled])').first.click(); await pg.wait_for_timeout(300); ok(nm+' 3 góc sút', await pg.locator('[data-corner]').count()==3); await sh('gpen')
            g=json.loads(await pg.evaluate("localStorage['rq-grammar-v1']")); ok(nm+' tiến độ riêng chủ điểm', list(g)==['np-conditionals'] and len(g['np-conditionals']['9/5|5']['st'])==4, g); ok(nm+' không gọi giọng trình duyệt, không ghi Sổ từ', await pg.evaluate("__SS===0&&!localStorage['rq-sotu-v1']"))
            await pg.locator('[data-tab=story]').click(); await pg.locator('[data-assets-btn]').click(); ok(nm+' 4 khóa ảnh', [await x.get_attribute('data-asset') for x in await pg.locator('[data-asset]').all()]==['ifLabBg','dreamParkBg','leoScientistSprite','heroSprite'])
            for k in ('ifLabBg','leoScientistSprite','heroSprite'): await pg.locator(f'[data-asset={k}] input[type=url]').fill('https://khong-co.example/x.png'); await pg.locator(f'[data-asset={k}] button:has-text("Dùng")').first.click()
            await pg.wait_for_timeout(900); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await sh('fb'); ok(nm+' không lỗi JS', not er, er[:3]); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
