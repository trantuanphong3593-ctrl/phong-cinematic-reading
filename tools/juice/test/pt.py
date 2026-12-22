# Kiểm đặc tính thú cưng + ấp trứng. python3 pt.py <file.html>
import asyncio, sys, json
from playwright.async_api import async_playwright
F = sys.argv[1]; U = 'http://localhost:8765/game/' + F + '?test&gv=1#khu-vui-choi'
R = []
def ok(name, v): R.append((name, bool(v))); print(('✔' if v else '✘'), name)
def state(pet, egg=None, coins=500): return json.dumps({'coins': coins, 'skins': ['default'], 'skin': 'default', 'pets': [pet] if pet else [], 'pet': pet, 'egg': egg})
async def m():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; pg = await b.new_page(viewport={'width': 1280, 'height': 800}); pg.on('pageerror', lambda e: errs.append(str(e)))
        async def setup(pet, egg=None, game='td'):
            await pg.goto(U); await pg.evaluate(f"localStorage.setItem('rq-juice-v1', {json.dumps(state(pet, egg))})"); await pg.reload(); await pg.wait_for_timeout(600)
            await pg.locator(f'[data-play="{game}"]').click(); await pg.wait_for_timeout(500)
        async def ans(good=True):
            await pg.locator('[data-earn]').click(); await pg.locator(f'[data-qbox] button[data-ok="{1 if good else 0}"]').first.click(); await pg.wait_for_timeout(1400)
        coins = lambda: pg.evaluate("JSON.parse(localStorage.getItem('rq-juice-v1')).coins")
        await setup('cat'); c0 = await coins(); await ans(); ok('🐱 Mèo: +15% xu (12)', await coins() == c0 + 12)
        await setup('owl'); ok('🦉 Cú: 50:50 ×2', '×2' in await pg.locator('[data-power=fifty]').inner_text())
        await setup('corgi'); ok('🐶 Corgi: khiên bật sẵn', 'Khiên BẬT' in await pg.locator('[data-power=shield]').inner_text())
        await setup('phoenix'); ok('🔥 Phượng Hoàng: Khiên ×2', '×2' in await pg.locator('[data-power=shield]').inner_text())
        await setup('dragon'); await ans(); await ans(); ok('🐉 Rồng: Fever sau 2 câu', await pg.evaluate("document.documentElement.classList.contains('juice-fever')"))
        await setup('shark'); await ans(); await ans(); await ans(); await ans(False)
        ok('🦈 Cá Mập: sai 1 lần vẫn giữ Fever', await pg.evaluate("document.documentElement.classList.contains('juice-fever')"))
        await setup('fox'); c0 = await coins()
        for _ in range(5): await ans()
        c1 = await coins(); print('   cáo: xu tăng', c1 - c0); ok('🦊 Cáo: combo x5 thưởng thêm 20 xu', c1 - c0 == 10 * 3 + 20 * 2 + 20)
        await setup('turtle', game='meteor'); await pg.locator('[data-power=freeze]').click(); await pg.wait_for_timeout(9500)
        ok('🐢 Rùa: Đóng Băng còn chạy sau 9,5 giây', await pg.locator('[data-frozen]').count() == 1)
        await setup('unicorn', {'id': 'silver', 'prog': 0, 'need': 10}); await ans()
        ok('🦄 Kỳ Lân: ấp trứng +2', 'egg' in (e := json.loads(await pg.evaluate("localStorage.getItem('rq-juice-v1')"))) and e['egg']['prog'] == 2)
        ok('nút 🥚 trên header hiện tiến độ', '2/10' in await pg.locator('[data-egg-btn]').inner_text())
        await setup(None, {'id': 'gold', 'prog': 4, 'need': 10}); await ans(False)
        ok('Trứng Vàng: sai 1 câu lạnh −1', json.loads(await pg.evaluate("localStorage.getItem('rq-juice-v1')"))['egg']['prog'] == 3)
        await setup(None, {'id': 'diamond', 'prog': 10, 'need': 10}); await pg.locator('[data-egg-btn]').click(); await pg.locator('[data-hatch]').click(); await pg.wait_for_timeout(2000)
        r = await pg.evaluate("JSON.parse(localStorage.getItem('rq-juice-v1'))"); ok('nở trứng kim cương', len(r['pets']) == 1 and r['egg'] is None)
        await pg.screenshot(path='/tmp/t6/p-hatch.png')
        print(F, sum(v for _, v in R), '/', len(R), 'errors:', errs[:3]); await b.close()
asyncio.run(m())
