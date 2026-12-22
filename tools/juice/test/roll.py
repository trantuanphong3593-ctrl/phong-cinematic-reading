# Thử tổng hợp sau khi nhân ra. python3 roll.py <html> <bai-NN hoặc ->
import asyncio, sys, json
from playwright.async_api import async_playwright
F=sys.argv[1]; U='http://localhost:8765/game/'+F+'?test&gv=1'; R=[]
def ok(n,v): R.append(bool(v)); (v or print('✘',n,flush=True))
ALL='cat corgi turtle chick rabbit duck fox owl shark redpanda chameleon dragon phoenix unicorn saola clouddragon'.split()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    for vp in ({'width':1280,'height':900},{'width':390,'height':844}):
      T='pc ' if vp['width']>500 else 'mb '; pg=await b.new_page(viewport=vp); pg.set_default_timeout(9000); pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      get=lambda: pg.evaluate("JSON.parse(localStorage.getItem('rq-juice-v1'))"); vis=lambda i: pg.evaluate("i=>getComputedStyle(document.getElementById(i)).display==='block'",i)
      S=dict(coins=500,skins=['default','neon'],skin='neon',pets=ALL,pet='saola',pet2='clouddragon',lv={'saola':3},egg={'id':'silver','prog':6,'need':12},acc=['hat'],wear={'saola':{'head':'hat'}})
      async def go(h,**k): await pg.goto(U+h); await pg.evaluate("s=>localStorage.setItem('rq-juice-v1',s)",json.dumps({**S,**k})); await pg.reload(); await pg.wait_for_timeout(600)
      async def step(n,f):
        try: await f()
        except Exception as e: ok(T+n+' '+str(e).split('\n')[0][:120],False)
      async def a():
        await go('#bai-hoc'); ok(T+'trứng cũ 6/12 → 5/10','5/10' in await pg.locator('[data-egg-btn]').inner_text()); ok(T+'không tràn ngang',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1")); ok(T+'thú ở bài học',await vis('juice-pet'))
        await pg.locator('[data-quest-btn]').click(); ok(T+'3 nhiệm vụ',await pg.locator('[data-quest]').count()==3); await pg.keyboard.press('Escape')
        await pg.locator('[data-shop-btn]').click(); await pg.locator('[data-tab=pets]').click(); await pg.wait_for_timeout(300); ok(T+'16 thú trong Dex',await pg.locator('[data-pet]').count()==16); await pg.locator('[data-act=pat]').click(); await pg.wait_for_timeout(200); ok(T+'xoa đầu',(await get())['hap']['saola']['v']==60); await pg.keyboard.press('Escape')
      async def pr():
        await go('#luyen-tap'); await pg.locator('[data-practice] button').nth(1).click(); await pg.wait_for_timeout(250); n=0
        for i in range(40):
          if await pg.locator('[data-practice] [data-over]').count(): await pg.reload(); await pg.wait_for_timeout(500); await pg.locator('[data-practice] button').nth(1).click(); await pg.wait_for_timeout(250)
          if not await pg.locator('[data-practice] [data-opt]:not([disabled])').count(): break
          await pg.locator('[data-practice] [data-opt]:not([disabled])').nth(i%3).click(); await pg.wait_for_timeout(100); n=(await get())['day']['ok']
          if n: break
          await pg.locator('[data-practice] [data-explain] button').click(); await pg.wait_for_timeout(100)
        s=await get(); ok(T+'luyện tập cộng nhiệm vụ, không cộng xu',n>=1 and s['coins']==500)
      async def g():
        await go('#khu-vui-choi',pet='cat',pet2='owl'); await pg.locator('[data-play=td]').click(); await pg.locator('[data-earn]').click(); await pg.locator('[data-qbox] button[data-ok="1"]').first.click(); await pg.wait_for_timeout(500); s=await get(); ok(T+f"xu 10→12, trứng +2 ({s['coins']},{s['egg']['prog']})",s['coins']==512 and s['egg']['prog']==7); await pg.wait_for_timeout(900)
        for k in ('meteor','sky','whack'): await pg.locator('[data-back]').click(); await pg.locator(f'[data-play={k}]').click(); await pg.wait_for_timeout(900); ok(T+k+' có thú',await vis('juice-pet') and await vis('juice-pet2'))
        await pg.locator('[data-back]').click(); await pg.locator('[data-play=fish]').click(); await pg.locator('[data-fm=solo]').click(); await pg.wait_for_timeout(300); await pg.locator('[data-qbox] button[data-ok="1"]').click(); await pg.wait_for_timeout(700); ok(T+'câu cá +xu',(await get())['coins']>s['coins'])
      async def ar():
        await go('#dau-truong',pet='dragon',pet2='saola'); ok(T+'nút online',await pg.locator('[data-vs=online]').count()==1); await pg.locator('[data-vs=cpu]').click(); await pg.locator('[data-mode=tank]').click(); await pg.wait_for_selector('button[data-ok="1"]'); await pg.locator('button[data-ok="1"]:not([disabled])').first.click(); await pg.wait_for_timeout(1500); h=await pg.evaluate("__arena.current.hp"); ok(T+f'xe tăng 22 sát thương {h}',h[1]<=78 and await vis('juice-pet'))
      async def sp():
        await go('#the-thao'); ok(T+'thể thao có online',await pg.locator('[data-vs=online]').count()==1); await pg.locator('[data-vs=cpu]').click(); await pg.locator('[data-pick=bas]').click(); await pg.locator('[data-start]').click(); await pg.wait_for_selector('[data-sport=bas]'); await pg.wait_for_timeout(1500); ok(T+'bóng rổ có câu hỏi',await pg.locator('button[data-ok="1"]').count()>=1)
      for n,f in (('bài học',a),('luyện tập',pr),('mini-game',g),('đấu trường',ar),('thể thao',sp)): await step(n,f)
      await pg.close()
    ok('lỗi JS '+str(errs[:2]),not errs); print(F,sum(R),'/',len(R)); await b.close()
asyncio.run(m())
