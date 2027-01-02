"""python3 khac.py <bản> <w> <h> [tv] : menu (đăng nhập, hướng dẫn, lưới bài), bản đồ, ngữ pháp, bảng lớp 9, bài 1-3 trên một trình duyệt."""
import sys,json
from cdp import Br
from tv import CK,UA,B
V,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); TV='tv' in sys.argv; nhan=f'{V}-{W}'+('tv' if TV else '')
b=Br(V,W,H,UA if TV else None); bad=0; n=0
if V=='new' and not TV: M=W<900; b.c('Emulation.setDeviceMetricsOverride',width=W,height=H,deviceScaleFactor=1,mobile=M); M and b.c('Emulation.setTouchEmulationEnabled',enabled=True)
b.c('Page.addScriptToEvaluateOnNewDocument',source="try{localStorage.setItem('rq-gv','1')}catch(e){}")
def ck(ten,chup=1):
    global bad,n; n+=1
    try: x=b.js(CK)
    except Exception as e: x={'crash':str(e)[:200]}
    if x.get('anhhong'): x['anhhong']=b.js("[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src).slice(0,3)") or 0
    if not x.get('anhhong',1): x.pop('anhhong')
    x.pop('matmau',None) if not ten.startswith(('ban-do','grammar')) else 0
    if b.err: x['err']=list(dict.fromkeys(b.err))[:4]; b.err=[]
    if x: bad+=1; print(nhan,ten,json.dumps(x,ensure_ascii=False)[:500],flush=True)
    if chup: b.shot(f'/tmp/tv/k-{nhan}-{ten}.jpg')
def cl(q,ms=800): b.js(f"(()=>{{const e={q};e.click()}})()"); b.w(ms)
def an(f,ten,ms=800):
    try: cl(f,ms); ck(ten)
    except Exception as e: global bad; bad+=1; print(nhan,ten,'KHÔNG BẤM ĐƯỢC',str(e)[:160],flush=True)
b.go(B+'index.html'); b.wait("document.querySelector('.login-class')"); b.w(800); ck('menu-dangnhap')
an("[...document.querySelectorAll('#login button')].find(e=>/ảnh|hình|từng bước/i.test(e.textContent))",'huongdan-anh',1200)
b.go(B+'index.html'); b.wait("document.querySelector('.login-class')"); b.w(500)
an("[...document.querySelectorAll('#login button')].find(e=>/video/i.test(e.textContent))",'huongdan-video',2500)
b.go(B+'index.html'); b.wait("document.querySelector('.login-class')"); b.w(500)
an("document.querySelector('[data-khac=\"7\"]')",'menu-nhapten')
b.js("localStorage.setItem('rq-who',JSON.stringify({lop:'7',ten:'Học Sinh Thử',khac:true}))")
b.go(B+'index.html'); b.wait("document.querySelector('#grid li')"); b.w(900); ck('menu-reading')
an("document.querySelector('[data-subject=grammar]')",'menu-grammar')
b.go(B+'game/ban-do.html'); b.w(2500); ck('ban-do')
for g in('past-simple','present-simple','present-perfect','conditionals','wish','past-vs-perfect','prepositions','distance-should','wh-questions','reported-questions'):
    b.go(B+f'game/grammar-{g}.html?gv=1'); b.wait("document.querySelector('header nav button')"); b.w(1500); ck(f'grammar-{g}-1',g=='past-simple')
    k=b.js("document.querySelectorAll('header nav button').length") or 0
    if not k: bad+=1; print(nhan,g,'KHÔNG LÊN')
    for i in range(1,k): b.js(f"document.querySelectorAll('header nav button')[{i}].click()"); b.w(800); ck(f'grammar-{g}-{i+1}',g=='past-simple')
b.go(B+'game/lop9-hoc.html'); b.w(2000); ck('lop9-hoc')
for u in('lesson.html?id=bai-01','lesson.html?id=bai-01#doc-sach','lesson.html?id=bai-01#tu-vung','lesson.html?id=bai-02','lesson.html?id=bai-03','lesson.html?id=bai-03#xep-the','intro-bai-03.html'):
    b.go('about:blank'); b.go(B+u); b.w(2500); ck(u.replace('lesson.html?id=','').replace('.html','').replace('#','-'))
b.close(); print(nhan,'xong',n,'màn, có vấn đề',bad)
