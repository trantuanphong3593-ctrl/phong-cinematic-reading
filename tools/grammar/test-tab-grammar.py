import asyncio
from playwright.async_api import async_playwright
R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for nm,w,h in (('pc',1280,900),('mobile',375,740)):
            for who in ('khach','hs'):
                c=await b.new_context(viewport={'width':w,'height':h}); await c.route('**script.google.com**',lambda r:r.abort()); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); T=f'{nm}/{who} '
                await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(600)
                if who=='hs': await pg.evaluate("localStorage['rq-who']=JSON.stringify({lop:'7/1',stt:5,ten:'Hoc Sinh A'});localStorage['rq-grammar-v1']=JSON.stringify({'np-past-simple':{'7/1|5':{story:1,st:[1,2,3,4],played:3}}})"); await pg.reload(); await pg.wait_for_timeout(1000)
                else:
                    ok(T+'chưa đăng nhập: tab ẩn', not await pg.locator('#subjectTabs').is_visible()); await pg.get_by_text('Thầy cô / khách').first.click(); await pg.wait_for_timeout(700)
                ok(T+'tab hiện', await pg.locator('#subjectTabs').is_visible()); ok(T+'mặc định Reading', await pg.locator('#grid').is_visible() and not await pg.locator('#grammar').is_visible())
                await pg.screenshot(path=f'/tmp/t6/gm0-{nm}-{who}.png'); await pg.locator('[data-subject=grammar]').click(); await pg.wait_for_timeout(400)
                bl=[await x.get_attribute('data-gr') for x in await pg.locator('[data-gr]').all()]; ok(T+'khối đúng', bl==(['7'] if who=='hs' else ['6','7','8','9']), bl); ok(T+'ẩn danh sách đọc', not await pg.locator('#grid').is_visible()); ok(T+'không tràn', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
                await pg.wait_for_timeout(400); await pg.screenshot(path=f'/tmp/t6/gm1-{nm}-{who}.png',full_page=True)
                if who=='hs': ok(T+'3 sao', await pg.locator('#grammar .lesson-stars').inner_text()=='★★★' or '★★★' in await pg.locator('#grammar .lesson-stars').inner_text())
                await pg.reload(); await pg.wait_for_timeout(900); 
                if who=='khach' and await pg.get_by_text('Thầy cô / khách').first.is_visible(): await pg.get_by_text('Thầy cô / khách').first.click(); await pg.wait_for_timeout(500)
                ok(T+'#grammar giữ sau tải lại', await pg.locator('#grammar').is_visible()); ok(T+'số thẻ', await pg.locator('#grammar .lesson-card').count()==(2 if who=='hs' else 13)); await pg.locator('#grammar .lesson-card').first.click(); await pg.wait_for_selector('[data-story], [data-start-story]'); ok(T+'mở bài', 'grammar-present-simple' in pg.url)
                await pg.locator('header a').first.click(); await pg.wait_for_timeout(1000); 
                if who=='khach' and await pg.get_by_text('Thầy cô / khách').first.is_visible(): await pg.get_by_text('Thầy cô / khách').first.click(); await pg.wait_for_timeout(500)
                ok(T+'quay lại tab Grammar', await pg.locator('#grammar').is_visible()); await pg.locator('[data-subject=reading]').click(); ok(T+'về Reading', await pg.locator('#grid').is_visible() and await pg.locator('#grid .lesson-card').count()>5); ok(T+'không lỗi', not er, er[:2]); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
