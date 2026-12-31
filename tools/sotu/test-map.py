import asyncio, sys, json
from playwright.async_api import async_playwright
B='http://localhost:8765/game/ban-do.html'
R=[]
def ok(n,v,x=''): R.append(bool(v)); print(('✔' if v else '✘'), n, x if not v else '')
WHO={'lop':'7/1','stt':5,'ten':'Hoc Sinh Thu'}
async def page(b,w,h,gate=None,who=WHO,extra=None,mobile=False):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1); pg=await c.new_page(); pg.errs=[]; pg.on('pageerror',lambda e: pg.errs.append(str(e)))
    await pg.route('**/script.google.com/**',lambda r:r.abort())
    d={'rq-juice-v1':{'coins':100}}
    if who: d['rq-who']=who
    if gate is not None: d['rq-gate-v1']=gate
    d.update(extra or {})
    await pg.add_init_script("if(!localStorage.getItem('_t')){localStorage.setItem('_t','1');const d=%s;for(const k in d)localStorage.setItem(k,JSON.stringify(d[k]))}"%json.dumps(d)); return pg
F={'intro':1,'game':1,'practice':1,'ok':1}
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for (n,w,h) in (('mobile',375,740),('pc',1280,900)):
            pg=await page(b,w,h,{'bai-40':{'7/1|5':{'intro':1,'game':1}},'bai-31':{'7/1|5':F},'bai-04':{'7/1|5':F},'bai-05':{'7/1|9':F}},extra={'rq-perfect':['bai-31']})
            await pg.goto(B+'?bai=bai-40'); await pg.wait_for_selector('[data-node]'); await pg.wait_for_timeout(700)
            ok(n+': học sinh lớp 7 chỉ thấy bản đồ lớp 7', await pg.locator('[data-grade]').count()==0 and await pg.locator('[data-node]').count()==21, await pg.locator('[data-node]').count())
            ok(n+': 8 vùng Unit 3–8,R,T', [await z.get_attribute('data-zone') for z in await pg.locator('[data-zone]').all()]==['7|3','7|4','7|5','7|6','7|7','7|8','7|R','7|T'])
            s=lambda i: pg.locator(f'[data-node="{i}"]')
            ok(n+': sao đúng (40=2, 31=3, 4=3)', [await s(i).get_attribute('data-stars') for i in ('bai-40','bai-31','bai-04')]==['2','3','3'])
            ok(n+': tiến độ bạn khác không lẫn sang', await s('bai-05').get_attribute('data-stars')=='0')
            ok(n+': dấu vị trí ở bài 40', await pg.locator('[data-marker]').count()==1 and await s('bai-40').get_attribute('data-here')=='1')
            bx=await s('bai-40').bounding_box(); ok(n+': tự cuộn tới bài 40', bx and 0<bx['y']<h, bx)
            z=pg.locator('[data-zone="7|R"] [data-boss-node]'); ok(n+': Boss khóa khi chưa đủ 3 sao', await z.get_attribute('data-boss-node')=='lock' and await z.is_disabled())
            ok(n+': không tràn ngang', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            ov=await pg.evaluate("""()=>{let bad=[];document.querySelectorAll('[data-zone]').forEach(z=>{const a=[...z.querySelectorAll('[data-node],[data-boss-node]')].map(e=>e.getBoundingClientRect()),Z=z.getBoundingClientRect();a.forEach((r,i)=>{if(r.left<Z.left-1||r.right>Z.right+1||r.bottom>Z.bottom+1)bad.push('ra ngoài '+z.dataset.zone+i);a.forEach((q,j)=>{if(j>i&&r.left<q.right-6&&q.left<r.right-6&&r.top<q.bottom-2&&q.top<r.bottom-2)bad.push(z.dataset.zone+i+','+j)})})});return bad}"""); ok(n+': điểm không đè nhau, không ra ngoài vùng', not ov, ov)
            hr=await s('bai-40').get_attribute('href'); ok(n+': link đúng bài', hr=='../game/phu-quoc.html',hr)
            await pg.screenshot(path=f'/tmp/t6/map-{n}.png',full_page=True)
            # học xong bước 3 → sáng + mở boss
            await pg.evaluate("()=>{const g=JSON.parse(localStorage['rq-gate-v1']);g['bai-40']['7/1|5']={intro:1,game:1,practice:1,ok:1};localStorage['rq-gate-v1']=JSON.stringify(g)}")
            await pg.reload(); await pg.wait_for_selector('[data-node]'); await pg.wait_for_timeout(900)
            ok(n+': bài vừa xong được báo sáng', await pg.locator('.node-lit').count()==1 and 'SÁNG' in await pg.locator('#juice-layer').inner_text())
            ok(n+': Boss mở', await z.get_attribute('data-boss-node')=='open')
            await pg.reload(); await pg.wait_for_selector('[data-node]'); await pg.wait_for_timeout(700); ok(n+': lần sau không báo lại', await pg.locator('.node-lit').count()==0)
            # đánh boss: 1 sai rồi đúng hết
            await z.click(); await pg.wait_for_selector('[data-ask]'); await pg.wait_for_timeout(300)
            await pg.locator('[data-ask-opt][data-ok="0"]').first.click(); await pg.wait_for_timeout(250)
            ok(n+': sai mất 1 tim, ghi sổ từ', await pg.locator('[data-boss]').get_attribute('data-heart')=='2' and await pg.evaluate("Object.keys(JSON.parse(localStorage['rq-sotu-v1'])['7/1|5'].it).length")==1)
            await pg.screenshot(path=f'/tmp/t6/boss1-{n}.png'); await pg.locator('[data-ask-next]').click(); qs=set()
            for k in range(8):
                qs.add(await pg.locator('[data-ask-q]').inner_text()); await pg.locator('[data-ask-opt][data-ok="1"]').click(); await pg.wait_for_timeout(200)
                if k==1: await pg.screenshot(path=f'/tmp/t6/boss2-{n}.png')
                await pg.locator('[data-ask-next]').click(); await pg.wait_for_timeout(60)
            ok(n+': 8 câu đúng → thắng, không lặp câu', await pg.locator('[data-boss-end=win]').count()==1 and len(qs)==8, len(qs))
            j=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1'])"); ok(n+': thưởng +3 Bánh Quy lần đầu', j['cookies']==3, j.get('cookies'))
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/t6/boss3-{n}.png')
            await pg.get_by_role('button',name='🔁 Đánh lại').click(); await pg.wait_for_selector('[data-ask]')
            for k in range(3): await pg.locator('[data-ask-opt][data-ok="0"]').first.click(); await pg.wait_for_timeout(80); await pg.locator('[data-ask-next]').click(); await pg.wait_for_timeout(60)
            ok(n+': sai 3 câu → thua', await pg.locator('[data-boss-end=lose]').count()==1)
            await pg.get_by_text('Về bản đồ').click(); ok(n+': vùng có vương miện', await z.get_attribute('data-win')=='1')
            ok(n+': không lỗi JS', not pg.errs, pg.errs); await pg.context.close()
        pg=await page(b,1280,900,who=None); await pg.goto(B); await pg.wait_for_selector('[data-node]'); ok('khách: có chọn khối, mặc định lớp 7', await pg.locator('[data-grade]').count()==4)
        for g,c in (('6',11),('8',13),('9',17)): 
            await pg.locator(f'[data-grade="{g}"]').click(); await pg.wait_for_timeout(200); ok(f'lớp {g}: {c} bài', await pg.locator('[data-node]').count()==c, await pg.locator('[data-node]').count()); 
            ov=await pg.evaluate("[...document.querySelectorAll('[data-zone] h2')].map(e=>e.innerText.replace(/\\n/g,' ')).join(' | ')"); print('   ',ov)
            await pg.set_viewport_size({'width':375,'height':740}); await pg.wait_for_timeout(100); ok(f'lớp {g} trên điện thoại: không tràn', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth')); await pg.set_viewport_size({'width':1280,'height':900})
        await pg.goto(B+'?gv=1'); await pg.wait_for_selector('[data-node]'); ok('giáo viên: Boss mở sẵn để xem thử', await pg.locator('[data-zone="7|R"] [data-boss-node]').get_attribute('data-boss-node')=='open' and await pg.locator('[data-zone="7|5"] [data-boss-node]').get_attribute('data-boss-node')!='x')
        ok('không lỗi JS', not pg.errs, pg.errs)
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
