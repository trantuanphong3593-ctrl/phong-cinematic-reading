import json,sys; sys.path.insert(0,'tools/unit6')
from data import L,NO
from playwright.sync_api import sync_playwright
import re
W=json.dumps({'lop':'7/1','stt':'60','ten':'Em Thử'}); bad=[]
def T(n,c,x=''):
    if not c: bad.append((n,x)); print('FAIL',n,x,flush=True)
def ov(pg): return pg.evaluate('()=>document.documentElement.scrollWidth-innerWidth')
def cut(pg): return pg.evaluate("""()=>[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&(r.right>innerWidth+2||r.left<-2)}).map(e=>e.innerText.slice(0,40)).slice(0,5)""")
def tags(pg):  # nhãn trong khung hình có tràn / đè nhau không
    return pg.evaluate("""()=>{const f=document.querySelector('canvas[role=img]');if(!f)return[];const F=f.getBoundingClientRect(),o=[];const E=[...f.parentElement.querySelectorAll('p,span')].filter(e=>e.innerText.trim());for(const e of E){const r=e.getBoundingClientRect();if(r.right>F.right+1||r.left<F.left-1||r.bottom>F.bottom+1||r.top<F.top-1)o.push('TRAN '+e.innerText.slice(0,30))}
    const S=[...f.parentElement.querySelectorAll('[data-stop]')].map(e=>e.getBoundingClientRect());for(let i=1;i<S.length;i++)if(S[i].left<S[i-1].right+1)o.push('STOP DE NHAU');const a=f.parentElement.querySelector('[data-tag=hold]'),b=f.parentElement.querySelector('[data-trip]');if(a&&b&&a.getBoundingClientRect().right>b.getBoundingClientRect().left)o.push('TAG DE METER');return o}""")
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for k,x in L.items():
        U=f"http://localhost:8765/game/{x['page']}.html"
        for name,vp,rm in(('320',(320,568),0),('ngang',(740,360),0),('768',(768,1024),1),('1920',(1920,1080),0)):
            c=b.new_context(viewport={'width':vp[0],'height':vp[1]},reduced_motion='reduce' if rm else 'no-preference'); pg=c.new_page(); err=[]; pg.on('pageerror',lambda e:err.append(str(e))); pg.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True,'steps':{},'progress':{}}))
            pg.goto(U); pg.wait_for_selector('[data-title]'); pg.wait_for_timeout(500); I=f'{k} {name} '
            T(I+'title',not tags(pg) and ov(pg)<=1,tags(pg)); pg.screenshot(path=f'/tmp/d-{k}-{name}-1.png')
            G=pg.locator('section button.font-pixel').last; G.focus(); pg.keyboard.press('Enter'); pg.wait_for_selector('[data-ask]'); pg.wait_for_timeout(400); T(I+'ask',not tags(pg) and ov(pg)<=1,tags(pg)); pg.screenshot(path=f'/tmp/d-{k}-{name}-2.png')
            pg.locator('button[data-ok=false]').click(); pg.wait_for_timeout(200); T(I+'sai → vẫn ở câu hỏi',pg.locator('[data-ask]').count()==1); pg.locator('button[data-ok=true]').click(); pg.wait_for_timeout(200); T(I+'okTag',not tags(pg),tags(pg))
            pg.wait_for_selector('.hold-btn',timeout=25000); H=pg.locator('.hold-btn'); H.focus(); pg.keyboard.down('Enter'); pg.wait_for_timeout(1300); pg.keyboard.up('Enter'); a=int(pg.locator('[data-trip]').get_attribute('data-trip')); pg.wait_for_timeout(500); T(I+'thả tay thì dừng',int(pg.locator('[data-trip]').get_attribute('data-trip'))-a<=2 and a>5,a); T(I+'hold tags',not tags(pg),tags(pg)); pg.keyboard.down('Enter') 
            pg.wait_for_selector('[data-tag=hold]',timeout=30000); pg.keyboard.up('Enter'); pg.wait_for_timeout(200); T(I+'done tags',not tags(pg),tags(pg)); pg.screenshot(path=f'/tmp/d-{k}-{name}-3.png')
            pg.wait_for_selector('canvas[data-step=done]',timeout=30000); pg.locator('section button.font-pixel').last.click(); pg.wait_for_selector('[data-spot="0"]')
            for j in(2,0,1):
                pg.locator(f'[data-spot="{j}"]').click(timeout=30000); pg.wait_for_timeout(150); T(I+f'spot{j}',not tags(pg) and ov(pg)<=1,tags(pg)); pg.wait_for_function("()=>{const b=document.querySelectorAll('[data-spot]');return !b.length||[...b].some(x=>!x.disabled)}",timeout=30000)
            pg.locator('button:has-text("FINISH")').click(timeout=30000); pg.wait_for_selector('[data-board]'); pg.wait_for_timeout(300); T(I+'fin',not tags(pg) and ov(pg)<=1,tags(pg)); pg.screenshot(path=f'/tmp/d-{k}-{name}-4.png')
            pg.locator('section button.font-pixel').last.click(); pg.wait_for_selector('h3[lang=en]'); T(I+'lesson',ov(pg)<=1 and not cut(pg),cut(pg)); 
            # mọi từ vựng bấm được trong bài đọc
            n=pg.evaluate("()=>[...document.querySelectorAll('main section button, main section [role=button]')].map(e=>e.innerText.trim().toLowerCase())"); miss=[w for w,_,_ in x['V'] if w.lower() not in n]; T(I+'từ vựng bấm được',not miss,miss)
            if name=='320':
                w=x['V'][0][0]; pg.locator(f'main section >> text="{w}"').first.click(); pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/d-{k}-{name}-5.png'); T(I+'bật nghĩa',x['V'][0][2] in pg.locator('body').inner_text()); pg.keyboard.press('Escape'); pg.mouse.click(5,300)
            if name in('768','320'):
                pg.locator('header button',has_text='3.').first.click(); pg.wait_for_selector('[data-start]')
                for m in('meaning','listen','cloze'):
                    pg.locator(f'[data-start={m}]').click()
                    for i in range(10):
                        ops=pg.locator('[data-opt]').all_inner_texts(); T(I+m+' 4 lựa chọn khác nhau',len(set(ops))==4,ops)
                        if m=='cloze':
                            q=pg.locator('[data-q]').inner_text(); ok=None
                            for w,_,_ in x['V']:
                                s=next(s for s in x['S'][1:] if re.search(r'\b'+re.escape(w)+r'\b',s,re.I)); z=re.sub(r'\W','',re.sub(r'\b'+re.escape(w)+r'\b','',s,count=1,flags=re.I)); 
                                if z in re.sub(r'\W','',q): ok=w
                            T(I+'nhận ra câu',ok,q); T(I+'nhiễu hợp nghĩa',not set(ops)&set(NO[k][ok]),(ok,ops)); pg.locator('[data-opt]').nth(ops.index(ok)).click()
                        else: pg.locator('[data-opt]').first.click()
                        pg.locator('[data-explain] button').click()
                    if m=='cloze': T(I+'cloze 10/10','10/10' in pg.locator('[data-score]').inner_text())
                    pg.locator('text=Chọn dạng khác').click()
                T(I+'practice ngang',ov(pg)<=1)
            T(I+'js',not err,err[:2]); c.close()
        print(k,'xong',flush=True)
    c=b.new_context(viewport={'width':1200,'height':900}); pg=c.new_page(); pg.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True,'progress':{}})); pg.goto('http://localhost:8765/site.json'); pg.evaluate('w=>localStorage.setItem("rq-who",w)',W); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2000)
    t=pg.locator('body').inner_text(); [T('trang chủ có '+x['title'],x['title'] in t) for x in L.values()]; pg.screenshot(path='/tmp/home.png',full_page=True)
    for x in L.values():
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(1200); pg.locator(f'text="{x["title"]}"').first.click(); pg.wait_for_timeout(2500); print(x['title'],'→',pg.url)
    b.close()
print('LỖI:',len(bad)); [print(z) for z in bad]
