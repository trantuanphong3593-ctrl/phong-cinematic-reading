# Gửi điểm 9 bài Grammar về Google Sheet (máy chủ giả, kiểm bằng đúng hàm validate_ của apps-script/Code.gs). python3 tools/grammar/test-gui-diem.py
import asyncio, json, subprocess, os
from playwright.async_api import async_playwright
G=os.path.dirname(os.path.abspath(__file__))+'/../../'; T=json.load(open(G+'grammar/index.json'))['topics']; IDS=[t['id'] for t in T]; R=[]
def ok(n,v,x=''): R.append(bool(v)); print('✔' if v else '✘',n,x if not v else '',flush=True)
def server(d,bai=IDS):   # chạy validate_ thật
    js="const P={LOP_HOP_LE:'9/5,9/12,7/1,7/3,7/7,6,7,8,9',BAI_HOP_LE:%s,BAI_KHOI:'bai-01:9'};const PropertiesService={getScriptProperties:()=>({getProperty:k=>P[k]})};\n"%json.dumps(','.join(bai))+open(G+'apps-script/Code.gs').read()+"\nroster_=c=>/\\//.test(c)?[{stt:5,ten:'x y'}]:[];const c=validate_(JSON.parse(process.argv[1]));console.log(JSON.stringify(c))"
    return json.loads(subprocess.run(['node','-e',js,json.dumps(d)],capture_output=True,text=True).stdout)
async def play(g,right):
    N=0
    while await g.locator('[data-quiz=play]').count():
        await g.locator('[data-opt][data-ok="%d"]'%(N<right)).first.click(); await g.locator('[data-next]').click(); N+=1
    return N
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def mo(t,who,w=1280,chua=False,mat=False):
            c=await b.new_context(viewport={'width':w,'height':800}); g=await c.new_page(); got=[]; er=[]; g.on('pageerror',lambda e:er.append(str(e))); st={'mat':mat,'chua':chua}
            async def h(rt):
                if st['mat']: await rt.abort(); return
                if rt.request.method!='POST': await rt.fulfill(json={'ok':True}); return
                d=json.loads(rt.request.post_data); 
                if 'lessonId' not in d or d.get('action'): await rt.fulfill(json={'ok':True}); return
                v=server(d,[] and IDS if not st['chua'] else ['bai-01']) if st['chua'] else server(d); got.append((d,v)); await rt.fulfill(json={'ok':'row' in v,'error':v.get('error')})
            await c.route('**script.google.com**',h)
            if who: await c.add_init_script("if(!localStorage['rq-who'])localStorage['rq-who']=JSON.stringify(%s)"%json.dumps(who))
            await g.goto('http://localhost:8765/'+t['href']+'#luyen-tap'); await g.wait_for_selector('[data-quiz=play]'); return c,g,got,er,st
        for t in T:
            k=sorted(t['grades'])[-1]; who={'lop':{'6':'6','7':'7/1','8':'8','9':'9/5'}[k]}; who.update({'stt':5,'ten':'Hoc Sinh A'} if '/' in who['lop'] else {'ten':'Hoc Sinh A','khac':True})
            c,g,got,er,_=await mo(t,who); N=await play(g,99); s=g.locator('[data-send]'); await s.wait_for(); await s.locator('button:has-text("GỬI ĐIỂM")').click(); await g.wait_for_timeout(1700)
            d,v=got[0] if got else ({},{}); ok(f"{t['id']} gửi 10 điểm",len(got)==1 and 'row' in v and d['lessonId']==t['id'] and d['score']==10 and d['tries']==1 and d['firstScore']==10,(got,er)); ok(t['id']+' báo đã nộp','máy chủ đã xác nhận' in await s.inner_text())
            await g.locator('[data-again]').click(); await play(g,N-2); await g.locator('[data-send] button:has-text("GỬI ĐIỂM")').click(); await g.wait_for_timeout(600)
            d,v=got[-1]; ok(t['id']+' lần 2 đúng điểm, là dòng mới',len(got)==2 and 'row' in v and abs(d['score']-round((N-2)/N*10,2))<1e-9 and d['tries']==2 and d['firstScore']==10 and d['submissionId']!=got[0][0]['submissionId'],d); ok(t['id']+' không lỗi JS',not er,er); await c.close()
        t=[x for x in T if x['id']=='np-wh-questions'][0]
        c,g,got,er,_=await mo(t,None,375); await play(g,0); s=g.locator('[data-send]'); await s.wait_for(); L=[await x.inner_text() for x in await s.locator('fieldset button').all()]; ok('khách: đủ lớp 6–9',len(L)==9,L)
        await s.locator('fieldset button',has_text='7/1').click(); await s.locator('input[type=number]').fill('5'); await s.locator('button:has-text("GỬI ĐIỂM")').click(); await g.wait_for_timeout(600); ok('hết tim (0 điểm) vẫn gửi được',got and got[0][0]['score']==0 and 'row' in got[0][1],got); ok('điện thoại không tràn',await g.evaluate('document.documentElement.scrollWidth<=innerWidth')); await s.screenshot(path='/tmp/s/gui.png'); await c.close()
        w=[x for x in T if x['id']=='np-wish'][0]; c,g,got,er,_=await mo(w,None); await play(g,99); L=[await x.inner_text() for x in await g.locator('[data-send] fieldset button').all()]; ok('bài Wish chỉ có lớp 9',L==['9/5','9/12','Lớp 9 khác'],L); await g.locator('[data-send] fieldset button').nth(0).click(); await g.locator('[data-send] input').fill('77'); await g.locator('[data-send] button:has-text("GỬI ĐIỂM")').click(); ok('STT sai bị chặn',not got and 'từ 1 đến 60' in await g.locator('[data-send]').inner_text()); await c.close()
        me={'lop':'7/1','stt':5,'ten':'Hoc Sinh A'}
        c,g,got,er,st=await mo(t,me,mat=True); await play(g,99); await g.locator('[data-send] button:has-text("GỬI ĐIỂM")').click(); await g.wait_for_timeout(1700); ok('mất mạng: giữ trên máy','Chưa gửi được' in await g.locator('[data-send]').inner_text()); st['mat']=False; await g.reload(); await g.wait_for_timeout(4500); ok('có mạng lại: tự gửi 1 lần',len(got)==1 and 'row' in got[0][1],got); await c.close()
        c,g,got,er,st=await mo(t,me,chua=True); await play(g,99); await g.locator('[data-send] button:has-text("GỬI ĐIỂM")').click(); await g.wait_for_timeout(1700); ok('máy chủ chưa mở bài: vẫn giữ điểm','chưa mở nhận điểm' in await g.locator('[data-send]').inner_text()); await c.close()
        print(f'{sum(R)}/{len(R)}'); await b.close()
asyncio.run(m())
