"""Bấm thật nhanh, bấm loạn trong Intro của mọi bài: không giọng nào bị cắt ngang, và vẫn đi được tới hết.
   python3 tools/kiem-tra/bam-nhanh.py [trang ...]   (cần: python3 -m http.server 8765 ở gốc kho; giọng phát nhanh gấp TOC lần cho đỡ lâu)"""
import sys,json,os,asyncio
from playwright.async_api import async_playwright
G=os.environ.get('GOC','http://localhost:8765/'); TOC=float(os.environ.get('TOC','3')); HAN=int(os.environ.get('HAN','200'))
HOOK="""(()=>{const P=HTMLMediaElement.prototype,pl=P.play,pa=P.pause;window.__cat=[];window.__doc=0;window.__het=0;window.__de=0;const S=new Set();
P.play=function(){if(!this.__h){this.__h=1;this.addEventListener('ended',()=>{S.delete(this);__het++})}this.defaultPlaybackRate=this.playbackRate=%s;__doc++;for(const x of S)if(!x.paused&&!x.ended&&x!==this)__de++;S.add(this);return pl.call(this)};
P.pause=function(){if(S.has(this)&&!this.ended&&!this.paused){const d=this.duration||0;if(!d||this.currentTime<d-0.12)__cat.push([+(this.currentTime).toFixed(1),+d.toFixed(1),(document.querySelector('section [lang=en]')||{}).innerText||'']);S.delete(this)}return pa.call(this)}})()"""%TOC
MONKEY="""()=>{const Z=()=>document.querySelector('main [data-nghe]')||document.querySelector('main.ig')||document.querySelector('main > div');let hold=null,ht=0;window.__bam=0;window.__chan=0;
const ev=(el,t,x,y)=>el.dispatchEvent(new (t.startsWith('pointer')?PointerEvent:MouseEvent)(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,isPrimary:true,buttons:1}));
window.__may=setInterval(()=>{const z=Z();if(!z)return;const now=performance.now();
 if(hold&&(now-ht>7000||!hold.isConnected||hold.disabled)){try{ev(hold,'pointerup',5,5)}catch(e){}hold=null}
 if([...z.querySelectorAll('button')].some(b=>/VÀO (GAME )?BÀI HỌC|VÀO BÀI|LESSON|VÀO ĐỌC|VÀO PHẦN LUYỆN|VÀO GÓC|ĐỌC THƯ/i.test(b.innerText)&&!b.disabled&&!b.closest('[data-nghe-ban]'))||document.querySelector('#finish:not([hidden])')){window.__xong=1;clearInterval(window.__may);return}
 let L=[...z.querySelectorAll('button,[role=button],[role=switch]')].filter(b=>!b.disabled&&b.offsetParent&&!/^Nghe/.test(b.getAttribute('aria-label')||'')&&!/CHƠI LẠI|TRỞ LẠI|↺/.test(b.innerText)&&!(b.closest('header')));
 const h=L.find(b=>/hold|touch-none/.test(b.className)||/^\\s*(HOLD|GIỮ|Giữ|Nhấn giữ)/i.test((b.getAttribute('aria-label')||'')+b.innerText));
 if(h&&!hold){hold=h;ht=now;ev(h,'pointerdown',9,9);__bam++;setTimeout(()=>{if(hold===h&&window.__nghe&&__nghe.busy()){ev(h,'pointerup',9,9);hold=null}},200);return}
 const c=z.querySelector('canvas');if(c&&Math.random()<.5&&!hold){const r=c.getBoundingClientRect(),x=r.left+Math.random()*r.width,y=r.top+Math.random()*r.height;for(const t of['pointerdown','pointerup','click'])ev(c,t,x,y)}
 if(!L.length)return;const b=L[Math.floor(Math.random()*L.length)],r=b.getBoundingClientRect();if(b!==hold){for(const t of['pointerdown','pointerup'])ev(b,t,r.left+5,r.top+5);b.click();__bam++;Math.random()<.6&&b.isConnected&&b.click()}},NHIP)}""".replace('NHIP',os.environ.get('NHIP','90'))
async def one(b,p,sem):
    async with sem:
        c=await b.new_context(viewport={'width':1100,'height':860}); await c.add_init_script(HOOK); pg=await c.new_page(); err=[]; pg.on('pageerror',lambda e:err.append(str(e)[:120]))
        await pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
        await pg.goto(G+(p if '/' in p or p.startswith('intro') else 'game/'+p+'.html')); await pg.wait_for_timeout(1500); await pg.evaluate(MONKEY); ok=0
        for i in range(HAN):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate('window.__xong||0'): ok=1; break
        r=await pg.evaluate('({cat:__cat,doc:__doc,het:__het,de:__de,bam:__bam})'); 
        if not ok: await pg.screenshot(path=f'/tmp/bn-{p.replace("/","_")}.png')
        print(('PASS' if ok and not r['cat'] and not r['de'] and not err else 'FAIL'),p,f"{i+1}s",'tới cuối' if ok else 'KHÔNG tới cuối',f"đọc {r['doc']} hết {r['het']} cắt {len(r['cat'])} đè {r['de']} · {r['bam']} lần bấm",r['cat'][:2],err[:2],flush=True); await c.close(); return ok and not r['cat'] and not r['de'] and not err
async def main():
    P=sys.argv[1:] or ['intro-bai-03.html']+[x['intro'][5:-5] for x in json.load(open('lessons/index.json'))['lessons'] if x.get('intro','').startswith('game/')]
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); sem=asyncio.Semaphore(int(os.environ.get('SONG','4'))); R=await asyncio.gather(*[one(b,p,sem) for p in P]); print(f'{sum(map(bool,R))}/{len(R)}'); await b.close(); sys.exit(not all(R))
asyncio.run(main())
