# ảnh cho Word + PPT: chụp nét gấp đôi, có số đánh dấu
from canh import *
import film
MARK="""(L)=>{document.querySelectorAll('.__n').forEach(e=>e.remove());L.forEach(([x,y,w,h,n,dx,dy])=>{const r=document.createElement('div');r.className='__n';r.style.cssText=`position:fixed;left:${x-5}px;top:${y-5}px;width:${w+10}px;height:${h+10}px;border:4px solid #ff4fa3;border-radius:9px;z-index:2147483645;pointer-events:none;box-sizing:border-box`;document.documentElement.appendChild(r);if(n){const b=document.createElement('div');b.className='__n';b.textContent=n;b.style.cssText=`position:fixed;left:${x-20+(dx||0)}px;top:${y-20+(dy||0)}px;width:32px;height:32px;border-radius:50%;background:#ff4fa3;color:#fff;font:700 20px/32px Inter,Arial;text-align:center;z-index:2147483646;pointer-events:none;border:2px solid #fff;box-sizing:content-box`;document.documentElement.appendChild(b)}})}"""
J={'coins':265,'skins':['default'],'skin':'default','pets':['cat','corgi','rabbit','saola'],'pet':'cat','egg':None,'cookies':4,'tickets':0,'stars':{},'lv':{'cat':2}}
class C2(Cam):
    def __init__(s,p,store,w=1280,h=720,mob=False):
        s.b=p.chromium.launch(); s.c=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=mob,has_touch=mob); s.c.route('**/script.google.com/**',api); s.g=s.c.new_page(); s.ack=[]; s.F=[]; s.on=False; s.x=s.y=5; s.H=h; s.w=w
        s.g.goto(B+'site.json'); s.g.evaluate("o=>{for(const k in o)localStorage[k]=typeof o[k]==='string'?o[k]:JSON.stringify(o[k])}",store)
    def shot(s,n,marks=(),clip=None):
        s.g.mouse.move(5,s.H-5); s.W(200); R=[]
        for i,m in enumerate(marks):
            q,*d=m if isinstance(m,tuple) else (m,); b=s.box(q); R.append([b['x'],b['y'],b['width'],b['height'],str(i+1) if len(marks)>1 else '',*d])
        s.g.evaluate(MARK,R); s.W(100); s.g.screenshot(path=f'img/{n}.png',**({'clip':dict(zip(('x','y','width','height'),clip))} if clip else {})); s.g.evaluate(MARK,[])
