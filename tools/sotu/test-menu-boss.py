import asyncio, json, glob
from playwright.async_api import async_playwright
R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '')
F={'intro':1,'game':1,'practice':1,'ok':1}
G='http://localhost:8765/'
L=json.load(open('/home/claude/phong-cinematic-reading/lessons/index.json'))['lessons']
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for (n,w,h) in (('mobile',375,740),('pc',1280,850)):
            c=await b.new_context(viewport={'width':w,'height':h}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); await pg.route('**/script.google.com/**',lambda r:r.abort())
            await pg.goto(G+'index.html'); await pg.wait_for_timeout(700)
            ok(n+': chưa đăng nhập thì chưa thấy nút', not await pg.locator('#mapLink').is_visible())
            await pg.locator('.login-guest').click(); await pg.wait_for_timeout(200); await pg.locator('[data-grade="8"]').click(); ok(n+': khách lọc lớp 8 → bản đồ lớp 8', await pg.locator('#mapLink').get_attribute('href')=='game/ban-do.html?lop=8')
            ok(n+': không tràn', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth')); await pg.screenshot(path=f'/tmp/t6/menu-{n}.png')
            await pg.locator('#mapLink').click(); await pg.wait_for_selector('[data-node]'); ok(n+': mở đúng lớp 8', await pg.locator('[data-grade="8"]').get_attribute('aria-pressed')=='true' and await pg.locator('[data-node]').count()==9)
            await pg.locator('a[aria-label="Về danh sách bài"]').click(); await pg.wait_for_selector('.lesson-card'); ok(n+': quay lại danh sách', True)
            await pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'9/5',stt:3,ten:'Hoc Sinh Thu'})"); await pg.reload(); await pg.wait_for_timeout(700); ok(n+': học sinh 9/5 → bản đồ lớp 9', await pg.locator('#mapLink').get_attribute('href')=='game/ban-do.html?lop=9')
            ok(n+': không lỗi JS', not er, er); await c.close()
        # Boss mọi vùng: học sinh đã xong hết bài của khối → mở; đánh thắng, mọi bài trong Unit đều có câu
        for g in (6,7,8,9):
            who={'lop':{6:'6',7:'7/1',8:'8',9:'9/5'}[g],'ten':'Hoc Sinh Thu',**({'khac':True} if g in(6,8) else {'stt':5})}; key=f"{who['lop']}|{'hoc sinh thu' if g in (6,8) else 5}"
            d={'rq-who':who,'rq-gate-v1':{l['id']:{key:F} for l in L if l['grade']==g and l['number']>3},**{f'rq-stars-bai-0{i}':{'story':1,'quiz':{'right':8}} for i in (1,2,3)}}
            c=await b.new_context(viewport={'width':1280 if g%2 else 375,'height':850}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); await pg.route('**/script.google.com/**',lambda r:r.abort())
            await pg.add_init_script("if(!localStorage._t){localStorage._t=1;const d=%s;for(const k in d)localStorage.setItem(k,JSON.stringify(d[k]))}"%json.dumps(d))
            await pg.goto(G+'game/ban-do.html'); await pg.wait_for_selector('[data-node]'); zs=[await z.get_attribute('data-zone') for z in await pg.locator('[data-zone]').all()]
            for z in zs:
                bn=pg.locator(f'[data-zone="{z}"] [data-boss-node]'); 
                if await bn.get_attribute('data-boss-node')!='open': ok(z+' mở',False); continue
                nl=await pg.locator(f'[data-zone="{z}"] [data-node]').count(); await bn.click(); await pg.wait_for_selector('[data-ask]'); src=set(); qs=[]; nm=(await pg.locator('[data-boss] h2').inner_text()).split('\n')[0]
                if z in ('7|3','7|4','7|5'): await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/t6/bz{z[-1]}.png')
                for k in range(8):
                    t=await pg.locator('[data-boss] p.text-indigo-200').inner_text(); src.add(t.split('· bài ')[1].split()[0]); qs.append(await pg.locator('[data-ask-q]').inner_text()); await pg.locator('[data-ask-opt][data-ok="1"]').click(); await pg.wait_for_timeout(50); await pg.locator('[data-ask-next]').click(); await pg.wait_for_timeout(40)
                w_=await pg.locator('[data-boss-end=win]').count(); ok(f'{z} {nm}: thắng, {len(src)}/{nl} bài có câu, không lặp', w_==1 and len(src)==min(8,nl) and len(set(qs))==8, (src,len(set(qs)))); await pg.get_by_text('Về bản đồ').click()
            ok(f'lớp {g}: không lỗi JS', not er, er); j=await pg.evaluate("JSON.parse(localStorage['rq-juice-v1'])"); ok(f'lớp {g}: thưởng Bánh Quy {3*len(zs)}+', j['cookies']>=3*len(zs), j['cookies']); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
