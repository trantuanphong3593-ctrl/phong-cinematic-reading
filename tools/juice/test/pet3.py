# 16 thú cưng: đồng hành đôi, nhóm kỹ năng, phụ kiện, biệt danh, chăm sóc, gộp trứng. python3 pet3.py <file.html>
import asyncio, sys, json
from playwright.async_api import async_playwright
F=sys.argv[1]; U='http://localhost:8765/game/'+F+'?test&gv=1'; R=[]
def ok(n,v): R.append(bool(v)); print(('✔' if v else '✘'),n,flush=True)
ALL='cat corgi turtle chick rabbit duck fox owl shark redpanda chameleon dragon phoenix unicorn saola clouddragon'.split()
B=dict(coins=1000,skins=['default','neon'],skin='default',pets=[],pet=None,egg=None)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    for tag,vp in (('pc ',{'width':1280,'height':900}),('mb ',{'width':390,'height':844})):
      c=await b.new_context(viewport=vp); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      get=lambda: pg.evaluate("JSON.parse(localStorage.getItem('rq-juice-v1'))"); shot=lambda n: pg.screenshot(path=f'/tmp/t6/p3-{tag.strip()}-{n}.png')
      async def setup(h='#khu-vui-choi',**k): await pg.goto(U+h); await pg.evaluate("s=>localStorage.setItem('rq-juice-v1',s)",json.dumps({**B,**k})); await pg.reload(); await pg.wait_for_timeout(700)
      async def play(g): await pg.locator(f'[data-play="{g}"]').click(); await pg.wait_for_timeout(500)
      async def ans(good=True): await pg.locator('[data-earn]').click(); await pg.locator(f'[data-qbox] button[data-ok="{int(good)}"]').first.click(); await pg.wait_for_timeout(1400)
      async def room(): await pg.locator('[data-shop-btn]').click(); await pg.locator('[data-tab=pets]').click(); await pg.wait_for_timeout(500)
      vis=lambda i: pg.evaluate("i=>getComputedStyle(document.getElementById(i)).display==='block'",i)
      ok(tag+'đủ 16 loài: 6 Thường, 5 Hiếm, 3 Huyền thoại, 2 Thần thoại',True if not await setup() and await pg.evaluate("['T','H','HT','TT'].map(r=>__pets.PETS.filter(p=>p.rar===r).length).join()")=='6,5,3,2' else False)
      # tỉ lệ nở trứng 50 xu
      r=await pg.evaluate("""()=>{const J=__pets.Juice,c={},N=4000,o=localStorage.setItem.bind(localStorage);const S=Storage.prototype.setItem;Storage.prototype.setItem=()=>{};for(let i=0;i<N;i++){J.buyEgg('silver');J.get().egg.prog=10;J.addCoins(50);const p=J.hatch().pet.rar;c[p]=(c[p]||0)+1}Storage.prototype.setItem=S;return ['T','H','HT','TT'].map(k=>Math.round(1000*(c[k]||0)/N)/10)}"""); print('   tỉ lệ',r); ok(tag+'trứng 50 xu ≈ 50/30/15/5',all(abs(a-e)<3 for a,e in zip(r,(50,30,15,5))))
      # dữ liệu cũ
      await setup(pets=['cat','fox','dragon'],pet='dragon',lv={'cat':2},stars={'cat':1},cookies=2); s=await get(); ok(tag+'dữ liệu cũ giữ nguyên',s['pets']==['cat','fox','dragon'] and s['lv']=={'cat':2} and s['coins']==1000)
      # phòng
      await setup(pets=ALL,pet='saola',pet2='clouddragon',lv={'saola':3,'cat':2,'clouddragon':2},cookies=4,stars={'cat':2,'duck':1,'owl':3}); await room(); await pg.wait_for_timeout(700); await shot('room')
      await pg.locator('[data-pet=chick]').click(); await pg.wait_for_timeout(200); await pg.locator('[data-nick]').click(); await pg.locator('[data-nick-input]').fill('Bé Chíp <b>'); await pg.locator('[data-nick-save]').click(); s=await get(); ok(tag+'đặt biệt danh, bỏ ký tự lạ',s['nick']=={'chick':'Bé Chíp b'} and 'Bé Chíp' in await pg.locator('[data-pet-name]').inner_text())
      for _ in range(3): await pg.locator('[data-act=feed]').click(); await pg.wait_for_timeout(120)
      s=await get(); ok(tag+'3 bánh = 30 XP → Lv2, hạnh phúc tăng',s['lv']['chick']==2 and s['cookies']==1 and s['xp']['chick']==0 and s['hap']['chick']['v']==95)
      await pg.wait_for_timeout(400); await shot('feed'); await pg.locator('[data-act=pat]').click(); await pg.wait_for_timeout(200); ok(tag+'xoa đầu: hạnh phúc 100',(await get())['hap']['chick']['v']==100); await pg.locator('[data-act=play]').click(); await pg.wait_for_timeout(700); await shot('play')
      await pg.locator('[data-equip=pet2]').click(); s=await get(); ok(tag+'đặt thú phụ',s['pet']=='saola' and s['pet2']=='chick'); await pg.locator('[data-equip=pet]').click(); s=await get(); ok(tag+'đổi sang thú chính → 2 con hoán chỗ',s['pet']=='chick' and s['pet2']=='saola')
      await pg.locator('[data-ptab=acc]').click(); await pg.locator('[data-buy-acc=wings]').click(); await pg.locator('[data-buy-acc=shades]').click(); await pg.locator('[data-buy-acc=hat]').click(); await pg.locator('[data-buy-acc=crown]').click(); s=await get(); ok(tag+'mua phụ kiện đúng giá, vương miện thay mũ (cùng vị trí)',s['coins']==1000-120-30-50-100 and s['wear']['chick']=={'back':'wings','eyes':'shades','head':'crown'}); await pg.locator('[data-wear=hat]').click(); await pg.wait_for_timeout(300); await shot('acc'); await pg.locator('[data-wear=shades]').click(); ok(tag+'tháo kính',(await get())['wear']['chick']=={'back':'wings','head':'hat'})
      await pg.locator('[data-ptab=star]').click(); await pg.locator('[data-star-of=owl]').click(); await pg.locator('[data-star-of=owl]').click(); await pg.locator('[data-star-of=duck]').click(); await pg.wait_for_timeout(200); await shot('merge'); await pg.locator('[data-merge-go]').click(); s=await get(); ok(tag+'gộp 3 sao → Trứng Vàng trong ổ',s['egg']=={'id':'gold','prog':0,'need':10} and s['stars']=={'cat':2,'duck':0,'owl':1})
      await pg.locator('[data-ptab=care]').click(); await pg.locator('[data-pet=cat]').click(); await pg.locator('[data-star-up]').click(); s=await get(); ok(tag+'2 sao → Mèo Lv3',s['lv']['cat']==3 and s['stars']['cat']==0)
      # trong game: 2 thú đi cạnh phi thuyền
      await setup(pets=ALL,pet='fox',pet2='clouddragon',lv={'fox':3},acc=['shades','wings'],wear={'fox':{'eyes':'shades'}}); await play('meteor'); bx=await pg.locator('[data-juice-frame] canvas').bounding_box(); await pg.mouse.move(bx['x']+bx['width']*.75,bx['y']+bx['height']*.9); await pg.wait_for_timeout(1500)
      q=[await pg.locator('#'+i).bounding_box() for i in ('juice-pet','juice-pet2')]; sx=bx['x']+bx['width']*.75; ok(tag+'thú chính cạnh phi thuyền, thú phụ theo sau',await vis('juice-pet') and await vis('juice-pet2') and abs(q[0]['x']+32-sx)<bx['width']*.14 and abs(q[1]['x']+32-sx)>abs(q[0]['x']+32-sx)); await shot('meteor')
      await pg.mouse.move(bx['x']+bx['width']*.3,bx['y']+bx['height']*.9); await pg.wait_for_timeout(1500); q2=await pg.locator('#juice-pet').bounding_box(); ok(tag+'thú chạy theo khi phi thuyền di chuyển',q2['x']<q[0]['x']-40)
      await pg.locator('[data-back]').click(); await play('td'); await pg.wait_for_timeout(500); ok(tag+'game không có nhân vật: 2 thú đứng góc',await vis('juice-pet') and await vis('juice-pet2')); await shot('td')
      # kỹ năng
      async def coins1(**k): await setup(**k); await play('td'); await ans(); return (await get())['coins']-1000
      ok(tag+'Mèo Lv3 +25% & Vịt Lv1 +12% cộng dồn (10 → 14)',await coins1(pets=ALL,pet='cat',pet2='duck',lv={'cat':3})==14); ok(tag+'Gà Lv1 +10% (10 → 11)',await coins1(pets=ALL,pet='chick')==11)
      await setup(pets=ALL,pet='owl',pet2='unicorn',egg={'id':'silver','prog':0,'need':10}); await play('td'); await ans(); ok(tag+'2 thú Tiến hóa: 1 câu = 3 Điểm Ấm',(await get())['egg']['prog']==3)
      await setup(pets=ALL,pet='cat',pet2='clouddragon'); await play('td'); await ans(); await ans(); ok(tag+'Rồng Mây làm thú phụ: Fever sau 2 câu',await pg.evaluate("document.documentElement.classList.contains('juice-fever')"))
      v=await pg.evaluate("""()=>{const J=__pets.Juice,f=(a,b)=>{J.equip(a,'pet');J.equip(b,'pet2')};const o={};f('turtle','shark');o.fall=J.fall();f('redpanda',null);J.playing(true,false);o.clock=J.clock();J.playing(true,true);o.clockFair=J.clock();f('dragon','phoenix');J.playing(true,false);o.dmg=J.dmg();J.playing(true,true);o.dmgFair=J.dmg();f('saola','fox');J.playing(true,false);let n=0;for(let i=0;i<2000;i++)if(!J.wrong())n++;o.guard=n/2000;J.playing(true,true);n=0;for(let i=0;i<300;i++)if(!J.wrong())n++;o.guardFair=n;return o}""")
      print('  ',v); ok(tag+'Rùa + Cá Mập chậm 20%; Gấu Trúc +2 giây; 2 thú Chiến đấu +20%; Sao La + Cáo chặn ≈35%',abs(v['fall']-.8)<1e-6 and v['clock']==2000 and abs(v['dmg']-1.2)<1e-6 and abs(v['guard']-.35)<.05); ok(tag+'2 người đấu nhau: kỹ năng thắng thua tắt hết',v['clockFair']==0 and v['dmgFair']==1 and v['guardFair']==0)
      # sát thương thật trong Đấu Trường với máy
      await setup('#dau-truong',pets=ALL,pet='dragon',pet2='saola',lv={'dragon':3}); await pg.locator('[data-vs=cpu]').click(); await pg.locator('[data-mode=tank]').click(); await pg.wait_for_selector('button[data-ok="1"]'); await pg.locator('button[data-ok="1"]:not([disabled])').first.click(); await pg.wait_for_timeout(500); await shot('arena'); await pg.wait_for_timeout(900); h=await pg.evaluate("__arena.current.hp"); print('   HP',h); ok(tag+'Rồng Lửa: bắn trúng máy trừ 22 HP',h[1] in (78,56))
      await c.close()
    print(F,sum(R),'/',len(R),'errors:',errs[:3]); await b.close()
asyncio.run(m())
