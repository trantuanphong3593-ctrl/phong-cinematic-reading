"""python3 vua.py [máy,máy|all] [trang] : đang chơi thì mọi đáp án có nằm trong màn hình không, tranh có bị khuất không."""
import sys,json
from playwright.sync_api import sync_playwright
TV='Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/94.0 TV Safari/537.36'
VP={'dt360':(360,740,1,None),'dt390':(390,844,1,None),'ngang':(740,360,1,None),'ngang2':(844,390,1,None),'tab':(820,1180,1,None),'laptop':(1366,657,0,None),'laptop2':(1536,730,0,None),'pc':(1920,950,0,None),'tv720':(1280,720,0,TV),'tv1080':(1920,1080,0,TV)}
F=sys.argv[2] if len(sys.argv)>2 else 'walking-bus'
M=r"""()=>{const H=innerHeight,r=e=>e.getBoundingClientRect();const f=document.querySelector('[data-juice-frame]');const S=f&&f.closest('[data-arena],[data-sport],[data-game]');if(!f)return null;
const A=[...S.querySelectorAll('button')].filter(e=>r(e).width>60&&/^\s*[0-9]/.test(e.textContent)&&!/50:50/.test(e.textContent));const Q=[...S.children].filter(e=>e!==f&&/\?|____/.test(e.innerText||'')).pop();
const b=A.length?Math.max(...A.map(e=>r(e).bottom)):Q?r(Q).top+40:0;return {cuon:Math.round(scrollY),tranh:[Math.round(r(f).top),Math.round(r(f).bottom),Math.round(r(f).width)],dapan:A.length,day:Math.round(b),H,html:document.documentElement.className,x:document.documentElement.scrollWidth-innerWidth}}"""
bad=0
with sync_playwright() as p:
    br=p.chromium.launch()
    for k in(sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else VP):
        w,h,m,ua=VP[k]; c=br.new_context(viewport={'width':w,'height':h},is_mobile=bool(m),has_touch=bool(m),**({'user_agent':ua} if ua else {})); g=c.new_page(); e=[]; g.on('pageerror',lambda x:e.append(str(x)[:100])); g.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True}))
        g.goto(f'http://localhost:8790/game/{F}.html?gv=1'); g.wait_for_selector('header button'); g.wait_for_timeout(700); T=lambda t:(g.locator('header button',has_text=t).first.evaluate('e=>e.click()'),g.wait_for_timeout(500))
        R={}; chup=lambda n:(R.__setitem__(n,g.evaluate(M)),g.screenshot(path=f'/tmp/tv/v-{k}-{n}.jpg',type='jpeg',quality=60))
        for n in('tank','fight'):
            T('3.'); T('4.'); g.locator('[data-sub]').first.click(); g.wait_for_timeout(300); g.locator('main button',has_text='ĐẤU VỚI MÁY').first.click(); g.locator(f'[data-mode={n}]').click(); g.wait_for_timeout(5500); chup(n)
        for n,t in(('pen','11M'),('run','100M'),('hoop','3 ĐIỂM')):
            T('3.'); T('4.'); g.locator('[data-sub=sport]').click(); g.wait_for_timeout(300); g.locator('main button',has_text=t).first.click(); g.locator('main button',has_text='VÀO SÂN').click(); g.wait_for_timeout(5000); chup(n)
        for n in('fish','meteor','sky','whack','td'):
            T('3.'); T('5.'); g.locator(f'[data-play={n}]').first.click(); g.wait_for_timeout(1200)
            if n=='fish': g.locator('[data-game] button',has_text='CHƠI ĐƠN').click()
            g.wait_for_timeout(2600); chup(n)
        for n,v in R.items():
            sai=not v or v['day']>v['H']+3 or v['tranh'][0]<-2 or v['tranh'][1]>v['H']+3 or v['x']>2; bad+=sai; print(k,n,'CHƯA VỪA' if sai else 'vừa',json.dumps(v),flush=True)
        if e: print(k,'JS',e[:3]); bad+=1
        c.close()
print('CHƯA ĐẠT',bad)
