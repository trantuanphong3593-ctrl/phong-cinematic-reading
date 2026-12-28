# ảnh cho Word + PPT: chụp nét gấp đôi, có số đánh dấu
from canh import *
import sys
import film
MARK="""(L)=>{document.querySelectorAll('.__n').forEach(e=>e.remove());L.forEach(([x,y,w,h,n,dx,dy])=>{const r=document.createElement('div');r.className='__n';const l0=Math.max(2,x-5),r0=Math.min(innerWidth-2,x+w+5);r.style.cssText=`position:fixed;left:${l0}px;top:${y-5}px;width:${r0-l0}px;height:${h+10}px;border:4px solid #ff4fa3;border-radius:9px;z-index:2147483645;pointer-events:none;box-sizing:border-box`;document.documentElement.appendChild(r);if(n){const b=document.createElement('div');b.className='__n';b.textContent=n;b.style.cssText=`position:fixed;left:${Math.max(1,x-20+(dx||0))}px;top:${y-20+(dy||0)}px;width:32px;height:32px;border-radius:50%;background:#ff4fa3;color:#fff;font:700 20px/32px Inter,Arial;text-align:center;z-index:2147483646;pointer-events:none;border:2px solid #fff;box-sizing:content-box`;document.documentElement.appendChild(b)}})}"""
J={'coins':265,'skins':['default'],'skin':'default','pets':['cat','corgi','rabbit','saola'],'pet':'cat','egg':None,'cookies':4,'tickets':0,'stars':{},'lv':{'cat':2}}
class C2(Cam):
    def __init__(s,p,store,w=1280,h=720,mob=False):
        s.b=p.chromium.launch(); s.c=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=mob,has_touch=mob); s.c.route('**/script.google.com/**',api); s.g=s.c.new_page(); s.ack=[]; s.F=[]; s.on=False; s.x=s.y=5; s.H=h; s.w=w
        s.g.goto(B+'site.json'); s.g.evaluate("o=>{for(const k in o)localStorage[k]=typeof o[k]==='string'?o[k]:JSON.stringify(o[k])}",store)
    def shot(s,n,marks=(),clip=None):
        s.g.mouse.move(5,s.H-5); s.W(200); R=[]
        for i,m in enumerate(marks):
            q,*d=m if isinstance(m,tuple) else (m,); b=s.box(q); R.append([b['x'],b['y'],b['width'],b['height'],str(i+1) if len(marks)>1 else '',*d])
        s.g.evaluate(MARK,R); s.W(100); s.g.screenshot(path=f'web/{n}.png',**({'clip':dict(zip(('x','y','width','height'),clip))} if clip else {})); s.g.evaluate(MARK,[])

