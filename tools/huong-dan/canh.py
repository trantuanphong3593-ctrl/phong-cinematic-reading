from film import *
import sys
nop=lambda c:None
def seq(*f):
    def r(c):
        for x in f: x(c)
    return r
w=lambda ms:(lambda c:c.W(ms))
def c1():
    def a3(c): c.ck('text=Đúng, em đây'); c.W(900)
    def a4(c): c.W(900); c.ring('text=Đổi người',2400); c.to('text=Đổi người'); c.W(1800); c.ck('text=Đổi người',200)
    def a5(c):
        c.W(700); c.ring('[data-khac="7"]',1800); c.to('[data-khac="7"]'); c.W(1100); c.ck('[data-khac="7"]',100); c.W(300); c.to('.login-input'); c.g.keyboard.type
        for ch in 'nguyễn văn an': c.g.keyboard.insert_text(ch); c.W(75)
        c.to('text=Vào học'); c.W(200); c.ck('text=Vào học',100)
    play('c1',{},lambda c:c.go('index.html'),[seq(w(2600),lambda c:c.ring('[data-lop="7/1"]',1300),w(600),lambda c:c.ck('[data-lop="7/1"]')),seq(w(300),lambda c:c.ck('.login-name >> nth=0')),seq(w(2400),a3),a4,a5])
def c2():
    def last(c): c.ck('.card-link, #grid li:last-child a') 
    def pre(c): c.go('index.html')
    def a1(c): c.W(900); c.sc(900,2600); c.W(600); c.sc(0,1300)
    def a2(c): c.ring('[data-subject=reading]',1500); c.to('[data-subject=reading]'); c.W(900); c.ring('[data-subject=grammar]',1500); c.to('[data-subject=grammar]')
    def a3(c):
        q=c.g.locator('#grid li',has_text='Phu Quoc Island'); y=q.bounding_box()['y']-90; c.sc(y,900); c.to(q); c.W(150); c.g.mouse.down(); c.W(70); c.g.mouse.up(); c.W(1200)
    play('c2',{'rq-who':WHO},pre,[a1,a2,a3])
def c3():
    n=lambda i:f'nav button >> nth={i}'
    def a1(c):
        c.W(700)
        for i in range(5): c.ring(n(i),1100); c.to(n(i),420); c.W(280)
    def a2(c): c.ck(n(3)); c.W(700); c.ring('main >> text=ĐANG KHÓA',2200); c.W(600); c.to('text=ĐI TỚI >> nth=0',700); c.W(300); c.to('text=ĐI TỚI >> nth=1',400); c.W(100); c.to('text=ĐI TỚI >> nth=2',400)
    play('c3',{'rq-who':WHO},lambda c:c.go('game/phu-quoc.html'),[a1,a2])
def c4():
    B1='main button:has-text("PLAN YOUR TRIP")'; NG='main button:has-text("Nghe") >> nth=-1'
    def pre(c): c.go('game/phu-quoc.html',2200); 
    def a1(c): c.W(1600); c.sc(9999,900); 
    def a2(c): c.ck(B1); c.W(350); c.sc(9999,300); c.ring(B1,2600)
    def a3(c): c.W(300); c.ring(NG,1800); c.to(NG)
    def a4(c):
        c.W(200); c.g.evaluate("v=>localStorage['rq-gate-v1']=JSON.stringify(v)",gate('intro')); c.g.reload(); c.g.mouse.move(c.x,c.y); c.W(500); c.g.evaluate('scrollTo({top:0,behavior:"instant"})'); c.W(500); c.ring('text=Bỏ qua câu',2400); c.to('text=Bỏ qua câu')
    play('c4',{'rq-who':WHO},pre,[a1,a2,a3,a4])
def nxt(c,rec=False):
    for _ in range(40):
        z=[x for x in opts(c.g) if re.search('CÂU TIẾP|KẾT QUẢ',x.inner_text(),re.I)]
        if z: (c.ck(z[-1]) if rec else z[-1].click()); c.W(500); return
        c.W(150)
