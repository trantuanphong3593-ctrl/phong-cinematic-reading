import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); c=await b.new_context(viewport={'width':375,'height':740}); pg=await c.new_page()
        await pg.add_init_script("""(()=>{const r=window.requestAnimationFrame;window.__n=0;window.requestAnimationFrame=f=>r(t=>{window.__n++;f(t)});const a=EventTarget.prototype.addEventListener,d=EventTarget.prototype.removeEventListener;window.__k=new Set();window.addEventListener=function(t,f,o){if(t==='keydown'||t==='keyup')__k.add(f);return a.call(window,t,f,o)};window.removeEventListener=function(t,f,o){__k.delete(f);return d.call(window,t,f,o)}})()""")
        await pg.goto('http://localhost:8765/game/grammar-past-simple.html?test'); await pg.evaluate("localStorage['rq-muted']='1'"); s=await c.new_cdp_session(pg); await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
        async def rate(n):
            await pg.wait_for_timeout(2500); await pg.evaluate('__n=0'); r=await pg.evaluate("new Promise(r=>{const o=performance.now();let l=o,m=0,k=0;const f=t=>{m=Math.max(m,t-l);l=t;k++;t-o<3000?requestAnimationFrame(f):r([Math.round(k/((t-o)/1000)),Math.round(m)])};requestAnimationFrame(f)})"); print(n,'fps',r[0],'khung chậm nhất',r[1],'ms · vòng vẽ/khung',round(await pg.evaluate('__n')/(r[0]*3)-1,1),'· bộ nghe phím',await pg.evaluate('__k.size'),flush=True)
        await pg.locator('[data-hero=mina]').click(); await pg.locator('[data-start-story]').click(); await rate('truyện')
        await pg.locator('[data-tab=academy]').click(); await rate('học viện'); await pg.locator('[data-tab=quiz]').click(); await rate('phá án')
        await pg.locator('[data-tab=arcade]').click(); await rate('khu vui chơi')
        for g in ('meteor','whack'): await pg.locator(f'[data-play={g}]').click(); await rate(g); await pg.locator('[data-back]').click()
        await pg.locator('[data-play=pen]').click(); await pg.locator('[data-start]').click(); await rate('luân lưu'); await pg.locator('[data-tab=academy]').click(); await rate('về học viện'); await b.close()
asyncio.run(m())
