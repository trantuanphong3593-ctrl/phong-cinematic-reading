import asyncio, json, sys
from playwright.async_api import async_playwright
U='http://localhost:8765/game/grammar-past-simple.html?test'; R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for nm,w,h in (('pc',1280,900),('mobile',375,740)):
            c=await b.new_context(viewport={'width':w,'height':h}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
            await pg.goto(U); await pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'7/1',stt:5,ten:'Hoc Sinh A'});localStorage['rq-muted']='1'"); await pg.reload(); await pg.wait_for_timeout(700)
            ov=lambda: pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
            ok(nm+' header 4 tab + cửa hàng + ảnh + âm thanh', await pg.locator('[data-tab]').count()==4 and await pg.locator('[data-shop-btn]').count()==1 and await pg.locator('[data-assets-btn]').count()==1)
            await pg.screenshot(path=f'/tmp/t6/gr0-{nm}.png'); ok(nm+' chưa chọn nhân vật thì chưa vào được', await pg.locator('[data-start-story]').is_disabled())
            await pg.locator('[data-hero=ben]').click(); await pg.wait_for_timeout(200); await pg.screenshot(path=f'/tmp/t6/gr1-{nm}.png'); await pg.locator('[data-start-story]').click()
            wrongdone=False
            for step in range(80):
                s=await pg.locator('[data-story]').get_attribute('data-story') if await pg.locator('[data-story]').count() else None
                if s is None: break
                if await pg.locator('[data-ask]').count():
                    if not wrongdone: await pg.locator('[data-opt][data-ok="0"]').first.click(); await pg.wait_for_timeout(150); ok(nm+' chọn sai có gợi ý, chọn lại được', await pg.locator('[data-hint]').count()==1); await pg.screenshot(path=f'/tmp/t6/gr2-{nm}.png'); wrongdone=True
                    await pg.locator('[data-opt][data-ok="1"]').click(); await pg.wait_for_timeout(1000); 
                else:
                    if s in '1345': await pg.wait_for_timeout(700); await pg.screenshot(path=f'/tmp/t6/grs{s}-{nm}.png')
                    # bấm trong cùng 1 nhịp với lúc kiểm tra: chữ có thể vừa chạy xong giữa 2 lệnh, bấm thừa sẽ nhảy sang câu hỏi
                    await pg.wait_for_function("()=>{const b=document.querySelector('[data-next]');return !b||b.dataset.khoa!=='1'}",timeout=15000); 
                    await pg.evaluate("document.querySelector('[data-dialog=typing]')&&document.querySelector('[data-next]').click()"); await pg.wait_for_timeout(60)
                    await pg.evaluate("document.querySelector('[data-dialog=full]')&&document.querySelector('[data-next]')?.click()"); await pg.wait_for_timeout(120)
            ok(nm+' hết truyện → Học Viện', await pg.locator('[data-academy="1"]').count()==1); j=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1']).coins"); ok(nm+' truyện: 6 câu đúng được xu', j>=60, j); ok(nm+' không tràn ngang', await ov())
            for k in range(4):
                await pg.wait_for_timeout(350); ok(nm+f' thẻ {k+1}', await pg.locator('[data-lecture]').get_attribute('data-lecture')==str(k+1) and await ov()); await pg.screenshot(path=f'/tmp/t6/grl{k+1}-{nm}.png',full_page=True)
                if k<3: await (pg.locator('[data-card-next]').click() if k!=1 or nm=='mobile' else pg.keyboard.press('ArrowRight'))
            await pg.locator('[data-understood]').click(); await pg.wait_for_timeout(200); c0=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1']).coins")
            for kd in 'vb':
                for sg in '+-?': await pg.locator(f'[data-kind={kd}]').click(); await pg.locator(f'[data-sign="{sg}"]').click(); await pg.wait_for_timeout(520 if sg=='-' else 60); 
                await pg.locator('[data-block][data-on="1"]').nth(1).click(); 
                if kd=='v': await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/t6/grt1-{nm}.png')
            await pg.wait_for_timeout(900); ok(nm+' trạm 1 xong 6 công thức', await pg.locator('[data-st="1"]').get_attribute('data-done')=='1'); ok(nm+' trạm 1 không tràn', await ov())
            await pg.locator('[data-st="2"]').click(); REG={'play','clean','study','lock'}
            await pg.locator('[data-basket="%d"]'%(0 if (await pg.locator('[data-verb]').get_attribute('data-verb')) in REG else 1)).click(); await pg.wait_for_timeout(100); ok(nm+' trạm 2: sai có gợi ý', await pg.locator('[data-say=bad]').count()==1)
            for k in range(8):
                v=await pg.locator('[data-verb]').get_attribute('data-verb'); await pg.locator('[data-basket="%d"]'%(1 if v in REG else 0)).click(); await pg.wait_for_timeout(200)
                if k==3: await pg.screenshot(path=f'/tmp/t6/grt2-{nm}.png')
                await pg.wait_for_timeout(2250)
            ok(nm+' trạm 2 xong', await pg.locator('[data-st="2"]').get_attribute('data-done')=='1')
            await pg.locator('[data-st="3"]').click()
            for k in range(4): await pg.locator(f'[data-flip="{k}"] [data-flip-btn]').click(); await pg.wait_for_timeout(100); await pg.locator(f'[data-flip="{k}"] [data-chk][data-ok="0"]').first.click(); await pg.locator(f'[data-flip="{k}"] [data-chk][data-ok="1"]').click()
            await pg.wait_for_timeout(800); await pg.screenshot(path=f'/tmp/t6/grt3-{nm}.png',full_page=True); ok(nm+' trạm 3 xong', await pg.locator('[data-st="3"]').get_attribute('data-done')=='1')
            await pg.locator('[data-st="4"]').click()
            for k,wd in enumerate((2,2,1,1)):
                await pg.locator(f'[data-bug="{k}"] [data-word="0"]').click(); await pg.wait_for_timeout(60); await pg.locator(f'[data-bug="{k}"] [data-word="{wd}"]').click()
                if k==1: await pg.screenshot(path=f'/tmp/t6/grt4-{nm}.png')
                await pg.locator(f'[data-bug="{k}"] [data-fix][data-ok="1"]').click()
            await pg.wait_for_timeout(900); ok(nm+' trạm 4 xong', await pg.locator('[data-st="4"]').get_attribute('data-done')=='1'); c1=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1']).coins"); ok(nm+' 4 trạm = +20 xu', c1-c0==20, (c0,c1)); ok(nm+' không tràn', await ov())
            await pg.locator('[data-to-quiz]').click(); await pg.wait_for_selector('[data-quiz=play]'); t0=int(await pg.locator('[data-left]').get_attribute('data-left')); await pg.locator('[data-power=fifty]').click(); ok(nm+' 50:50 ẩn 2 đáp án', await pg.locator('[data-opt].invisible').count()==2); await pg.locator('[data-power=freeze]').click(); a=int(await pg.locator('[data-left]').get_attribute('data-left')); await pg.wait_for_timeout(2600); bb=int(await pg.locator('[data-left]').get_attribute('data-left')); ok(nm+' đóng băng: đồng hồ đứng', a-bb<=1, (a,bb))
            await pg.locator('[data-power=shield]').click(); await pg.locator('[data-opt][data-ok="0"]:not(.invisible)').first.click(); await pg.wait_for_timeout(100); ok(nm+' khiên chặn, không mất tim', await pg.locator('[data-hearts]').get_attribute('data-hearts')=='3'); ok(nm+' Leo giải thích', await pg.locator('[data-explain]').count()==1); await pg.screenshot(path=f'/tmp/t6/grq-{nm}.png'); await pg.locator('[data-next]').click(); fv=False
            for k in range(7):
                await pg.locator('[data-opt][data-ok="%d"]'%(0 if k==5 else 1)).first.click(); await pg.wait_for_timeout(120); fv=fv or await pg.locator('[data-fever]').count()>0
                if k==3: await pg.screenshot(path=f'/tmp/t6/grq2-{nm}.png')
                await pg.locator('[data-next]').click()
            ok(nm+' Fever khi đúng 3 câu', fv); ok(nm+' kết quả 6/8', await pg.locator('[data-quiz=over]').get_attribute('data-right')=='6'); await pg.locator('[data-rematch]').click()
            for k in range(2): await pg.locator('[data-opt][data-ok="1"]').click(); await pg.locator('[data-next]').click()
            ok(nm+' phục thù → huy hiệu', await pg.locator('[data-perfect]').count()==1); await pg.screenshot(path=f'/tmp/t6/grq3-{nm}.png')
            await pg.locator('[data-tab=arcade]').click(); await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/t6/gra-{nm}.png',full_page=True); ok(nm+' đúng 3 game', [await x.get_attribute('data-card') for x in await pg.locator('[data-card]').all()]==['meteor','whack','pen'])
            for g in ('meteor','whack'): await pg.locator(f'[data-play={g}]').click(); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'/tmp/t6/gra-{g}-{nm}.png'); ok(nm+' '+g+' chạy, có câu hỏi', len(await pg.locator('[data-q]').inner_text())>5); await pg.locator('[data-back]').click()
            await pg.locator('[data-play=pen]').click(); ok(nm+' luân lưu: chỉ 1 môn, không online', await pg.locator('[data-pick]').count()==1 and await pg.locator('[data-vs=online]').count()==0); await pg.locator('[data-start]').click(); await pg.wait_for_timeout(1500); await pg.locator('button[data-ok="1"]:not([disabled])').first.click(); await pg.wait_for_timeout(300); ok(nm+' đúng → chọn 3 góc sút', await pg.locator('[data-corner]').count()==3); await pg.screenshot(path=f'/tmp/t6/gra-pen-{nm}.png'); await pg.locator('[data-corner="0"]').click(); await pg.wait_for_timeout(500)
            ok(nm+' không ghi vào Sổ từ bài đọc', await pg.evaluate("!localStorage['rq-sotu-v1']"))
            await pg.locator('[data-tab=story]').click(); await pg.wait_for_timeout(200); await pg.locator('[data-assets-btn]').click(); await pg.wait_for_selector('[data-assets]'); await pg.locator('[data-asset=leoDetectiveSprite] input[type=url]').fill('https://khong-co.example/x.png'); await pg.locator('[data-asset=leoDetectiveSprite] button:has-text("Dùng")').first.click(); await pg.wait_for_timeout(900); ok(nm+' ảnh lỗi → tranh pixel dự phòng', 'Không tải được' in await pg.locator('[data-asset=leoDetectiveSprite]').inner_text()); await pg.locator('[data-asset=classroomBg] input[type=file]').set_input_files('/home/claude/phong-cinematic-reading/icons/icon-192.png'); await pg.wait_for_timeout(300); ok(nm+' tải ảnh từ máy', await pg.locator('[data-asset=classroomBg] img').count()==1); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/t6/grfb-{nm}.png')
            ok(nm+' không lỗi JS', not er, er[:3]); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
