import asyncio, sys, json
sys.argv=[sys.argv[0]]+sys.argv[1:]
src=open('test-sotu.py').read().split('async def m():')[0]; exec(src)
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ANS="""()=>{const q=document.querySelector('[data-q]').innerText,V=%s;return q}"""
        # THỦ THÀNH (DOM): trả lời tới câu 3 = câu ôn của bài khác
        pg=await new(b,{ME:{'it':OTHER}}); await pg.goto(B+'#khu-vui-choi'); await pg.wait_for_timeout(500); await pg.locator('[data-play=td]').click(); await pg.wait_for_timeout(500)
        rev=[]
        for k in range(6):
            await pg.locator('button:has-text("KIẾM VÀNG")').click(); await pg.wait_for_timeout(200)
            n=await pg.locator('[data-review]').count(); rev.append(n); q=await pg.locator('[data-q]').inner_text()
            if n:
                await pg.screenshot(path=f'/tmp/t6/rev{k}.png')
                a={'What does “festival” mean?':'lễ hội','Từ nào nghĩa là “lễ hội”?':'festival','What is bun bo Hue?':'A soup'}[q]; tgt=pg.locator('[data-qbox] button',has_text=a).first
                await tgt.click()
            else: await pg.locator('[data-qbox] button').first.click()
            await pg.wait_for_timeout(2600)
        its=await it(pg); ok('Thủ thành: câu ôn ở lượt 3 và 6', rev==[0,0,1,0,0,1], rev)
        f,q=its['w:festival'],its['q:bai-29:what is bun bo hue?']; T=await pg.evaluate('window.__sotu.today()')
        ok('đúng → festival chờ 7 ngày, bun bo Hue đã thuộc', f['st']==1 and f['due']==T+7 and q['st']==2, (f,q))
        ck=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1']).cookies"); ok('ôn hết hôm nay → +2 Bánh Quy', ck==2, ck)
        ok('không lỗi', not pg.errs, pg.errs); await pg.context.close()
        # CÂU CÁ 2 đội: không trộn, không ghi
        pg=await new(b,{ME:{'it':OTHER}}); await pg.goto(B+'#khu-vui-choi'); await pg.wait_for_timeout(400); await pg.locator('[data-play=fish]').click(); await pg.wait_for_timeout(300); await pg.locator('[data-fm=teams]').click(); c=0
        for k in range(4):
            await pg.wait_for_selector('[data-qbox] button:not([disabled])',timeout=15000); c+=await pg.locator('[data-review]').count(); await pg.locator('[data-qbox] button:not([disabled])').first.click(); await pg.wait_for_timeout(4200)
        its=await it(pg); ok('Câu cá 2 đội: không trộn câu ôn, không ghi sổ', c==0 and len(its)==2, (c,list(its))); await pg.context.close()
        # ĐẤU TRƯỜNG với máy / 2 người
        for vs in ('cpu','2p'):
            pg=await new(b,{ME:{'it':OTHER}}); await pg.goto(B+'#dau-truong'); await pg.wait_for_timeout(900); await pg.locator(f'[data-vs="{vs}"]').click()
            if vs=='cpu': await pg.locator('[data-level=de]').click()
            await pg.locator('[data-mode=tank]').click(); tags=[]; last=None
            for k in range(140):
                st=await pg.evaluate("(()=>{const s=window.__arena.current;if(!s||!s.q)return null;s.hp=[100,100];return {id:s.qid,open:s.open,sid:s.q.sid||'',n:s.n,bet:s.betting}})()")
                if st and st['bet']: break
                if st and st['open'] and st['id']!=last:
                    last=st['id']; tags.append(st['sid']); 
                    if st['sid'] and vs=='cpu': await pg.screenshot(path='/tmp/t6/arev.png')
                    x=pg.locator('button[data-p="0"][data-ok="%s"]:not([disabled])'%('1' if st['sid'] else '0'))
                    try: await x.first.click(timeout=600)
                    except Exception: pass
                    if not st['sid']:
                        await pg.wait_for_timeout(2300)
                        try: await pg.locator('button[data-p="0"][data-ok="1"]:not([disabled])').first.click(timeout=500)
                        except Exception: pass
                await pg.wait_for_timeout(150)
                if len(tags)>=4: break
            its=await it(pg)
            if vs=='cpu': ok('Đấu máy: câu ôn ở câu 3, câu sai được ghi', len(tags)>2 and tags[2]!='' and tags[0]=='' and len(its)>=3, (tags,list(its)))
            else: ok('2 người chung máy: không trộn, không ghi', not any(tags) and len(its)==2, (tags,list(its)))
            ok(vs+' không lỗi', not pg.errs, pg.errs); await pg.context.close()
        # THỂ THAO với máy
        pg=await new(b,{ME:{'it':OTHER}}); await pg.goto(B+'#the-thao'); await pg.wait_for_timeout(900); print('   ', await pg.evaluate("[...document.querySelectorAll('[data-vs],[data-sport]')].map(e=>JSON.stringify(e.dataset)).join(' ')"))
        await pg.locator('[data-vs=cpu]').first.click(); await pg.locator('[data-pick=run]').click(); await pg.locator('[data-start]').click(); await pg.wait_for_timeout(1500); sids=[]; last=None
        for k in range(160):
            st=await pg.evaluate("(()=>{const s=(window.__sport.current||window.__sport);if(!s||!s.q)return null;return {id:s.qid,sid:s.q.sid||'',a:s.answered[0],good:s.q.opts.indexOf(s.q.ans)}})()")
            if st and st['id']!=last and not st['a']:
                last=st['id']; sids.append(st['sid']); i=st['good'] if st['sid'] else (st['good']+1)%2
                await pg.keyboard.press('1234'[i])
            await pg.wait_for_timeout(120)
            if len(sids)>=5: break
        its=await it(pg); ok('Chạy 100m với máy: câu ôn xen vào, câu sai ghi sổ', any(sids) and len(its)>=3, (sids,list(its))); ok('không lỗi', not pg.errs, pg.errs); await pg.context.close()
        # BẢNG SỔ TỪ trên điện thoại
        pg=await new(b,{ME:{'it':{**OTHER,'w:x':{**OTHER['w:festival'],'w':'bridge','vi':'cây cầu','due':99999,'d':[['a','1'],['b','2'],['c','3']]}}},'khach':{'it':{}}},375,740); await pg.goto(B); await pg.wait_for_timeout(700)
        ok('điện thoại: không tràn ngang', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth')); print('    cao header', (await pg.locator('header').bounding_box())['height']); await pg.screenshot(path='/tmp/t6/p0.png')
        await pg.locator('[data-book-btn]').click(); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/t6/p1.png'); ok('3 nhóm: 2 cần ôn, 1 đang chờ', [await pg.locator(f'[data-book-chip={k}]').get_attribute('data-n') for k in ('due','wait','known')]==['2','1','0'])
        await pg.locator('[data-book-start]').click(); await pg.locator('[data-ask-opt][data-ok="0"]').first.click(); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/t6/p2.png'); await pg.locator('[data-ask-next]').click(); await pg.locator('[data-ask-opt][data-ok="1"]').click(); await pg.wait_for_timeout(200); await pg.locator('[data-ask-next]').click()
        ok('ôn xong: 1/2', await pg.locator('[data-book-done]').count()==1 and '1/2' in await pg.locator('[data-book-done]').inner_text()); await pg.screenshot(path='/tmp/t6/p3.png')
        ck=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1']).cookies"); ok('+2 Bánh Quy', ck==2, ck)
        await pg.get_by_text('Xem sổ').click(); ok('hết câu hôm nay', await pg.locator('[data-book-none]').count()==1); await pg.locator('[data-book-skip]').click(); await pg.wait_for_timeout(100); ok('giáo viên bấm qua 1 ngày → câu sai quay lại', await pg.locator('[data-book-chip=due]').get_attribute('data-n')=='1')
        # đổi học sinh
        await pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'7/1',stt:9,ten:'Ban Khac'})"); await pg.reload(); await pg.wait_for_timeout(500); ok('học sinh khác: sổ riêng (0)', await pg.locator('[data-book-btn]').get_attribute('data-book-btn')=='0')
        await pg.evaluate("localStorage.removeItem('rq-gv')"); await pg.goto(B.replace('&gv=1','')); await pg.wait_for_timeout(500); await pg.locator('[data-book-btn]').click(); ok('học sinh không thấy nút giả lập', await pg.locator('[data-book-skip]').count()==0)
        ok('nút bản đồ', await pg.locator('[data-map-btn]').get_attribute('href')=='ban-do.html?bai=bai-40'); ok('không lỗi', not pg.errs, pg.errs)
        await pg.evaluate("localStorage['rq-sotu-v1']='hong{'"); await pg.reload(); await pg.wait_for_timeout(500); ok('dữ liệu hỏng vẫn mở được', await pg.locator('[data-book-btn]').count()==1 and not pg.errs)
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
