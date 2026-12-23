import asyncio, sys, json
from playwright.async_api import async_playwright
F=sys.argv[1] if len(sys.argv)>1 else 'phu-quoc.html'; B=f'http://localhost:8765/game/{F}?test&gv=1'
R=[]
def ok(n,v,x=''): R.append(bool(v)); print(('✔' if v else '✘'), n, x if not v else '')
WHO={'lop':'7/1','stt':5,'ten':'Hoc Sinh Thu'}; ME='7/1|5'
OTHER={'w:festival':{'t':'w','L':'bai-31','w':'festival','vi':'lễ hội','d':[['music','âm nhạc'],['river','dòng sông'],['bridge','cây cầu']],'ev':'The festival is in June.','st':0,'due':1,'n':2,'at':0},
 'q:bai-29:what is bun bo hue?':{'t':'q','L':'bai-29','q':'What is bun bo Hue?','o':['A soup','A car','A song'],'a':'A soup','ev':'It is a spicy soup.','ex':'Đó là món **bún**.','st':1,'due':1,'n':1,'at':0}}
async def new(b,book=None,w=1280,h=900,who=WHO):
    c=await b.new_context(viewport={'width':w,'height':h}); pg=await c.new_page(); pg.errs=[]; pg.on('pageerror',lambda e: pg.errs.append(str(e)))
    await pg.route('**/script.google.com/**',lambda r:r.abort())
    d={'rq-juice-v1':{'coins':0},'rq-muted':1}
    if who: d['rq-who']=who
    if book: d['rq-sotu-v1']=book
    await pg.add_init_script("if(!localStorage.getItem('_t')){localStorage.setItem('_t','1');const d=%s;for(const k in d)localStorage.setItem(k,JSON.stringify(d[k]))}"%json.dumps(d)); return pg
J="JSON.parse(localStorage['rq-sotu-v1']||'{}')"
it=lambda pg,k=ME: pg.evaluate(f"(({J})['{k}']||{{it:{{}}}}).it")
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        # --- lịch ôn (lõi)
        pg=await new(b); await pg.goto(B+'#luyen-tap'); await pg.wait_for_function('window.__sotu')
        r=await pg.evaluate("""()=>{const S=window.__sotu,o=[],q={q:'What does “humid” mean?',opts:['a','ẩm ướt, oi ẩm'],ans:'ẩm ướt, oi ẩm'},x=()=>{const i=JSON.parse(localStorage['rq-sotu-v1'])['7/1|5'].it['w:humid'];return [i.st,i.st<2?i.due-S.today():null,i.n]};
          S.bookWrong(q);o.push(x());S.bookWrong(q);o.push(x());o.push(S.bookRight(q));o.push(x());
          S.skipDay();o.push(S.bookState().due);o.push(S.bookRight(q));o.push(x());for(let i=0;i<6;i++)S.skipDay();o.push(S.bookState().due);S.skipDay();o.push(S.bookState().due);o.push(S.bookRight(q));o.push(x());o.push(S.bookState().known);S.bookWrong(q);o.push(x());return o}""")
        ok('sai → ngày mai ôn; sai lại cùng ngày không cộng dồn; đúng sớm không tính', r[0]==[0,1,1] and r[1]==[0,1,1] and r[2] is False and r[3]==[0,1,1], r)
        ok('sau 1 ngày tới hạn, đúng → chờ 7 ngày', r[4]==1 and r[5]==1 and r[6]==[1,7,1], r)
        ok('đủ 7 ngày mới hỏi lại, đúng → đã thuộc', r[7]==0 and r[8]==1 and r[9]==2 and r[10][0]==2 and r[11]==1, r)
        ok('đã thuộc mà sai lại → học lại từ đầu', r[12]==[0,1,2], r)
        # --- luyện tập
        await pg.evaluate("localStorage.removeItem('rq-sotu-v1')"); await pg.reload(); await pg.wait_for_timeout(500)
        await pg.get_by_text('Chọn nghĩa đúng').click(); w=await pg.locator('[data-q] p[lang=en]').inner_text()
        V=await pg.evaluate("1"); await pg.locator('[data-opt]').first.click()
        res=await pg.locator('[data-explain] p').first.inner_text(); its=await it(pg); ok('Luyện tập: sai thì vào sổ, đúng thì không', (len(its)==0)==('Chính xác' in res), (res,its))
        # --- game bài học
        await pg.evaluate("localStorage.removeItem('rq-sotu-v1')"); await pg.goto(B+'#bai-hoc'); await pg.reload(); await pg.wait_for_timeout(700)
        t=pg.locator('button:has-text("True")'); 
        if await t.count():
            f=pg.locator('button:has-text("False")').first; await f.click(); await pg.wait_for_timeout(300); its=list((await it(pg)).values()); ok('Game Bài Học: câu sai vào sổ kèm câu dẫn chứng', len(its)==1 and its[0]['t']=='q' and its[0]['ev'] and its[0]['L'].startswith('bai-'), its)
        await pg.context.close()
        # --- khu vui chơi: câu bài khác xen vào câu thứ 3
        for g in ('whack','td','meteor','sky','fish'):
            pg=await new(b,{ME:{'it':OTHER}}); await pg.goto(B+'#khu-vui-choi'); await pg.wait_for_timeout(500)
            ok(g+': huy hiệu 📒 báo 2 câu', await pg.locator('[data-book-btn]').get_attribute('data-book-btn')=='2')
            r=None; await pg.locator(f'[data-play="{g}"],[data-game-card="{g}"] button,[data-g="{g}"]').first.click() if await pg.locator(f'[data-play="{g}"],[data-game-card="{g}"] button,[data-g="{g}"]').count() else await pg.locator('[data-arcade=menu] button').nth(0).click()
            await pg.wait_for_timeout(400); print('   ',(await pg.locator('main').inner_text())[:80].replace('\n',' | ')); ok(g+': không lỗi', not pg.errs, pg.errs); await pg.context.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
