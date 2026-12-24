import asyncio,sys,json
exec(open('/tmp/au/crawl2.py').read().split("async def run")[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for name in ('past-simple','present-simple','present-perfect','conditionals','wish','past-vs-perfect'):
            for vp,(w,h) in (('mobile',(360,740)),('pc',(1280,800))):
                c=await b.new_context(viewport={'width':w,'height':h},has_touch=vp=='mobile'); pg=await c.new_page(); err=[]
                await pg.add_init_script("if(window.speechSynthesis)speechSynthesis.speak=u=>console.error('TTS '+u.text)")
                pg.on('pageerror',lambda e:err.append('ERR '+str(e)[:300])); pg.on('console',lambda m:err.append(m.type+' '+m.text[:200]) if m.type=='error' and 'net::ERR' not in m.text else None)
                s=await c.new_cdp_session(pg)
                if vp=='mobile': await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
                async def chk(n):
                    x=await pg.evaluate(CHK)
                    if vp=='mobile': x['fps']=await pg.evaluate(FPS,1500)
                    x={k:v for k,v in x.items() if v and not(k=='ov' and v<=1) and not(k=='fps' and v[0]>=50)}
                    if err: x['err']=err[:]; err.clear()
                    if x: print(name,vp,n,json.dumps(x,ensure_ascii=False)[:700],flush=True)
                    await pg.screenshot(path=f'/tmp/au/s2/g-{name}-{vp}-{n}.jpg',type='jpeg',quality=60,full_page=n in('t2',))
                await pg.goto(f'http://localhost:8767/game/grammar-{name}.html?gv=1'); await pg.wait_for_selector('header button'); await pg.wait_for_timeout(1500)
                T=pg.locator('header nav button'); n=await T.count()
                for i in range(n):
                    await T.nth(i).click(); await pg.wait_for_timeout(1000); await chk(f't{i+1}')
                for g in ('td','fish','meteor','sky','whack'):
                    L=pg.locator(f'[data-play={g}]')
                    if await L.count():
                        await L.first.click(); await pg.wait_for_timeout(1500); await chk('a-'+g); await pg.locator('[data-back]').first.click(); await pg.wait_for_timeout(400)
                await c.close()
        await b.close(); print('xong')
asyncio.run(main())
