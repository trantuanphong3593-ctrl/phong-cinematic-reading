"""Thử Góc Âm Nhạc (liên kết, tab mới) và luyện riêng Phần A, B, C + Tổng hợp bài 59. python3 thu-phan.py"""
import json,os,re,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from data import Q
from playwright.sync_api import sync_playwright
A={q['q'].replace('____','').replace(' ',''):q['answer'] for q in Q}; U='http://localhost:8765/game/pham-tuyen.html'
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,h in((1366,768),(390,844),(320,640)):
        c=b.new_context(viewport={'width':w,'height':h}); p=c.new_page(); err=[]; p.on('pageerror',lambda e:err.append(str(e))); p.on('console',lambda m:m.type=='error' and err.append(m.text)); gui=[]
        c.route('**/script.google.com/**',lambda r:(gui.append(1),r.fulfill(json={'ok':True}))); c.route(re.compile('youtube'),lambda r:r.fulfill(body='<body style=background:#223;color:#fff>YouTube</body>',content_type='text/html'))
        p.add_init_script("localStorage['rq-who']=JSON.stringify({lop:'7',ten:'Em Thử',khac:true})"); p.goto(U+'#goc-nhac'); p.wait_for_timeout(900); p.screenshot(path=f'/tmp/s/59-nhac-{w}.png',full_page=True)
        assert p.locator('iframe').count()==0   # chưa bấm thì chưa tải khung phát
        for k in ('lNHGsFhmraI','U-Kwd0b_QG4','SpK4hTcVDqE'):
            p.locator(f'[data-play="{k}"]').click(); p.wait_for_timeout(250); assert p.locator('iframe').count()==1 and k in p.locator('iframe').get_attribute('src') and p.locator('[data-on="1"]').get_attribute('data-song')==k
            r=p.locator('[data-player]').bounding_box(); hd=p.locator('header').first.bounding_box(); assert r['y']>=-2 and r['y']<h*.6,(r,hd)
            if k[0]=='S': p.screenshot(path=f'/tmp/s/59-phat-{w}.png')
        ov=[p.evaluate('document.documentElement.scrollWidth-innerWidth')]; p.locator('[data-stop]').click(); p.wait_for_timeout(100); assert p.locator('iframe').count()==0
        p.locator('[data-music-next]').click(); p.wait_for_selector('[data-parts]'); p.wait_for_timeout(500)
        def lam(sai=0):
            n=0
            while p.locator('[data-qtype]').count():
                t=p.locator('h3[lang=en]').inner_text().replace('\n','').replace('\xa0','').replace(' ',''); a=A[t]; B=p.locator('[data-qtype] button'); T=[x.split('.',1)[1].strip() if x[:1] in 'ABCD' and x[1:2]=='.' else x.strip() for x in [B.nth(i).inner_text().replace('\n',' ') for i in range(B.count())]]
                T=[x for x in T]; assert a in T,(a,T); k=T.index(a); n+=1
                if sai: sai-=1; k=(k+1)%len(T)
                B.nth(k).click(); p.wait_for_timeout(60); p.locator('text=/CÂU TIẾP|XEM KẾT QUẢ/').first.click(); p.wait_for_timeout(120)
            return n
        for k,n in(('A',7),('B',4),('C',4)):
            p.locator(f'[data-part={k}]').click(); p.wait_for_timeout(150)
            if k!='A': p.screenshot(path=f'/tmp/s/59-phan{k}-{w}.png')
            assert lam(1)==n; assert p.locator('[data-part-nosend]').count()==1; ov.append(p.evaluate('document.documentElement.scrollWidth-innerWidth')); assert p.locator('[data-rematch]').count()==1
        assert not json.loads(p.evaluate("localStorage['rq-stars-bai-59']||'{}'")).get('quiz'); p.locator('[data-part=all]').click(); p.wait_for_timeout(150); assert lam()==10; p.wait_for_timeout(300); p.screenshot(path=f'/tmp/s/59-kq-{w}.png',full_page=True)
        print(w,'OK tràn',ov,'lỗi',err[:3],p.evaluate("localStorage['rq-stars-bai-59']"),p.evaluate("localStorage['rq-lan']"),'gửi',len(gui)); c.close()
    b.close()