def pick(c,right=True,rec=True):
    a=ans(c.g.inner_text('main')); O=opts(c.g); O=O[max([k for k,x in enumerate(O) if re.search('Khiên|50:50',x.inner_text())] or [-1])+1:] or O; i=next(i for i,x in enumerate(O) if re.sub(r'^[A-D]\.\s*','',x.inner_text().strip())==a); 
    if not right: i=i-1 if i==len(O)-1 else i+1
    (c.ck(O[i]) if rec else O[i].click())
def four(c):  # tới câu có 4 lựa chọn
    for _ in range(8):
        if re.search(r'\bTrue\s+False\s*$',c.g.inner_text('main').strip()): c.g.reload(); c.W(1500)
        else: return
def c5():
    def pre(c): c.go('game/phu-quoc.html#bai-hoc',2200); four(c)
    lf='text=Bài đọc · Phu Quoc Island'
    def a1(c): c.W(1700); c.g.evaluate('a=>__ring(...a)',[78,132,552,560,1500]); c.W(1300); c.g.evaluate('a=>__ring(...a)',[640,132,552,300,1600])
    def a2(c): c.W(2200); q='main button:has-text("sandy beaches")'; c.ring(q,1500); c.ck(q); c.W(1800); c.g.keyboard.press('Escape')
    def a3(c): c.W(300); pick(c)
    def a4(c): nxt(c,True); c.W(300); pick(c,False); c.W(300); c.g.evaluate('a=>__ring(...a)',[640,165,110,34,1700])
    def a5(c): c.W(500); m=c.g.evaluate("(()=>{const e=[...document.querySelectorAll('main *')].filter(x=>{const b=getComputedStyle(x).backgroundColor;const r=x.getBoundingClientRect();return r.width>40&&r.left<640&&r.top>130&&r.height<140&&/rgba?\\(2(5[0-5]|4\\d), 2(0|1|2|3)\\d, \\d{1,3}/.test(b)});if(!e.length)return null;const r=e[0].getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); print('  tô vàng',m); (c.g.evaluate('a=>__ring(...a)',[*m,3000]),c.mv(m[0]+m[2]*.7,m[1]+m[3]*.6)) if m else None
    def a6(c):
        nxt(c,True)
        if not c.L('main button:has-text("50:50")').is_enabled(): raise RuntimeError('LAI')
        f='main button:has-text("50:50")'; k='main button:has-text("Khiên")'; c.W(700); c.ring(f,2500); c.to(f); c.W(400); c.L(f).click() if c.L(f).is_enabled() else None; c.W(2300); c.ring(k,2500); c.ck(k)
    play('c5',{'rq-who':WHO},pre,[a1,a2,a3,a4,a5,a6])
def c6():
    def pre(c):
        c.go('game/phu-quoc.html#bai-hoc',2200)
        for i in range(6): pick(c,i!=1,False); c.W(500); nxt(c); c.W(400)
        c.W(3500); c.sc(9999,300)
    g='main button:has-text("GỬI ĐIỂM")'
    def a1(c): c.W(800); c.ring(g,2600); c.to(g); c.W(3600); c.ck(g,100)
    def a2(c): c.ring('text=Đã nộp điểm',2200)
    def a3(c): r='main button:has-text("CHƠI LẠI THỬ THÁCH")'; c.W(1700); c.ring(r,2200); c.to(r); c.W(1600); c.ck(r,100)
    play('c6',{'rq-who':WHO,'rq-gate-v1':gate('intro')},pre,[a1,a2,a3])
VOC=None
def vocab(c): return dict(x.split(': ',1) for x in c.g.inner_text('main').split('\n') if ': ' in x)
def ptick(c,V,rec=False):
    t=c.g.inner_text('main'); k=[v for e,v in V.items() if re.search(r'(^|\n)'+re.escape(e)+r'(\n|$)',t)][0]
    b=[x for x in opts(c.g) if x.inner_text().strip()==k][0]; (c.ck(b) if rec else b.click()); c.W(130 if not rec else 700)
def pnext(c,rec=False):
    for _ in range(30):
        z=[x for x in opts(c.g) if re.search('tiếp|kết quả|xong',x.inner_text(),re.I)]
        if z: (c.ck(z[-1]) if rec else z[-1].click()); c.W(110); return
        c.W(60)
def c7():
    st={}
    def pre(c): c.go('game/phu-quoc.html#luyen-tap',1800); st['V']=vocab(c)
    def a1(c):
        c.W(900)
        for t in('Thẻ từ vựng','Chọn nghĩa đúng','Nghe và chọn từ','Điền từ vào câu'): c.to(f'main button:has-text("{t}")',300); c.W(120)
    def a2(c): c.ck('main button:has-text("Thẻ từ vựng")',350); c.W(900); c.ck('main >> text=Chạm để lật',300); c.W(1200); c.ck('text=Chọn dạng luyện tập khác',300) if c.L('text=Chọn dạng luyện tập khác').is_enabled() else c.W(1500)
    def a3(c):
        if c.g.locator('main button:has-text("Chọn nghĩa đúng")').count()==0: c.g.reload(); c.W(500)
        c.ck('main button:has-text("Chọn nghĩa đúng")',300)
        for i in range(10): ptick(c,st['V'],i==0); pnext(c)
        c.W(1800)
    play('c7',{'rq-who':WHO,'rq-gate-v1':gate('intro','game')},pre,[a1,a2,a3])
def vm(t):
    pass
def c8():
    def a1(c):
        c.W(1200)
        for q,d in(('main button:has-text("2 NGƯỜI / 2 ĐỘI")',1700),('text=ĐẤU VỚI MÁY',1500),('main button:has-text("ONLINE 2 MÁY")',1900)): c.ring(q,1400); c.to(q); c.W(d-550+300)
        c.ck('text=ĐẤU VỚI MÁY',400); c.W(300); c.ck('main button:has-text("BẮN XE TĂNG")',500)
    V={}
    def a2(c):
        for _ in range(60):
            t=c.g.inner_text('main')
            if re.search(r'1·A\s*\n?\s*[^…\s]',t) and '…' not in t.split('1·A')[1][:12]: break
            c.W(100)
        t=c.g.inner_text('main'); m=re.search('What does “(.+?)” mean',t); k=None
        if m: k=V.get(m[1])
        else:
            try: k=ans(t)
            except Exception: pass
        O=[x for x in opts(c.g) if re.match(r'[1-4]·',x.inner_text())]; b=[x for x in O if k and x.inner_text().split('\n',1)[-1].strip()==k]; print('  xe tăng',k,len(b)); c.sc(120,300); c.ck(b[0] if b else O[0],500); c.W(300); c.sc(0,300); c.W(3200)
    def pre(c): c.go('game/phu-quoc.html#luyen-tap',1500); V.update(vocab(c)); c.go('game/phu-quoc.html#dau-truong',800); c.g.reload(); c.W(1800)
    play('c8',{'rq-who':WHO,'rq-gate-v1':gate(*ALL)},pre,[a1,a2])
def c9():
    V={}
    def pre(c): c.go('game/phu-quoc.html#luyen-tap',1500); V.update(vocab(c)); c.go('game/phu-quoc.html#khu-vui-choi',800); c.g.reload(); c.W(1800)
    def a1(c): c.W(700); c.sc(330,1100); c.W(500); c.sc(0,900); c.ck('text=CHƠI NGAY >> nth=2',500)
    def a2(c):
        b=c.box('main canvas'); t0=time.time(); lc=.5
        while time.time()-t0<9:
            t=c.g.inner_text('main'); m=re.search('What does “(.+?)” mean',t); k=V.get(m[1]) if m else None
            if not k:
                try: k=ans(t)
                except Exception: k=None
            q=re.search(r'([A-D])\.\s*'+re.escape(k),t) if k else None; x={'A':.125,'B':.375,'C':.62,'D':.86}[q[1]] if q else .5+.2*math.sin(time.time()); c.mv(b['x']+b['width']*(x+.03*math.sin(time.time()*3)),b['y']+b['height']*.8,260)
    play('c9',{'rq-who':WHO,'rq-gate-v1':gate(*ALL)},pre,[a1,a2])
import datetime
TD=lambda c:c.g.evaluate("window.__sotu?__sotu.today():0")
def c10():
    P={'bai-%02d'%i:{ME:{k:1 for k in ALL}} for i in(31,36,5,10,4,8,40)}; P['bai-28']={ME:{'intro':1,'game':1}}
    def pre(c):
        c.go('game/phu-quoc.html?test#bai-hoc',2000)
        for i in range(3): pick(c,False,False); c.W(500); nxt(c); c.W(300)
        c.g.evaluate("()=>{for(let i=0;i<1;i++)__sotu.skipDay()}"); c.go('game/phu-quoc.html#luyen-tap',300); c.g.reload(); c.W(1800)
    def a1(c): s='[aria-label^="Sổ từ"]'; c.W(500); c.ring(s,1500); c.ck(s); c.W(2700); q='button:has-text("ÔN NGAY")'; c.ring(q,1900); c.to(q)
    def a2(c): c.go('game/ban-do.html?bai=bai-40',500); c.g.evaluate('scrollTo(0,0)'); c.W(500); c.sc(200,900); 
    def a3(c): q=c.g.locator('text=ĐÁNH BOSS').first; y=c.g.evaluate('scrollY')+q.bounding_box()['y']-400; c.sc(max(0,y),700); c.ring(q,2000); c.to(q); c.W(600); c.ck(q,60); c.W(1500)
    play('c10',{'rq-who':WHO,'rq-gate-v1':P},pre,[a1,a2,a3])
def c11():
    J=lambda pet,**k:{**{'coins':265,'skins':['default'],'skin':'default','pets':['cat','corgi','rabbit','saola'],'pet':'cat','egg':None,'cookies':4,'tickets':1,'stars':{},'lv':{'cat':2}},**k}
    def pre(c): c.go('game/phu-quoc.html#khu-vui-choi',2000)
    def a1(c): s='[aria-label="Cửa Hàng và Gacha"]'; c.W(300); c.ring(s,1300); c.ck(s); c.W(500); c.ck('text=Ổ Ấp >> nth=-1'); c.W(900); c.ring('text=Trứng Bạc',1400); c.W(900); c.ck('text=Phòng Thú Cưng'); c.W(1800)
    def a2(c): c.ck('button:has-text("✕")',300); c.W(150); s='[aria-label^="Nhiệm vụ ngày"]'; c.ring(s,1000); c.ck(s,350); c.W(1800)
    play('c11',{'rq-who':WHO,'rq-gate-v1':gate(*ALL),'rq-juice-v1':J(1)},pre,[a1,a2])
def c12():
    n=lambda i:f'nav button >> nth={i}'
    def a1(c):
        c.W(700)
        for i in(0,1,2,3): c.ring(n(i),1200); c.ck(n(i),380); c.W(850)
        c.W(500)
    play('c12',{'rq-who':WHO},lambda c:c.go('game/grammar-past-simple.html',2500),[a1])
def c13():
    def a1(c): s='[aria-label="Âm lượng giọng đọc"]'; c.W(900); c.ring(s,2000); c.ck(s); c.W(1200); q='button:text-is("+")'; [ (c.ck(q,250),c.W(250)) for _ in range(4)]
    play('c13',{'rq-who':WHO},lambda c:c.go('game/phu-quoc.html#bai-hoc',2000),[a1])
if __name__=='__main__':
    for s in sys.argv[1:]: globals()[s]()
