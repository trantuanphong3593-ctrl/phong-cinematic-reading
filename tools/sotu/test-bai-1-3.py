import asyncio, json, re
from playwright.async_api import async_playwright
G='http://localhost:8765/'; R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
A={'lop':'9/5','stt':3,'ten':'Hoc Sinh A'}; B={'lop':'9/5','stt':7,'ten':'Hoc Sinh B'}
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for i,(w,h) in ((1,(1280,850)),(2,(375,740)),(3,(1280,850))):
            L=f'bai-0{i}'; c=await b.new_context(viewport={'width':w,'height':h}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); await pg.route('**/script.google.com/**',lambda r:r.abort())
            D=json.load(open(f'/home/claude/phong-cinematic-reading/lessons/{L}/lesson.json')); U=f'{G}game/lop9-hoc.html?id={L}&test'
            async def who(x): await pg.evaluate("x=>localStorage['rq-who']=JSON.stringify(x)",x)
            gate=lambda k: pg.evaluate("k=>((JSON.parse(localStorage['rq-gate-v1']||'{}'))[k[0]]||{})[k[1]]||{}",[L,k])
            await pg.goto(U+'#bai-hoc'); await who(A); await pg.evaluate("localStorage['rq-muted']='1'"); await pg.reload(); await pg.wait_for_selector('[data-hud]')
            await pg.goto('about:blank'); await pg.goto(U+'#dau-truong'); await pg.wait_for_selector('[data-gate-lock]'); ok(L+': tab 4 khóa khi chưa học', True)
            await pg.locator('[data-gate-go=intro]').click(); await pg.wait_for_url('**/lesson.html**'); ok(L+': nút “đi tới” mở trang Truyện', True)
            # xem truyện: phát hàm kết thúc thật bằng cách nhảy tới cảnh cuối
            await pg.evaluate(f"localStorage['rq-pos-{L}']='{len(D['story'])-1}'"); await pg.reload(); await pg.wait_for_function("!document.getElementById('btnStart').disabled"); 
            for k in range(500):   # phải nghe hết câu mới qua được
                if (await gate('9/5|3')).get('intro'): break
                for sel in ('text=Bỏ qua thao tác','.story-btn','#btnStart','#btnNext','#btnSkip'):
                    e=pg.locator(sel)
                    if await e.count() and await e.is_visible() and await e.is_enabled(): await e.click(timeout=3000); break
                await pg.wait_for_timeout(250)
            g=await gate('9/5|3'); ok(L+': xem hết truyện → bước 1', g.get('intro')==1 and not g.get('game'), g)
            # Game Bài Học: sai 1 câu, đúng phần còn lại
            await pg.goto(U+'#bai-hoc'); await pg.wait_for_selector('[data-hud]'); Q=json.load(open(f'/home/claude/phong-cinematic-reading/lessons/{L}/quiz.json'))['questions']; n=round(len(Q)/3); qa=[(q['q'],q['answer']) for q in Q]
            for q in D['questions']: qa.append((q['q'], q['answer'] if q['type']=='tf' else q['options'][q['answer']] if q['type']=='mcq' else [str(a) for a in q['answer']]))
            async def ans(good):
                t=(await pg.locator('h3[tabindex]').inner_text()); bs=pg.locator('[role=group][aria-label="Các lựa chọn"] button'); L_=[ (await x.inner_text()).replace('\n','') for x in await bs.all()]
                ch=lambda x:re.sub(r'\W+|_','',x); k=max((x for x in qa if ch(t).endswith(ch(x[0]))),key=lambda x:len(x[0]))[1]; ks=k if isinstance(k,list) else [k]
                j=[u for u,x in enumerate(L_) if (x if not x[1:2]=='.' else x[2:].strip()) in ks][0]
                await bs.nth(j if good else (j+1)%len(L_)).click(); await pg.wait_for_timeout(120)
            await ans(False); it=await pg.evaluate("JSON.parse(localStorage['rq-sotu-v1'])['9/5|3'].it"); v=list(it.values())[0]; P=' '.join(y['en'] for pp in D['passage']['paragraphs'] for y in pp['sentences'])
            ok(L+': câu sai vào Sổ từ, đúng câu dẫn chứng', v['L']==L and v['a'] in [a for q,a in qa] and v['ev'] and v['ev'][:40] in P, v)
            for k in range(1,n): await pg.locator('button:has-text("CÂU TIẾP")').click(); await pg.wait_for_timeout(60); await ans(True)
            await pg.locator('button:has-text("XEM KẾT QUẢ")').click(); await pg.wait_for_timeout(150); await pg.screenshot(path=f'/tmp/t6/l9-{i}.png')
            ok(L+': xu được cộng', (await pg.evaluate("JSON.parse(localStorage['rq-juice-v1']).coins"))>=(n-1)*10); g=await gate('9/5|3'); ok(L+': bước 2 xong, còn khóa', g.get('game')==1 and not g.get('ok'),g)
            await pg.locator('[data-rematch]').click(); await pg.wait_for_timeout(100); await ans(True); await pg.locator('button:has-text("TIẾP TỤC")').click(); await pg.wait_for_timeout(100); ok(L+': phục thù → huy hiệu', await pg.locator('[data-perfect]').count()==1); ok(L+': vẫn gửi điểm được', await pg.get_by_text('GỬI ĐIỂM').count()>=1)
            # Luyện tập 1 dạng
            await pg.goto('about:blank'); await pg.goto(U+'#luyen-tap'); await pg.get_by_text('Chọn nghĩa đúng').click()
            while not await pg.locator('[data-over]').count(): await pg.locator('[data-opt]').first.click(); await pg.locator('[data-explain] button').click(); await pg.wait_for_timeout(30)
            g=await gate('9/5|3'); ok(L+': đủ 3 bước → mở khóa', g.get('ok')==1,g); ok(L+': từ sai vào sổ, đủ nghĩa', all(x['vi'] for x in (await pg.evaluate("JSON.parse(localStorage['rq-sotu-v1'])['9/5|3'].it")).values() if x['t']=='w'))
            # tab 4 + 5
            await pg.goto('about:blank'); await pg.goto(U+'#the-thao'); await pg.wait_for_selector('[data-sport=select]'); ok(L+': tab Thể Thao', True); await pg.locator('[data-sub=action]').click(); ok(L+': tab Hành Động', await pg.locator('[data-mode=tank]').count()==1)
            await pg.evaluate("()=>{const a=JSON.parse(localStorage['rq-sotu-v1']);a['9/5|3'].it={'w:zz':{t:'w',L:'bai-39',w:'zz',vi:'nghĩa zz',d:[['aa','a1'],['bb','b1'],['cc','c1']],ev:'zz.',st:0,due:1,n:1,at:0}};localStorage['rq-sotu-v1']=JSON.stringify(a)}")
            await pg.goto('about:blank'); await pg.goto(U+'#khu-vui-choi'); await pg.locator('[data-play=td]').click(); await pg.wait_for_timeout(300); seen=[]
            for k in range(3):
                await pg.locator('button:has-text("KIẾM VÀNG")').click(); await pg.wait_for_timeout(120); seen.append(await pg.locator('[data-review]').count())
                if seen[-1]: await pg.locator('[data-qbox] button',has_text='zz').first.click()
                else: await pg.locator('[data-qbox] button').first.click()
                await pg.wait_for_timeout(2500 if k<2 else 200)
            ok(L+': câu ôn bài 39 xen vào Thủ thành', seen==[0,0,1] and (await pg.evaluate("JSON.parse(localStorage['rq-sotu-v1'])['9/5|3'].it['w:zz'].st"))==1, seen)
            # bản đồ: A đủ 3 sao, B 0 sao
            ok(L+': nút bản đồ', await pg.locator('[data-map-btn]').get_attribute('href')==f'ban-do.html?bai={L}'); await pg.locator('[data-map-btn]').click(); await pg.wait_for_selector('[data-node]'); s=pg.locator(f'[data-node="{L}"]'); ok(L+': bản đồ bạn A 3 sao', await s.get_attribute('data-stars')=='3'); 
            if i==3: ok('Unit 6 mở Boss', await pg.locator('[data-zone="9|6"] [data-boss-node]').get_attribute('data-boss-node')=='open')
            await who(B); await pg.reload(); await pg.wait_for_selector('[data-node]'); ok(L+': bạn B cùng máy 0 sao', await s.get_attribute('data-stars')=='0', await s.get_attribute('data-stars'))
            # tiến độ cũ
            await pg.evaluate("L=>{localStorage.removeItem('rq-gate-v1')}",L); await pg.reload(); await pg.wait_for_selector('[data-node]'); ok(L+': tiến độ cũ của máy được giữ', await s.get_attribute('data-stars')=='3')
            for w_ in (375,768,1280,1536):
                q=await c.new_page(); await q.set_viewport_size({'width':w_,'height':800}); hh=[]
                for base in ('game',): await q.goto(f'{G}{base}/lop9-hoc.html?id={L}'); await q.wait_for_selector('header'); await q.wait_for_timeout(300); hh.append(await q.evaluate("document.querySelector('header').offsetHeight"))
                print('   header',w_,hh, 'TRÀN' if await q.evaluate('document.documentElement.scrollWidth>innerWidth') else ''); await q.close()
            ok(L+': không lỗi JS', not er, er[:3]); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
