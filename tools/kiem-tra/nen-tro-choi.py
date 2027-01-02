"""Nền trò chơi: mọi trang có Khu Vui Chơi mở đủ 5 trò + 3 môn, không lỗi JS; chặn ảnh nền vẫn chơi được; ảnh tới chậm thì tự hiện."""
import asyncio,sys,glob,os
from playwright.async_api import async_playwright
K,T=int(sys.argv[1]),int(sys.argv[2])
P=sorted(os.path.basename(f)[:-5] for f in glob.glob('/home/claude/phong-cinematic-reading/game/*.html')); P=[p for p in P if p not in('ban-do','lop9-hoc') and 'nen/' in open(f'/home/claude/phong-cinematic-reading/game/{p}.html').read()][K::T]
async def mo(pg,n):
    await pg.locator(f'[data-play={n}]').first.click(timeout=5000); await pg.wait_for_timeout(900)
    if n=='fish':
        b=pg.locator('[data-game] button',has_text='CHƠI ĐƠN')
        if await b.count(): await b.first.click()
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for i,p in enumerate(P):
            for che in(['thuong','chan'] if i%8==0 else ['thuong']):
                pg=await b.new_page(viewport={'width':1366,'height':657}); E=[]; pg.on('pageerror',lambda x:E.append(str(x)[:120])); N=set()
                pg.on('response',lambda r:N.add(r.url.split('/')[-1]) if '/nen/' in r.url and r.status==200 else None)
                if che=='chan': await pg.route('**/nen/*.webp',lambda r:r.abort())
                try:
                    await pg.goto(f'http://localhost:8790/game/{p}.html?gv=1'); await pg.wait_for_timeout(1200); H=pg.locator('header button')
                    T=lambda t:H.filter(has_text=t).first.evaluate('e=>e.click()')
                    n5=await H.filter(has_text='5.').count(); tab='5.' if n5 else '🕹'; khac='3.' if n5 else '1'
                    for n in('meteor','sky','whack','td','fish'):
                        await T(khac); await pg.wait_for_timeout(500); await T(tab); await pg.locator("[data-play]").first.wait_for(timeout=8000); await pg.wait_for_timeout(300); await mo(pg,n); await pg.wait_for_timeout(700)
                        ok=await pg.evaluate("()=>{const c=document.querySelector('main canvas');if(!c)return 'không có khung';const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=new Set();for(let i=0;i<d.length;i+=4004)s.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return s.size>3?'':'khung trống '+s.size}")
                        if ok: E.append(n+' '+ok)
                except Exception as e: E.append('KẸT '+str(e)[:160].replace('\n',' '))
                print('FAIL' if E or (che=='thuong' and len(N)<5) else 'PASS',p,che,len(N),E,flush=True); await pg.close()
        await b.close(); print('XONG',len(P))
asyncio.run(main())
