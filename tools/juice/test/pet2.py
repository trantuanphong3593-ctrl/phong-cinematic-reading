# Phần thưởng 2.0: ổ ấp, tiến hóa, kỹ năng, theme, nhiệm vụ, điểm danh. python3 pet2.py <file.html>
import asyncio, sys, json, datetime as D
from playwright.async_api import async_playwright
F=sys.argv[1]; U='http://localhost:8765/game/'+F+'?test&gv=1'; R=[]
def ok(n,v): R.append(bool(v)); print(('✔' if v else '✘'),n,flush=True)
T=D.date.today(); ds=lambda k:str(T-D.timedelta(days=k))
B=dict(coins=1000,skins=['default','gold','neon','dragon'],skin='default',pets=[],pet=None,egg=None)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    for tag,vp in (('pc ',{'width':1280,'height':900}),('mb ',{'width':390,'height':844})):
      c=await b.new_context(viewport=vp,timezone_id='UTC'); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      get=lambda: pg.evaluate("JSON.parse(localStorage.getItem('rq-juice-v1'))")
      async def setup(h='#khu-vui-choi',**k):
        await pg.goto(U+h); await pg.evaluate("s=>localStorage.setItem('rq-juice-v1',s)",json.dumps({**B,**k})); await pg.reload(); await pg.wait_for_timeout(700)
      async def play(g): await pg.locator(f'[data-play="{g}"]').click(); await pg.wait_for_timeout(500)
      async def ans(good=True):
        await pg.locator('[data-earn]').click(); await pg.locator(f'[data-qbox] button[data-ok="{int(good)}"]').first.click(); await pg.wait_for_timeout(1400)
      shot=lambda n: pg.screenshot(path=f'/tmp/t6/p2-{tag.strip()}-{n}.png')
      # dữ liệu cũ
      await setup(coins=77,pets=['cat'],pet='cat',egg={'id':'silver','prog':6,'need':12}); s=await get(); ok(tag+'dữ liệu cũ còn nguyên, trứng cũ 6/12 → 5/10','5/10' in await pg.locator('[data-egg-btn]').inner_text() and s['coins']==77 and s['pets']==['cat'])
      ok(tag+'điểm danh ngày đầu = 1',s['streak']['n']==1)
      hh=await pg.evaluate("document.querySelector('header').getBoundingClientRect().height"); ok(tag+f'header không tràn ngang (cao {hh:.0f}px)',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
      # mua trứng → ổ ấp
      await setup(); ok(tag+'ổ trống trên header',await pg.locator('[data-nest="-1"]').count()==1); await pg.locator('[data-egg-btn]').click(); await pg.wait_for_timeout(300); await shot('eggs'); await pg.locator('[data-buy-egg=silver]').click(); await pg.wait_for_timeout(200); s=await get()
      ok(tag+'mua trứng 50 xu, 0/10, chưa nở',s['coins']==950 and s['egg']=={'id':'silver','prog':0,'need':10} and not s['pets']); await pg.locator('[aria-label="Đóng"]').click()
      await play('td'); await ans(); await ans(); await ans(); s=await get(); ok(tag+'3 câu đúng = 3 điểm ấm',s['egg']['prog']==3); await ans(); s=await get(); ok(tag+'Fever: +2 điểm ấm (3→5), trứng nứt',s['egg']['prog']==5 and await pg.locator('[data-nest="1"]').count()==1); await shot('fever')
      ok(tag+'nhiệm vụ: đúng 4, chơi game 1, fever 1',(s['day']['ok'],s['day']['game'],s['day']['fever'])==(4,1,1))
      n=await pg.locator('[data-quest-btn]').get_attribute('data-quest-btn'); c0=s['coins']; await pg.locator('[data-quest-btn]').click(); await pg.wait_for_timeout(300); await shot('quest')
      await pg.locator('[data-claim=game]').click(); await pg.locator('[data-claim=fever]').click(); await pg.wait_for_timeout(200); s=await get(); ok(tag+'nhận quà: +30 xu, +1 bánh quy; không nhận lại được',n=='2' and s['coins']==c0+30 and s['cookies']==1 and await pg.locator('[data-claim]').count()==0)
      # các giai đoạn trứng
      for w,sg in ((3,0),(4,1),(6,1),(7,2),(9,2),(10,3)):
        await setup(egg={'id':'silver','prog':w,'need':10}); a=await pg.locator('[data-egg-btn]').get_attribute('data-nest')
        if a!=str(sg): ok(tag+f'giai đoạn {w}',False)
        if w in(6,9): await pg.locator('[data-egg-btn]').click(); await pg.wait_for_timeout(300); await shot(f'egg{w}')
      ok(tag+'4 giai đoạn trứng đúng ngưỡng 0–3/4–6/7–9/10',True)
      # nở trùng
      await setup(egg={'id':'silver','prog':10,'need':10},pets=['cat','corgi','turtle','owl','shark','fox','dragon','phoenix','unicorn'],pet='cat'); await pg.locator('[data-egg-btn]').click(); await pg.locator('[data-hatch]').click(); await pg.wait_for_timeout(1950); await shot('hatch'); s=await get()
      ok(tag+'nở trùng → +1 sao cho loài đó, không mất/hoàn xu',sum(s['stars'].values())==1 and s['coins']==1000 and s['egg'] is None and len(s['pets'])==9)
      # phòng thú cưng + tiến hóa
      await setup(pets=['cat','owl','dragon','fox','turtle'],pet='dragon',lv={'owl':3,'fox':2,'dragon':3},cookies=2,stars={'cat':2}); await pg.locator('[data-shop-btn]').click(); await pg.locator('[data-tab=pets]').click(); await pg.wait_for_timeout(600); await pg.locator('[data-pet=cat]').click(); await pg.wait_for_timeout(200)
      ok(tag+'2 bánh quy chưa đủ lên Lv2',await pg.locator('[data-up=cookies]').is_disabled()); await pg.locator('[data-buy-cookie]').click(); await pg.locator('[data-up=cookies]').click(); await pg.wait_for_timeout(300); s=await get(); ok(tag+'mua bánh 20 xu, 3 bánh → Lv2',s['coins']==980 and s['cookies']==0 and s['lv']['cat']==2)
      await pg.locator('[data-up=stars]').click(); await pg.wait_for_timeout(300); s=await get(); ok(tag+'2 sao → Lv3 (tối đa)',s['lv']['cat']==3 and s['stars']['cat']==0 and await pg.locator('[data-up]').count()==0)
      await pg.wait_for_timeout(1500); await shot('room'); ok(tag+'con chưa mở là ??? (4 con)',await pg.locator('[data-own="0"]').count()==4)
      bx=await pg.locator('[data-room-scene]').bounding_box(); h=0
      for i in range(12):
        await pg.mouse.click(bx['x']+bx['width']*(.1+i*.07),bx['y']+bx['height']*.8); h=max(h,await pg.locator('.jheart').count())
        if h: break
      ok(tag+'chạm thú trong phòng → tim bay',h>0)
      # theme
      await pg.locator('[data-tab=skin]').click(); await pg.wait_for_timeout(1300); await shot('skins'); 
      for t in ('gb','sunset'):
        await pg.locator(f'[data-theme-pick={t}]').click(); await pg.locator('[aria-label="Đóng"]').click(); await pg.wait_for_timeout(200); await shot('hub-'+t); await pg.evaluate("location.hash='#bai-hoc'"); await pg.locator('nav button').nth(1).click(); await pg.wait_for_timeout(700); await shot('lesson-'+t); await pg.locator('[data-shop-btn]').click()
      await pg.reload(); ok(tag+'theme nhớ sau khi tải lại',await pg.evaluate("document.documentElement.dataset.rqt")=='sunset')
      # xoa đầu trong game + cấp 3
      await setup(pets=['phoenix'],pet='phoenix',lv={'phoenix':3},skin='dragon'); await play('meteor'); await pg.wait_for_timeout(500); r=await pg.locator('#juice-pet').bounding_box(); await pg.mouse.click(r['x']+28,r['y']+30); await pg.wait_for_timeout(350); await shot('pet-game'); ok(tag+'xoa đầu thú trong game → tim + lời nói',await pg.locator('.jheart').count()>0 and await pg.locator('#juice-bubble').is_visible())
      await setup(pets=['phoenix'],pet='phoenix'); await play('td'); await ans(); await ans(); ok(tag+'Phượng Hoàng: Fever sau 2 câu',await pg.evaluate("document.documentElement.classList.contains('juice-fever')"))
      for pt in ('cat','owl'):
        await setup(pets=[pt],pet=pt); await play('td'); await ans(); s=await get(); ok(tag+pt+': +15% xu (10 → 12)',s['coins']==1012)
      # điểm danh
      await setup(streak={'n':6,'last':ds(1)}); s=await get(); ok(tag+'ngày thứ 7 → 1 vé',s['streak']['n']==7 and s['tickets']==1); await pg.reload(); await pg.wait_for_timeout(300); ok(tag+'tải lại cùng ngày không tặng thêm',(await get())['tickets']==1)
      await pg.locator('[data-egg-btn]').click(); await pg.locator('[data-use-ticket]').click(); s=await get(); ok(tag+'dùng vé → Trứng Hiếm miễn phí',s['tickets']==0 and s['egg']['rare'] and s['coins']==1000)
      bad=0
      for i in range(6):
        await setup(egg={'id':'gold','rare':True,'prog':10,'need':10}); await pg.locator('[data-egg-btn]').click(); await pg.locator('[data-hatch]').click(); await pg.wait_for_timeout(1700); bad+=(await get())['pet'] in('cat','corgi','turtle')
      ok(tag+'Trứng Hiếm luôn ra Hiếm trở lên (6 lần)',bad==0)
      await setup(streak={'n':6,'last':ds(2)}); ok(tag+'nghỉ 1 ngày → về 1',(await get())['streak']['n']==1)
      await setup(day={'d':ds(1),'ok':5,'game':1,'fever':1,'got':['ok']}); ok(tag+'sang ngày mới nhiệm vụ làm mới',(await get())['day']=={'d':str(T),'ok':0,'game':0,'fever':0,'got':[]})
      await c.close()
    print(F,sum(R),'/',len(R),'errors:',errs[:3]); await b.close()
asyncio.run(m())
