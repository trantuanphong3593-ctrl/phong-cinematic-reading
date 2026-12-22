import os, asyncio, sys, json, random
from playwright.async_api import async_playwright
F=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else ['tank','fight','pen','run','bas']
R=[]
def ok(n,v): R.append(bool(v)); print(('✔' if v else '✘'), n, flush=True)
FAKE="""(()=>{let n=0;const W={};window.__fire=(i,v)=>W[i]&&W[i](v);const u='u'+Math.random();
window.RQNet={connect:async()=>u,create:(c,name,l,a)=>py('create',[c,name,l,a]),info:c=>py('info',[c]),join:async(c,name)=>{if(!await py('join',[c,name]))throw new Error('PERMISSION')},
watch:(c,w,cb)=>{const i=++n;W[i]=cb;py('watch',[c,w,i]);return()=>{delete W[i]}},listen:(c,b,cb)=>{const i=++n;W[i]=cb;py('listen',[c,b,i]);return()=>{delete W[i]}},
send:async(c,b,s)=>{if(!await py('send',[c,b,s]))throw new Error('PERMISSION')},leave:(c,r)=>py('leave',[c,r])}})()"""
rooms={}; SENT={'ops':0,'inp':0,'bytes':0}; Q={}
def fire(pg,i,v):   # giữ thứ tự, trễ 60-160ms
    q=Q.setdefault(pg,asyncio.Queue())
    if not hasattr(pg,'_w'):
        pg._w=asyncio.ensure_future(worker(pg,q))
    q.put_nowait((asyncio.get_event_loop().time()+random.uniform(.06,.16),i,v))
async def worker(pg,q):
    while True:
        t,i,v=await q.get(); d=t-asyncio.get_event_loop().time()
        if d>0: await asyncio.sleep(d)
        try: await pg.evaluate('([i,v])=>window.__fire(i,v)',[i,v])
        except Exception: return
def note(c,w):
    r=rooms.get(c); v=(r or {}).get(w)
    for pg,ww,i in WATCH.get(c,[]):
        if ww==w: fire(pg,i,v)
WATCH={}; LIS={}
def mk(pg):
    async def py(op,a):
        if op=='create':
            if a[0] in rooms: return False
            rooms[a[0]]={'host':a[1],'lesson':a[2],'area':a[3],'guest':None,'ops':[],'inp':[]}; return True
        c=a[0]; r=rooms.get(c)
        if op=='info': return r and {'lesson':r['lesson'],'area':r['area'],'t':9e15,'full':bool(r['guest']),'host':r['host']}
        if op=='join':
            if not r or r['guest']: return False
            r['guest']=a[1]; note(c,'guest'); return True
        if op=='watch': WATCH.setdefault(c,[]).append((pg,a[1],a[2])); fire(pg,a[2],(r or {}).get(a[1])); return
        if op=='listen':
            LIS.setdefault((c,a[1]),[]).append((pg,a[2])); [fire(pg,a[2],m) for m in (r or {}).get(a[1],[])]; return
        if op=='send':
            if not r: return False
            r[a[1]].append(a[2]); SENT[a[1]]+=1; SENT['bytes']+=len(a[2]); assert len(a[2])<=(3000 if a[1]=='ops' else 200), a[2]
            for p,i in LIS.get((c,a[1]),[]): fire(p,i,a[2])
            return True
        if op=='leave' and r:
            if a[1]=='host': rooms.pop(c); note(c,'host')
            else: r['guest']=None; note(c,'guest')
    return py