n=lambda i:f'nav button >> nth={i}'
with sync_playwright() as p:
    c=C2(p,{}); c.go('index.html'); c.shot('a1',['[data-lop="7/1"]'],(60,0,760,380)); c.ck('[data-lop="7/1"]'); c.W(700); c.shot('a2',['.login-name >> nth=0'],(60,0,1220,440)); c.ck('.login-name >> nth=0'); c.W(400); c.shot('a3',['text=Đúng, em đây'],(60,0,760,380)); c.ck('text=Đúng, em đây'); c.W(1500); c.shot('a4',[('text=Đổi người',0,0),'[data-subject=reading]','[data-subject=grammar]','#mapLink','#grid li >> nth=0'],(60,0,1220,720))
    c.ck('text=Đổi người'); c.W(300); c.ck('[data-khac="7"]'); c.W(300); c.g.keyboard.insert_text('Nguyễn Văn An'); c.shot('a5',['.login-input','text=Vào học'],(60,0,1220,280)); c.b.close()
    c=C2(p,{'rq-who':WHO}); c.go('game/phu-quoc.html',2200); c.shot('b1',[(n(i),0,46) for i in range(5)]); 
    c.sc(9999,100); c.g.locator('main button:has-text("PLAN YOUR TRIP")').click(); c.W(400); c.sc(9999,100); c.shot('b2',['main button:has-text("Nghe") >> nth=-1','main button:has-text("PLAN YOUR TRIP")'],(190,120,900,600))
    c.g.evaluate("v=>localStorage['rq-gate-v1']=JSON.stringify(v)",gate('intro')); c.g.reload(); c.W(1200); c.g.evaluate('scrollTo(0,0)'); c.W(500); c.shot('b3',['text=Bỏ qua câu','text=Vào bài học'],(190,120,900,330))
    c.go('game/phu-quoc.html#bai-hoc',1000); c.g.reload(); c.W(1800)
    for _ in range(12):
        if c.L('main button:has-text("50:50")').is_enabled(): break
        c.g.reload(); c.W(1500)
    c.shot('c1',[('text=Nghe cả bài',),'main button:has-text("sandy beaches")','main >> text=/^♥+/','main button:has-text("50:50")','main button:has-text("Khiên")'],(60,125,1180,595))
    pick(c,False,False); c.W(1800); assert 'CHƯA ĐÚNG' in c.g.inner_text('main'); c.g.evaluate('scrollTo(0,9999)'); c.W(300); c.shot('c2',[],(60,125,1180,595)); nxt(c)
    for i in range(14):
        if c.g.locator('main button:has-text("GỬI ĐIỂM")').count(): break
        try: pick(c,True,False)
        except StopIteration: pass
        c.W(600); nxt(c); c.W(600)
    c.W(5000); c.g.evaluate('scrollTo(0,9999)'); c.W(400); 
    q='main button:has-text("GỬI ĐIỂM")'; c.g.screenshot(path='shot/z.png'); c.g.wait_for_selector(q,timeout=8000); c.shot('c3',[q,'main button:has-text("CHƠI LẠI THỬ THÁCH")'],(630,125,560,595)); c.g.locator(q).click(); c.W(1500); c.shot('c4',['text=Đã nộp điểm'],(630,125,560,595)); c.b.close()
    c=C2(p,{'rq-who':WHO,'rq-gate-v1':gate('intro','game')}); c.go('game/phu-quoc.html#luyen-tap',1000); c.g.reload(); c.W(1500); c.shot('d1',[f'main button:has-text("{t}")' for t in('Thẻ từ vựng','Chọn nghĩa đúng','Nghe và chọn từ','Điền từ vào câu')],(260,125,760,595)); c.b.close()
    P={'bai-%02d'%i:{ME:{k:1 for k in ALL}} for i in(31,36,5,10,4,8,40)}; P['bai-28']={ME:{'intro':1,'game':1}}
    c=C2(p,{'rq-who':WHO,'rq-gate-v1':P,'rq-juice-v1':J}); c.go('game/phu-quoc.html?test#bai-hoc',2000)
    for i in range(3): pick(c,False,False); c.W(500); nxt(c); c.W(300)
    c.g.evaluate("()=>__sotu.skipDay()"); c.go('game/phu-quoc.html#dau-truong',800); c.g.reload(); c.W(1500); c.shot('e1',['main button:has-text("2 NGƯỜI / 2 ĐỘI")','main button:has-text("ĐẤU VỚI MÁY")','main button:has-text("ONLINE 2 MÁY")'],(190,120,900,600))
    c.ck('main button:has-text("ONLINE 2 MÁY")'); c.W(900); c.shot('e2',[],(190,120,900,600)); print(re.sub('\n+',' | ',c.g.inner_text('main'))[:900])
    c.ck('main button:has-text("ĐẤU VỚI MÁY")'); c.W(300); c.ck('main button:has-text("BẮN XE TĂNG")'); c.W(5200); c.shot('e3',[],(140,120,1000,600))
    c.go('game/phu-quoc.html#khu-vui-choi',800); c.g.reload(); c.W(1500); c.g.set_viewport_size({'width':1280,'height':1000}); c.H=1000; c.W(500); c.shot('e4',[],(120,120,1040,880)); c.g.set_viewport_size({'width':1280,'height':720}); c.H=720
    c.g.locator('[aria-label^="Sổ từ"]').click(); c.W(700); c.shot('f1',['button:has-text("ÔN NGAY")'],(280,80,720,560)); c.g.keyboard.press('Escape'); c.g.reload(); c.W(1500)
    c.g.locator('[aria-label^="Nhiệm vụ ngày"]').click(); c.W(600); c.shot('f2',[],(370,60,540,560)); c.g.reload(); c.W(1200)
    c.g.locator('[aria-label="Cửa Hàng và Gacha"]').click(); c.W(500); c.g.locator('text=Ổ Ấp').last.click(); c.W(600); c.shot('f3',[],(240,60,800,560)); c.g.locator('text=Phòng Thú Cưng').first.click(); c.W(1200); c.shot('f4',[],(240,10,800,700)); c.g.reload(); c.W(1200)
    ic=['[aria-label^="Bản đồ"]','[aria-label^="Sổ từ"]']; print([(x.get_attribute('aria-label'),x.get_attribute('title')) for x in c.g.locator('header a, header button').all()]); 
    c.g.set_viewport_size({'width':1500,'height':720}); c.W(600); HD=c.g.locator('header').bounding_box(); print(HD)
    A=['Bản đồ phiêu lưu','Sổ từ','Ổ ấp','Nhiệm vụ ngày','Cửa Hàng','Cài đặt ảnh','Tắt âm','Âm lượng giọng']; bb=[c.box(f'[aria-label^="{a}"]') for a in A]; print([(round(b['x']),round(b['y'])) for b in bb]); q0=c.box('[data-coins]'); c.shot('g0',[],(0,0,1500,HD['height'])); c.g.set_viewport_size({'width':1280,'height':720})
    c.go('game/ban-do.html?lop=7',2000); c.g.evaluate('scrollTo(0,0)'); c.W(500); c.shot('f5',['text=ĐÁNH BOSS'],(190,55,900,665))
    c.go('game/grammar-past-simple.html',2500); c.shot('h1',[(n(i),0,46) for i in range(4)]); c.b.close()
    c=C2(p,{'rq-who':WHO},390,844,True); c.go('game/phu-quoc.html#bai-hoc',2200); c.shot('m1'); c.go('index.html',1500); c.shot('m2'); c.b.close()
