import asyncio, sys, json
from playwright.async_api import async_playwright
G='http://localhost:8765/game/'
M=[l.split() for l in open('/home/claude/map.txt').read().strip().split('\n')]+[['phuquoc','phu-quoc']]
if len(sys.argv)>1: M=[m for m in M if m[1] in sys.argv[1:]]
WHO={'lop':'7/1','stt':5,'ten':'Hoc Sinh Thu'}
J="((JSON.parse(localStorage['rq-sotu-v1']||'{}'))['7/1|5']||{it:{}}).it"
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); c=await b.new_context(viewport={'width':1280,'height':850}); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.route('**/script.google.com/**',lambda r:r.abort())
        await pg.add_init_script("try{localStorage['rq-who']=%s;localStorage['rq-muted']='1'}catch(e){}"%json.dumps(json.dumps(WHO)))
        prev=None; allok=0; bad=[]
        for d,h in M:
            T=[]; ck=lambda n,v,x='': T.append((n,bool(v),x))
            try:
                U=f'{G}{h}.html?test&gv=1'; await pg.goto('about:blank'); await pg.goto(U+'#bai-hoc'); await pg.wait_for_function('window.__sotu',timeout=15000); await pg.wait_for_timeout(500)
                await pg.evaluate("()=>{const a=JSON.parse(localStorage['rq-sotu-v1']||'{}');}"); before=await pg.evaluate(f'Object.keys({J}).length')
                # Game Bài Học: trả lời tới khi có 1 câu sai
                qb=pg.locator('main button:not([disabled])'); rec=None
                for k in range(6):
                    # nút đáp án: lấy theo aria/role trong khung câu hỏi
                    o=await pg.evaluate("""()=>{const bs=[...document.querySelectorAll('main button:not([disabled])')].filter(b=>/^[A-D]?[.)]?\\s*\\S/.test(b.innerText)&&b.offsetHeight>=36&&!/Nghe|Đọc|Câu tiếp|Tiếp|50|Đóng băng|Khiên|▶|🔊|◀|Intro|Cài/i.test(b.innerText));const box=document.querySelector('[data-options],[data-q-options]');const L=box?[...box.querySelectorAll('button:not([disabled])')]:bs;L.forEach((x,i)=>x.setAttribute('data-tt',i));return L.map(x=>x.innerText)}""")
                    if not o: break
                    await pg.locator('[data-tt]').last.click(); await pg.wait_for_timeout(120)
                    its=await pg.evaluate(J); q=[(k,v) for k,v in its.items() if v['t']=='q' and v['L']==('bai-%02d'%0) or v['t']=='q' and v['n']>=1 and v['L']==LES] if (LES:=await pg.evaluate("window.__sotuL||''")) else [(k,v) for k,v in its.items() if v['t']=='q']
                    if len(its)>before: rec=list(its.items())[-1]; break
                    nx=pg.locator('main button:visible',has_text='iếp').first
                    if await nx.count(): await nx.click(); await pg.wait_for_timeout(150)
                    await pg.evaluate("document.querySelectorAll('[data-tt]').forEach(x=>x.removeAttribute('data-tt'))")
                ck('Bài Học ghi câu sai + dẫn chứng', rec and rec[1]['t']=='q' and len(rec[1]['ev'])>4 and rec[1]['a'] in rec[1]['o'], rec or o)
                les=rec[1]['L'] if rec else '?'
                # Luyện tập: làm sai 1 từ
                n0=await pg.evaluate(f'Object.keys({J}).length'); await pg.goto('about:blank'); await pg.goto(U+'#luyen-tap'); await pg.wait_for_timeout(500); await pg.get_by_text('Chọn nghĩa đúng').click(); w=None
                for k in range(8):
                    await pg.locator('[data-opt]').first.click(); await pg.wait_for_timeout(60); its=await pg.evaluate(J)
                    if len(its)>n0: w=list(its.values())[-1]; break
                    await pg.locator('[data-explain] button').click(); await pg.wait_for_timeout(60)
                ck('Luyện tập ghi từ sai', w and w['t']=='w' and w['vi'] and len(w['d'])==3 and w['L']==les, w); 
                ck('có câu ví dụ', w and w['ev'], w and w['w'])
                # Thủ thành: câu ôn từ bài trước xen vào lượt 3
                await pg.goto('about:blank'); await pg.goto(U+'#khu-vui-choi'); await pg.wait_for_timeout(500)
                X={'w:zz':{'t':'w','L':'bai-31' if les!='bai-31' else 'bai-29','w':'zz','vi':'nghĩa zz','d':[['aa','a1'],['bb','b1'],['cc','c1']],'ev':'zz here.','st':0,'due':1,'n':1,'at':0}}
                await pg.evaluate("x=>{const a=JSON.parse(localStorage['rq-sotu-v1']);Object.assign(a['7/1|5'].it,x);localStorage['rq-sotu-v1']=JSON.stringify(a)}",X); await pg.reload(); await pg.wait_for_timeout(400)
                await pg.locator('[data-play=td]').click(); await pg.wait_for_timeout(300); seen=[]
                for k in range(3):
                    await pg.locator('button:has-text("KIẾM VÀNG")').click(); await pg.wait_for_timeout(100); r=await pg.locator('[data-review]').count(); seen.append(r)
                    if r:
                        t=await pg.locator('[data-review]').inner_text(); await pg.locator('[data-qbox] button',has_text='nghĩa zz' if 'mean' in await pg.locator('[data-q]').inner_text() else 'zz').first.click()
                    else: await pg.locator('[data-qbox] button').first.click()
                    await pg.wait_for_timeout(2500 if k<2 else 200)
                z=(await pg.evaluate(J))['w:zz']; ck('Thủ thành xen câu ôn bài khác, đúng → 7 ngày', seen==[0,0,1] and z['st']==1, (seen,z['st']))
                await pg.evaluate("()=>{const a=JSON.parse(localStorage['rq-sotu-v1']);delete a['7/1|5'].it['w:zz'];localStorage['rq-sotu-v1']=JSON.stringify(a)}")
                # header không cao hơn bản cũ
                H=[]
                for w_ in (375,768,1024,1280,1536):
                    q=await c.new_page(); await q.set_viewport_size({'width':w_,'height':800}); hh=[]
                    for base in ('game','game'):
                        await q.goto(f'http://localhost:8765/{base}/{h}.html'); await q.wait_for_selector('header'); await q.wait_for_timeout(120); hh.append(await q.evaluate("document.querySelector('header').offsetHeight")); 
                    H.append((w_,*hh)); ov=await q.evaluate('document.documentElement.scrollWidth>innerWidth'); 
                    if ov: ck(f'tràn ngang {w_}',False)
                    await q.close()
                ck('header không cao thêm', all(x[2]<=x[1] for x in H), H)
                ck('nút bản đồ',await pg.locator('[data-map-btn]').count()==1 and (await pg.locator('[data-map-btn]').get_attribute('href'))=='ban-do.html?bai='+les); ck('không lỗi JS', not errs, errs[:2]); errs.clear()
            except Exception as e: ck('chạy', False, str(e)[:300])
            f=[t for t in T if not t[1]]; print(('✔' if not f else '✘'), h, les if 'les' in dir() else '', len(T)-len(f),'/',len(T), f if f else '',flush=True); allok+=not f
        its=await pg.evaluate(J); print('sổ chung sau khi đi hết các bài:', len(its),'mục từ', len({v['L'] for v in its.values()}),'bài'); print(allok,'/',len(M)); await b.close()
asyncio.run(m())
