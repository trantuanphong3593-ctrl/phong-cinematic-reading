import asyncio,sys,glob,os
from playwright.async_api import async_playwright
R='/home/claude/phong-cinematic-reading/game/'; W,H=map(int,sys.argv[1].split('x')); P=sys.argv[2:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(R+'*.html') if os.path.basename(f) not in('ban-do.html','lop9-hoc.html'))
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); bad=0
        for p in P:
            pg=await b.new_page(viewport={'width':W,'height':H}); await pg.goto(f'http://localhost:8790/game/{p}.html?gv=1'); await pg.wait_for_timeout(2600)
            r=await pg.evaluate("()=>{const c=document.querySelector('canvas[data-scene]')||document.querySelector('main .aspect-video>canvas'); if(!c)return null; const f=c.parentElement,n=f.nextElementSibling,a=f.getBoundingClientRect(),z=n&&n.getBoundingClientRect(); return {tranh:[a.top|0,a.width|0,a.bottom|0],loai:n&&n.tagName,day:z&&z.bottom|0,H:innerHeight,doc:document.documentElement.scrollHeight}}"); await pg.close()
            if r is None or (r['day'] or 0)>H+2: bad+=1
            print(p,r,flush=True)
        print('tràn',bad,'/',len(P)); await b.close()
asyncio.run(main())
