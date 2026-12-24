import asyncio,sys,json,glob,os
from playwright.async_api import async_playwright
CHK="""()=>{const W=innerWidth,out={};out.ov=document.documentElement.scrollWidth-W;const bad=[],clip=[],small=[];
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&+s.opacity>0.05};
for(const i of document.images)if(vis(i)&&i.complete&&!i.naturalWidth)bad.push((i.src||'').slice(0,80));
const scroller=e=>{for(let p=e.parentElement;p;p=p.parentElement){const o=getComputedStyle(p).overflowX;if((o==='auto'||o==='scroll')&&p.scrollWidth>p.clientWidth)return true}return false};
for(const e of document.querySelectorAll('button,a,p,h1,h2,h3,h4,span,label,li,td,div')){if(!vis(e))continue;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own&&e.tagName!=='BUTTON')continue;const s=getComputedStyle(e),r=e.getBoundingClientRect(),t=e.innerText.trim().replace(/\\s+/g,' ').slice(0,60);if(!t)continue;
if((s.overflowX==='hidden'||s.overflowY==='hidden')&&(e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+6)&&e.clientWidth>0&&s.webkitLineClamp==='none')clip.push(t+' ['+e.scrollWidth+'>'+e.clientWidth+','+e.scrollHeight+'>'+e.clientHeight+']');
if((r.right>W+3||r.left<-3)&&s.position!=='fixed'&&!scroller(e))clip.push('RA NGOÀI '+t+' ['+Math.round(r.left)+'..'+Math.round(r.right)+']');
if(parseFloat(s.fontSize)<11)small.push(t.slice(0,25)+' '+s.fontSize);}
out.bad=bad;out.clip=[...new Set(clip)].slice(0,8);out.small=[...new Set(small)].slice(0,4);const tx=document.body.innerText;out.junk=(tx.match(/.{0,20}(undefined|NaN|\\[object Object\\]|Infinity).{0,20}/g)||[]).slice(0,3);return out}"""
FPS="""(ms)=>new Promise(r=>{const o=performance.now();let l=o,m=0,k=0,s=0;const f=t=>{const d=t-l;m=Math.max(m,d);if(d>50)s++;l=t;k++;t-o<ms?requestAnimationFrame(f):r([Math.round(k/((t-o)/1000)),Math.round(m),s])};requestAnimationFrame(f)})"""
async def run(pages,tag):
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for name in pages:
            res={'page':name}
            for vp,(w,h) in (('mobile',(360,740)),('pc',(1280,800))):
                c=await b.new_context(viewport={'width':w,'height':h},has_touch=vp=='mobile'); pg=await c.new_page(); err=[]; await pg.add_init_script("if(window.speechSynthesis)speechSynthesis.speak=u=>console.error('TTS '+u.text)")
                await pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
                pg.on('pageerror',lambda e:err.append('ERR '+str(e)[:300])); pg.on('console',lambda m:err.append(m.type+' '+m.text[:200]) if m.type=='error' and 'net::ERR_FAILED' not in m.text else None)
                pg.on('response',lambda r:err.append(f'{r.status} {r.url[-60:]}') if r.status>=400 else None); pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
                R=res[vp]={'st':{}}; s=await c.new_cdp_session(pg)
                if vp=='mobile': await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
                async def chk(n,fps=False,shot=True):
                    x=await pg.evaluate(CHK)
                    if fps and vp=='mobile': x['fps']=await pg.evaluate(FPS,2000)
                    if err: x['err']=list(dict.fromkeys(err)); err.clear()
                    R['st'][n]={k:v for k,v in x.items() if v and not(k=='ov' and v<=1)}
                    if shot: await pg.screenshot(path=f'/tmp/au/s2/{name}-{vp}-{n}.jpg',type='jpeg',quality=60)
                try:
                    await pg.goto(f'http://localhost:8767/game/{name}.html?gv=1',wait_until='commit'); await pg.wait_for_function("document.querySelector('header button')",timeout=60000)
                    R['ready']=round(await pg.evaluate("performance.now()")); await pg.wait_for_timeout(1500); await chk('1intro',True)
                    n=await pg.locator('header button').count(); tabs=[]
                    for i in range(n):
                        t=(await pg.locator('header button').nth(i).inner_text()).strip()
                        if t[:2] in('2.','3.','4.','5.'): tabs.append(t[:2])
                    R['tabs']=tabs
                    for t in tabs:
                        await pg.locator('header button',has_text=t).first.click(timeout=8000); await pg.wait_for_timeout(1200); await chk(t[0],True)
                        if t=='4.' and await pg.locator('[data-sub]').count():
                            for m in ('tank','fight'):
                                await pg.locator(f'[data-mode={m}]').click(); await pg.wait_for_timeout(1500); await chk('4'+m,True); await pg.locator('header button',has_text='3.').first.click(); await pg.wait_for_timeout(600); await pg.locator('header button',has_text='4.').first.click(); await pg.wait_for_timeout(700)
                            await pg.locator('[data-sub=sport]').click(); await pg.wait_for_timeout(500); await chk('4sport')
                        if t=='5.' and await pg.locator('[data-play]').count():
                            for g in ('td','fish','meteor','meteor-sent','sky','sky-spell','whack'):
                                if not await pg.locator(f'[data-play={g}]').count(): R.setdefault('miss',[]).append(g); continue
                                await pg.locator(f'[data-play={g}]').first.click(); await pg.wait_for_timeout(1800); await chk('5'+g,True)
                                await pg.locator('header button',has_text='3.').first.click(); await pg.wait_for_timeout(600); await pg.locator('header button',has_text='5.').first.click(); await pg.wait_for_timeout(700)
                except Exception as e: R['crash']=str(e)[:300]; R['err']=err[:5]
                await c.close()
            open(f'/tmp/au/q-{tag}.jsonl','a').write(json.dumps(res,ensure_ascii=False)+'\n'); print(name,flush=True)
        await b.close()
os.makedirs('/tmp/au/s2',exist_ok=True)
A=sorted(os.path.basename(f)[:-5] for f in glob.glob('/home/claude/phong-cinematic-reading/game/*.html') if 'grammar' not in f and 'ban-do' not in f and 'lop9' not in f)
if sys.argv[1]=='one': asyncio.run(run([sys.argv[2]],'one'))
else: k=int(sys.argv[1]); asyncio.run(run(A[k::2],str(k)))
