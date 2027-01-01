"""python3 co-man.py <phần> <tổng> : mọi trang bài học (59 bài đọc + Grammar) trên Chromium mới, mỗi tab xem ở nhiều cỡ màn hình (điện thoại dọc/ngang, máy tính bảng, laptop, máy tính, màn 2K).
Dò: tràn ngang, nút ra ngoài, chữ bị cắt trong nút, ảnh hỏng, lỗi JS, tệp thiếu, chữ rác. Máy chủ: may-chu.py"""
import sys,os,glob,json
from playwright.sync_api import sync_playwright
from tv import CK
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); K,N=int(sys.argv[1]),int(sys.argv[2])
P=(sys.argv[3:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(G+'/game/*.html') if not os.path.basename(f).startswith(('lop9','ban-do'))))[K::N]
DT=[(320,568),(360,740),(412,915),(568,320),(740,360),(915,412)]; MT=[(768,1024),(1024,768),(1280,640),(1366,657),(1536,730),(1920,950),(2560,1300)]
CAT=r"""()=>{const o=[];for(const e of document.querySelectorAll('button,a')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||!r.height||s.visibility==='hidden'||+s.opacity<.05||!e.innerText.trim())continue;if(s.overflowX==='visible'&&e.scrollWidth>e.clientWidth+6)o.push(e.innerText.trim().slice(0,28)+' '+e.scrollWidth+'>'+e.clientWidth)}return o.slice(0,4)}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for f in P:
        for m,V in((1,DT),(0,MT)):
            c=b.new_context(viewport={'width':V[1][0],'height':V[1][1]},is_mobile=bool(m),has_touch=bool(m)); g=c.new_page(); e=[]
            g.on('pageerror',lambda x:e.append('JS '+str(x)[:200])); g.on('response',lambda r:e.append(f'{r.status} {r.url[-60:]}') if r.status>=400 else None); g.on('dialog',lambda d:d.dismiss())
            g.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else (r.fulfill(json={'ok':True}) if 'script.google' in r.request.url else r.abort()))
            R={}
            try:
                g.goto(f'http://localhost:8790/game/{f}.html?gv=1'); g.wait_for_selector('header button',timeout=40000); g.wait_for_timeout(1300)
                q='header nav button' if f.startswith('grammar') else 'header button'; L=[i for i in range(g.locator(q).count()) if g.locator(q).nth(i).inner_text().strip()[:2] in('1.','2.','3.','4.','5.')]
                for i in L:
                    g.locator(q).nth(i).evaluate('e=>e.click()'); g.wait_for_timeout(350); t=g.locator(q).nth(i).inner_text().strip()[:1]
                    for w,h in V:
                        g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(170); x=g.evaluate(CK); x.pop('matmau',None); z=g.evaluate(CAT)
                        if z: x['cat']=z
                        if x: R.setdefault(json.dumps(x,ensure_ascii=False)[:260],[]).append(f'{t}@{w}x{h}')
            except Exception as ex: R['CRASH '+str(ex)[:200]]=1
            if e: R['LỖI '+' | '.join(dict.fromkeys(e))[:400]]=1
            for a,v in R.items(): bad+=1; print(f,'DT' if m else 'MT',a,v,flush=True)
            c.close()
    b.close()
print('XONG',len(P),'trang, vấn đề',bad)