async def dev(b,who,vp):
    c=await b.new_context(viewport=vp); pg=await c.new_page(); pg.errs=[]; pg.on('pageerror',lambda e: pg.errs.append(str(e)))
    await pg.expose_function('py',mk(pg)); await pg.add_init_script(FAKE); await pg.add_init_script("if(!localStorage.getItem('rq-who'))localStorage.setItem('rq-who',%r)"%json.dumps(who)); return pg
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    H=await dev(b,{'lop':'7/1','stt':5,'ten':'Nguyễn Văn An'},{'width':1100,'height':950}); G=await dev(b,{'lop':'7/1','stt':9,'ten':'Trần Bình'},{'width':390,'height':844})
    for area,modes in (('action',[m for m in ('tank','fight') if m in ONLY]),('sport',[m for m in ('pen','run','bas') if m in ONLY])):
      if not modes: continue
      h='#dau-truong' if area=='action' else '#the-thao'
      for pg in (H,G): await pg.goto(f'http://localhost:8765/game/{F}?test&gv=1{h}'); await pg.reload(); await pg.wait_for_timeout(700); await pg.locator('[data-vs="online"]').click()
      await H.locator('[data-create]').click(); await H.wait_for_selector('[data-room]'); code=await H.locator('[data-room]').inner_text()
      await G.locator('[data-code]').fill('ZZZZ'); await G.locator('[data-join]').click(); await G.wait_for_selector('[data-online-err]'); ok(area+': mã sai báo lỗi',True)
      await G.locator('[data-code]').fill(code.lower()); await G.locator('[data-join]').click(); await G.wait_for_selector('[data-ready]'); await H.wait_for_selector('[data-ready]')
      t=await G.locator('[data-ready]').inner_text(); ok(area+f': vào phòng {code}, chỉ hiện lớp + STT','SỐ 5' in t and 'SỐ 9' in t and 'An' not in t and 'Nguyễn' not in t)
      if area=='action': await G.screenshot(path='/tmp/t6/onl-lobby.png')
      for m in modes:
        if area=='action': await H.locator(f'[data-mode={m}]').click()
        else: await H.locator(f'[data-pick={m}]').click(); await H.locator('[data-start]').click()
        sel='[data-arena=battle]' if area=='action' else f'[data-sport={m}]'; await G.wait_for_selector(sel,timeout=5000)
        ref='__arena' if area=='action' else '__sport'; same=True; snaps=0; qs=set(); shot=False; opp=True; evs=[set(),set()]
        for it in range(1500):
          st=[]
          if os.environ.get('BOOST') and area=='action':
            for pg in (H,G): await pg.evaluate("()=>{const s=window.__arena.current;if(s&&!s.over&&(s.n||0)<8&&!s.betting)s.hp=[100,100]}")
          for pg in (H,G): st.append(await pg.evaluate("(r)=>{const s=window[r].current;return s&&{over:s.over,w:s.winner,q:s.q&&s.q.q,ev:s.ev&&s.ev.id,hp:s.hp||s.score,n:s.n||s.qn,bet:s.betting,fin:!!s.final}}",ref))
          for k in (0,1):
            if st[k] and (st[k]['ev'] or st[k]['bet'] or st[k]['fin']): evs[k].add(str(st[k]['ev']) if st[k]['ev'] else 'CƯỢC' if st[k]['bet'] else 'CUỐI')
          if st[0] and st[1] and st[0]['over'] and st[1]['over']: break
          for k,pg in enumerate((H,G)):
            try:
              bet=pg.locator('[data-bet]:not([disabled])'); cor=pg.locator('[data-corner]:not([disabled])')
              if await bet.count():
                if k==1 and m in('tank','bas'): await pg.screenshot(path=f'/tmp/t6/onl-bet-{m}.png')
                await bet.nth(random.randrange(3)).click(timeout=400)
              elif await cor.count(): await cor.nth(random.randrange(3)).click(timeout=400)
              elif random.random()<.4:
                want='1' if random.random()<float(__import__('os').environ.get('P','.72')) else '0'; bt=pg.locator(f'button[data-ok="{want}"]:not([disabled])')
                if await bt.count(): await bt.first.click(timeout=400)
            except Exception: pass
          if st[0] and st[0]['q'] and st[1] and st[0]['q']==st[1]['q']:
            qs.add(st[0]['q'])
            if not shot and len(qs)>=2: await G.screenshot(path=f'/tmp/t6/onl-g-{m}.png'); await H.screenshot(path=f'/tmp/t6/onl-h-{m}.png'); shot=True
          await H.wait_for_timeout(120)
        await H.wait_for_timeout(1800)
        e=[await pg.evaluate("(r)=>{const s=window[r].current;return {w:s.winner,sc:r=='__arena'?s.hp:s.sport=='run'?s.pos:s.score,over:s.over}}",ref) for pg in (H,G)]
        print('  ',m,'câu chung',len(qs),evs,e, 'gửi',SENT)
        ok(m+': cả 2 máy kết thúc, cùng người thắng, cùng tỉ số',e[0]['over'] and e[0]==e[1])
        await G.screenshot(path=f'/tmp/t6/onl-end-{m}.png')
        if m==modes[0]:   # đấu lại
          await H.locator('[data-again]').click(); await G.wait_for_timeout(3500); r=[await pg.evaluate("(r)=>{const s=window[r].current;return s&&!s.over&&s.q&&s.q.q}",ref) for pg in (H,G)]; ok(m+': đấu lại → 2 máy cùng câu hỏi',r[0] and r[0]==r[1])
          await H.reload(); await H.wait_for_timeout(300)
          # trang chủ phòng đóng: giả lập onDisconnect
          rooms.pop(code,None); note(code,'host'); await G.wait_for_timeout(700)
          ok('chủ phòng mất kết nối → máy khách về sảnh, có thông báo','đã thoát' in await G.locator('[data-online-err]').inner_text())
          if m!=modes[-1]:
            await H.locator('[data-vs="online"]').click(); await H.locator('[data-create]').click(); await H.wait_for_selector('[data-room]'); code=await H.locator('[data-room]').inner_text()
            await G.locator('[data-code]').fill(code); await G.locator('[data-join]').click(); await H.wait_for_selector('[data-ready]')
        else:
          await H.locator('[data-end] button, [data-menu]').last.click(); await G.wait_for_selector('[data-ready]',timeout=4000); ok(m+': chủ phòng đổi chế độ → máy khách về phòng chờ',True)
      if len(modes)>1:
        await G.locator('[data-leave]').click(); await H.wait_for_timeout(700); ok(area+': bạn rời phòng → chủ phòng được báo','rời phòng' in await H.locator('[data-online-err]').inner_text())
    ok('không lỗi JS',not(H.errs+G.errs)); print((H.errs+G.errs)[:3]); print(F,sum(R),'/',len(R)); await b.close()
asyncio.run(main())
