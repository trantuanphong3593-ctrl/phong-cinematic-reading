import asyncio,sys
from playwright.async_api import async_playwright
P=[('quoc-hoc-hue','42'),('special-afternoon','43'),('school-interview','44'),('westminster-school','45')]
async def run(b,page,n,vp,tag):
    c=await b.new_context(viewport=vp,device_scale_factor=1); p=await c.new_page(); err=[]
    p.on('pageerror',lambda e:err.append(str(e))); p.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
    await p.goto(f'http://localhost:8765/game/{page}.html'); await p.wait_for_timeout(1500)
    S=lambda k:p.screenshot(path=f'/tmp/s/{n}-{tag}-{k}.png')
    async def tap(t): await p.click(t,timeout=25000)
    inp=await p.query_selector('input'); print(n,'has input',bool(inp))
    await S('1title'); await p.locator('section button.font-pixel').last.click(); await p.wait_for_selector('[data-ask]'); await p.wait_for_timeout(700); await S('2ask')
    await p.locator('button[data-ok=false]').first.click(); await p.wait_for_timeout(400)
    await p.locator('button[data-ok=true]').first.click(); await p.wait_for_selector('.hold-btn',timeout=25000)
    h=await p.locator('.hold-btn').bounding_box(); await p.mouse.move(h['x']+40,h['y']+20); await p.mouse.down(); await p.wait_for_timeout(1500); await S('3a'); await p.wait_for_timeout(1500); await S('3b'); await p.wait_for_selector('[data-tag=hold]',timeout=60000); await p.mouse.up(); await p.wait_for_timeout(500); await S('3c')
    await p.wait_for_selector('canvas[data-step=done]',timeout=30000); await p.locator('section button.font-pixel').last.click(); await p.wait_for_selector('[data-spot="0"]')
    for k in range(3):
        await p.locator(f'[data-spot="{k}"]').click(timeout=30000)
        if k==1: await p.wait_for_timeout(500); await S('4spots')
        await p.wait_for_function("()=>{const b=document.querySelectorAll('[data-spot]');return !b.length||[...b].some(x=>!x.disabled)}",timeout=30000)
    await p.wait_for_selector('canvas[data-step=done]',timeout=30000); await p.locator('section button.font-pixel').last.click(); await p.wait_for_selector('[data-board]'); await p.wait_for_timeout(700); await S('5fin')
    await p.locator('section button.font-pixel').last.click(); await p.wait_for_timeout(1200); await S('6lesson'); print(n,tag,'err',err[:4]); await c.close()
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for vp,tag in(({'width':1100,'height':900},'pc'),({'width':390,'height':844},'ph')):
            if len(sys.argv)>1 and sys.argv[1]!=tag: continue
            for i in range(0,4,2): await asyncio.gather(*[run(b,a,n,vp,tag) for a,n in P[i:i+2] if n=='44'])
        await b.close()
asyncio.run(main())
