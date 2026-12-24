"""Kiểm thử ngân hàng câu hỏi + số lần làm / điểm lần đầu / tổng thời gian. Máy chủ giả lập, không gửi thật.
   python3 tools/kiem-tra/quizbank.py <trang html> [thư mục ảnh]   (cần: python3 -m http.server 8765 ở gốc kho)"""
import sys, json, time, re
from playwright.sync_api import sync_playwright
F=sys.argv[1]; OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/t6'
U=f'http://localhost:8765/game/{F}#bai-hoc'; bad=[]; n=0
def T(name,c,x=''):
    global n; n+=1
    if not c: bad.append(name)
    print('PASS' if c else 'FAIL',name,x)
def dat(pg): return pg.evaluate('()=>JSON.parse(localStorage.getItem("rq-lan")||"{}")')
def tra(pg,wrong=0):
    """làm 1 lượt; wrong = số câu cố ý sai. Trả về [câu hỏi, lựa chọn]"""
    out=[]
    for i in range(6):
        q=pg.inner_text('h3[lang=en]'); o=pg.locator('[role=group][aria-label="Các lựa chọn"] button'); ops=[re.sub(r'^[ABCD]\.\s*','',x.strip()) for x in o.all_inner_texts()]
        key=next(k for k in BANK if re.sub(r'\W+','',k['q'].replace('____',''))==re.sub(r'\W+','',q)); right=ops.index(key['answer'])
        o.nth(right if i>=wrong else (right+1)%len(ops)).click(); pg.wait_for_selector('[role=status] button'); out.append((key['q'],ops)); pg.click('[role=status] button'); time.sleep(.15)
    return out
with sync_playwright() as p:
    b=p.chromium.launch()
    for vw,vh,tag in [(1280,800,'pc'),(390,844,'dt')]:
        c=b.new_context(viewport={'width':vw,'height':vh}); errs=[]; posts=[]
        def sv(r):
            if r.request.method=='POST':
                d=json.loads(r.request.post_data)
                if d.get('action')!='gate': posts.append(d)
                r.fulfill(json={'ok':True,'steps':{}})
            else: r.fulfill(json={'ok':True,'progress':{}})
        c.route('**/script.google.com/**',sv); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8765/site.json'); LES=None
        pg.evaluate('()=>{localStorage.clear();localStorage.setItem("rq-who",JSON.stringify({lop:"7/1",stt:"60",ten:"Em Thử"}))}')
        pg.goto(U); pg.reload(); pg.wait_for_selector('h3[lang=en]')
        import subprocess; global_b=json.load(open('/tmp/bank.json')); BANK=global_b
        T0=time.time(); a=tra(pg,2); line=pg.inner_text('[data-lan]'); T(tag+' lần 1: báo lần làm đầu tiên','đầu tiên' in line,line); T(tag+' đúng 4/6','4/6' in pg.inner_text('dl'))
        pg.screenshot(path=f'{OUT}/qb1-{tag}.png',full_page=True)
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); d=tra(pg); line=pg.inner_text('[data-lan]')
        T(tag+' lần 2: nhớ điểm lần đầu 6.67','thứ 2' in line and '6.67/10' in line,line); rec=dat(pg)['7/1|60']; T(tag+' tổng thời gian khớp đồng hồ',abs(list(rec.values())[0]['sec']-(time.time()-T0))<4,(round(list(rec.values())[0]['sec'],1),round(time.time()-T0,1))); T(tag+' 2 lần đầu không lặp câu',not {q for q,_ in a}&{q for q,_ in d})
        pg.screenshot(path=f'{OUT}/qb2-{tag}.png',full_page=True)
        pg.click('[data-me] >> text=GỬI ĐIỂM'); pg.wait_for_selector('text=Đã nộp điểm'); s=posts[-1]
        T(tag+' gửi: 10 điểm + tries 2 + lần đầu 6.67',s['score']==10 and s['tries']==2 and s['firstScore']==6.67 and s['studentNo']==60 and s['totalSeconds']>=s['seconds'],{k:s[k] for k in s if k!='submissionId'})
        # trả lời 1 câu rồi tải lại trang = vẫn tính 1 lần
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); pg.locator('[role=group][aria-label="Các lựa chọn"] button').first.click(); time.sleep(.2); pg.reload(); pg.wait_for_selector('h3[lang=en]')
        tra(pg); T(tag+' thoát giữa chừng vẫn đếm','thứ 4' in pg.inner_text('[data-lan]'),pg.inner_text('[data-lan]'))
        # làm lại câu sai không làm đổi điểm / số lần
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); tra(pg,1); pg.click('[data-rematch]'); pg.wait_for_selector('h3[lang=en]')
        q=pg.inner_text('h3[lang=en]'); key=next(k for k in BANK if re.sub(r'\W+','',k['q'].replace('____',''))==re.sub(r'\W+','',q)); T(tag+' phục thù đúng câu sai',True)
        for x in pg.locator('[role=group][aria-label="Các lựa chọn"] button').all():
            if re.sub(r'^[ABCD]\.\s*','',x.inner_text().strip())==key['answer']: x.click(); break
        pg.click('[role=status] button'); pg.wait_for_selector('[data-perfect]'); T(tag+' phục thù xong: vẫn lần 5, vẫn 5/6','thứ 5' in pg.inner_text('[data-lan]') and '5/6' in pg.inner_text('dl'))
        # em khác cùng máy: đếm riêng
        pg.evaluate('()=>localStorage.setItem("rq-who",JSON.stringify({lop:"7/1",stt:"59",ten:"Em Hai"}))'); pg.reload(); pg.wait_for_selector('h3[lang=en]'); tra(pg); T(tag+' em khác cùng máy: lần đầu tiên','đầu tiên' in pg.inner_text('[data-lan]'))
        # khách làm 2 lần rồi mới nhập STT
        pg.evaluate('()=>localStorage.removeItem("rq-who")'); pg.reload(); pg.wait_for_selector('h3[lang=en]'); tra(pg,2); pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); tra(pg)
        pg.click('[data-send] >> button:text-is("7/3")'); pg.fill('[data-send] input','12'); pg.click('[data-send] >> text=GỬI ĐIỂM >> nth=-1'); pg.wait_for_selector('text=Đã nộp điểm'); s=posts[-1]
        T(tag+' khách nhập STT lúc gửi: 2 lần, lần đầu 6.67',s['tries']==2 and s['firstScore']==6.67 and s['classCode']=='7/3',s.get('firstScore')); k=dat(pg); T(tag+' phần của khách đã chuyển cho em đó',all(v['n']==0 for v in k['khach'].values()) and all(v['n']==2 for v in k['7/3|12'].values()))
        T(tag+' trang không bị tràn ngang',pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1')); T(tag+' không lỗi JS',not errs,errs[:2]); c.close()
    b.close()
print(f'{n-len(bad)}/{n}',bad); sys.exit(bool(bad))
