import asyncio,json
exec(open('/tmp/au/crawl2.py').read().split("async def run")[0]); B='http://localhost:8767/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for vp,(w,h) in (('mobile',(360,740)),('pc',(1280,800))):
            c=await b.new_context(viewport={'width':w,'height':h},has_touch=vp=='mobile'); pg=await c.new_page(); err=[]
            await pg.add_init_script("if(window.speechSynthesis)speechSynthesis.speak=u=>console.error('TTS '+u.text)")
            pg.on('pageerror',lambda e:err.append('ERR '+str(e)[:300])); pg.on('console',lambda m:err.append(m.type+' '+m.text[:200]) if m.type=='error' and 'net::ERR' not in m.text else None); pg.on('response',lambda r:err.append(f'{r.status} {r.url[-60:]}') if r.status>=400 else None)
            async def chk(n):
                x=await pg.evaluate(CHK); x={k:v for k,v in x.items() if v and not(k=='ov' and v<=1)}
                if err: x['err']=err[:]; err.clear()
                if x: print(vp,n,json.dumps(x,ensure_ascii=False)[:600],flush=True)
                await pg.screenshot(path=f'/tmp/au/s2/h-{vp}-{n}.jpg',type='jpeg',quality=60)
            await pg.goto(B+'index.html'); await pg.wait_for_timeout(800); await pg.get_by_text('Thầy cô / khách').first.click(); await pg.wait_for_timeout(1500); await chk('menu')
            print(vp,'menu kb',await pg.evaluate("Math.round(performance.getEntriesByType('resource').reduce((a,r)=>a+r.encodedBodySize,0)/1024)"))
            for i in (1,2,3):
                await pg.goto(B+f'lesson.html?id=bai-0{i}'); await pg.wait_for_timeout(1000); await pg.get_by_role('button',name='Bắt đầu').first.click(); await pg.wait_for_timeout(1500); await chk(f'l{i}-1')
                for k in range(2,5):
                    t=pg.get_by_role('button',name='Tiếp')
                    if await t.count() and await t.first.is_enabled(): await t.first.click()
                    await pg.wait_for_timeout(1800); await chk(f'l{i}-{k}')
                await pg.goto(B+f'game/lop9-hoc.html?id=bai-0{i}&gv=1'); await pg.wait_for_selector('header nav button'); await pg.wait_for_timeout(1200)
                T=pg.locator('header nav button')
                for k in range(1,await T.count()): await T.nth(k).click(); await pg.wait_for_timeout(900); await chk(f'k{i}-{k+1}')
            await c.close()
        await b.close(); print('xong')
asyncio.run(main())