n=lambda i:f'nav button >> nth={i}'
def chay(p,mob):
    W,H=(390,844) if mob else (1280,720); X='-m' if mob else ''
    def cam(st): return C2(p,st,W,H,mob)
    # clip: máy tính dùng khung cho sẵn, điện thoại dùng (y0,cao)
    def S(c,k,marks=(),pc=None,dt=(0,560)):
        c.shot(k+X,marks,(0,dt[0],c.g.viewport_size['width'],dt[1]) if mob else pc)
    def y(c,q): return c.box(q)['y']
    def keo(c,q,tren): # cuộn cho phần tử nằm cách mép trên 'tren' px
        c.g.evaluate('([a])=>scrollBy({top:a,behavior:"instant"})',[y(c,q)-tren]); c.W(400)
    only=sys.argv[1:]
    ok=lambda *a:not only or any(x in only for x in a)
    if ok('a'):
        c=cam({}); c.go('index.html'); S(c,'a1',['[data-lop="7/1"]'],(60,0,880,500),(0,490)); c.ck('[data-lop="7/1"]'); c.W(700)
        if mob: S(c,'a2',['.login-name >> nth=0'],None,(0,520))
        c.ck('.login-name >> nth=0'); c.W(400)
        if mob: S(c,'a3',['text=Đúng, em đây'],None,(0,360))
        c.ck('text=Đúng, em đây'); c.W(1500); S(c,'a6',['text=Đổi người'],(60,0,900,330),(0,330)); S(c,'a4',['[data-subject=reading]','[data-subject=grammar]','#mapLink','#grid li >> nth=0'],(60,0,1220,720),(150,640))
        c.ck('text=Đổi người'); c.W(300); c.ck('[data-khac="7"]'); c.W(300); c.g.keyboard.insert_text('Nguyễn Văn An')
        if mob: S(c,'a5',['.login-input','text=Vào học'],None,(0,380))
        c.b.close()
    if ok('b'):
        c=cam({'rq-who':WHO}); c.go('game/phu-quoc.html',2200)
        if mob:
            S(c,'b1',[(n(i),16,46) for i in range(5)],None,(0,560)); c.sc(9999,100); c.g.locator('main button:has-text("PLAN YOUR TRIP")').click(); c.W(400); c.W(700); c.g.evaluate('scrollTo({top:99999,behavior:"instant"})'); c.W(500); S(c,'b2',['main button:has-text("Nghe") >> nth=-1','main button:has-text("PLAN YOUR TRIP")'],None,(max(0,y(c,'main button:has-text("PLAN YOUR TRIP")')-460),540))
            c.g.evaluate("v=>localStorage['rq-gate-v1']=JSON.stringify(v)",gate('intro')); c.g.reload(); c.W(1500); keo(c,'text=Bỏ qua câu',60); S(c,'b3',['text=Bỏ qua câu','text=Vào bài học'],None,(0,420))
        c.b.close()
    if ok('c'):
        c=cam({'rq-who':WHO}); c.go('game/phu-quoc.html#bai-hoc',2000)
        for _ in range(12):
            if c.L('main button:has-text("50:50")').is_enabled(): break
            c.g.reload(); c.W(1500)
        S(c,'c1',['text=Nghe cả bài','main button:has-text("sandy beaches")'],(60,125,640,595),(0,560))
        q='main button:has-text("50:50")'
        if mob: keo(c,q,190)
        M=['main >> text=/^♥+/',q,'main button:has-text("Khiên")']; b=c.box(q); print('5050',b)
        if mob: c.g.evaluate('scrollTo({top:99999,behavior:"instant"})'); c.W(400); y5=y(c,M[0])-90
        S(c,'c5',M,(640,125,600,440),(max(0,y5) if mob else 0,min(560,844-y5) if mob else 0))
        if mob:
            pick(c,False,False); c.W(1800); assert 'CHƯA ĐÚNG' in c.g.inner_text('main'); c.g.screenshot(path='web/z1.png'); print('mark',c.g.evaluate("()=>[...document.querySelectorAll('main *')].filter(e=>/250, 204|254, 240|253, 224/.test(getComputedStyle(e).backgroundColor)).map(e=>e.tagName+e.className+'|'+e.textContent.slice(0,60)).slice(0,6)"))
            z=c.g.evaluate("()=>{const e=[...document.querySelectorAll('main mark,main [data-ev],main .ev')][0];return e?e.getBoundingClientRect().y:null}"); print('ev',z)
            c.g.evaluate("()=>scrollTo(0,0)"); c.W(300); c.g.screenshot(path='web/z2.png',full_page=True); S(c,'c2',[],None,(180,460)); nxt(c)
            for i in range(14):
                if c.g.locator('main button:has-text("GỬI ĐIỂM")').count(): break
                try: pick(c,True,False)
                except StopIteration: pass
                c.W(600); nxt(c); c.W(600)
            c.W(9000); q='main button:has-text("GỬI ĐIỂM")'; keo(c,q,330); keo(c,q,330); S(c,'c3',[q,'main button:has-text("CHƠI LẠI THỬ THÁCH")'],None,(130,630)); c.g.locator(q).click(); c.W(2500); keo(c,'text=Đã nộp điểm',330); keo(c,'text=Đã nộp điểm',330); S(c,'c4',['text=Đã nộp điểm'],None,(110,500))
        c.b.close()
    if ok('d') and mob:
        c=cam({'rq-who':WHO,'rq-gate-v1':gate('intro','game')}); c.go('game/phu-quoc.html#luyen-tap',1800); keo(c,'main button:has-text("Thẻ từ vựng")',95); b=c.box('main button:has-text("Điền từ vào câu")'); S(c,'d1',[f'main button:has-text("{t}")' for t in('Thẻ từ vựng','Chọn nghĩa đúng','Nghe và chọn từ','Điền từ vào câu')],None,(0,min(844,b['y']+b['height']+16))); c.b.close()
    P={'bai-%02d'%i:{ME:{k:1 for k in ALL}} for i in(31,36,5,10,4,8,40)}; P['bai-28']={ME:{'intro':1,'game':1}}
    if ok('e'):
        c=cam({'rq-who':WHO,'rq-gate-v1':P,'rq-juice-v1':J}); c.go('game/phu-quoc.html?test#dau-truong',2000)
        T=['main button:has-text("2 NGƯỜI / 2 ĐỘI")','main button:has-text("ĐẤU VỚI MÁY")','main button:has-text("ONLINE 2 MÁY")']
        if mob: keo(c,T[0],150); S(c,'e1',T,None,(0,600))
        c.g.locator(T[2]).first.click(); c.W(900)
        if mob: c.g.set_viewport_size({'width':412,'height':844}); c.W(500); keo(c,'main button:has-text("TẠO PHÒNG")',260)
        S(c,'e2',['main button:has-text("TẠO PHÒNG")','main input[placeholder*="PHÒNG" i]','main button:text-is("VÀO")'],(190,120,900,460),(0,600))
        if mob: c.go('game/phu-quoc.html#khu-vui-choi',500); c.g.reload(); c.W(1500); keo(c,'main >> text=/MỨC ĐỘ/i',95); S(c,'e4',[],None,(0,640))
        c.b.close()
    if ok('f') and mob:
        c=cam({'rq-who':WHO,'rq-gate-v1':P,'rq-juice-v1':J}); c.go('game/phu-quoc.html?test#bai-hoc',2000)
        for i in range(3): pick(c,False,False); c.W(500); nxt(c); c.W(300)
        c.g.evaluate("()=>__sotu.skipDay()"); c.g.evaluate("scrollTo(0,0)"); c.W(200)
        c.g.locator('[aria-label^="Sổ từ"]').click(); c.W(700); S(c,'f1',['button:has-text("ÔN NGAY")'],None,(40,660)); c.g.reload(); c.W(1500)
        c.g.locator('[aria-label^="Nhiệm vụ ngày"]').click(); c.W(600); S(c,'f2',[],None,(40,700)); c.g.reload(); c.W(1200)
        c.g.locator('[aria-label="Cửa Hàng và Gacha"]').click(); c.W(500); c.g.locator('text=Ổ Ấp').last.click(); c.W(600); S(c,'f3',[],None,(0,760)); c.g.locator('text=Phòng Thú Cưng').first.click(); c.W(1200); S(c,'f4',[],None,(0,640))
        c.go('game/ban-do.html?lop=7',2000); keo(c,'text=ĐÁNH BOSS',420); S(c,'f5',['text=ĐÁNH BOSS'],None,(120,480)); c.b.close()
    if ok('h') and mob:
        c=cam({'rq-who':WHO}); c.go('game/grammar-past-simple.html',2500); S(c,'h1',[(n(i),16,46) for i in range(4)],None,(0,560)); c.b.close()
import os; os.makedirs('web',exist_ok=True)
with sync_playwright() as p:
    chay(p,False); chay(p,True)
