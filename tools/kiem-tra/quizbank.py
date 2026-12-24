"""Kiểm thử ngân hàng câu hỏi + số lần làm / điểm lần đầu / tổng thời gian. Máy chủ giả lập, không gửi thật.
   python3 tools/kiem-tra/quizbank.py <trang html> <bai-NN> [thư mục ảnh]   (cần: python3 -m http.server 8765 ở gốc kho)"""
import sys, json, time, re
from playwright.sync_api import sync_playwright
F,LES=sys.argv[1:3]; OUT=sys.argv[3] if len(sys.argv)>3 else '/tmp/t6'
QZ=json.load(open(f'lessons/{LES}/quiz.json')); BANK=QZ['questions']; L13=LES in('bai-01','bai-02','bai-03')
if LES=='bai-01':
    k=[q for q in json.load(open('lessons/bai-01/lesson.json'))['questions'] if 'best title' in q['q']][0]; BANK.append({'type':'mc','q':k['q'],'answer':k['options'][k['answer']]})
N=len(BANK)//3; K=json.load(open('lessons/index.json')); K=K if isinstance(K,list) else K['lessons']; K=next(x['grade'] for x in K if x['id']==LES); LA,LB=('9/5','9/12') if K==9 else ('7/1','7/3')
KH=K in(6,8)   # khối 6, 8 chỉ có "lớp khác": gửi họ tên thay cho STT
W1=json.dumps({'lop':str(K),'ten':'Em Thử Một','khac':True} if KH else {'lop':LA,'stt':'60','ten':'Em Thử'}); W2=json.dumps({'lop':str(K),'ten':'Em Thử Hai','khac':True} if KH else {'lop':LA,'stt':'59','ten':'Em Hai'})
K1,K3=(f'{K}|em thử một',f'{K}|trần văn ba') if KH else (LA+'|60',LB+'|12')
DIEM=lambda k:round(k/N*10,2); FA=DIEM(N-2)
chuan=lambda x:re.sub(r'\W+','',re.sub(r'^[ABCD]\.\s*','',x.strip()).replace('_',''))
def tim(pg):
    q=chuan(pg.inner_text('h3[lang=en]')); tf=pg.locator('[role=group][aria-label="Các lựa chọn"] button').count()==2
    return max((k for k in BANK if q.endswith(chuan(k['q'])) and (k['type']=='tf')==tf),key=lambda k:len(k['q']))
U=f'http://localhost:8765/game/{F}'+(f'?id={LES}' if L13 else '')+'#bai-hoc'; bad=[]; n=0
def T(name,c,x=''):
    global n; n+=1
    if not c: bad.append(name)
    print('PASS' if c else 'FAIL',name,x)
def dat(pg): return pg.evaluate('()=>JSON.parse(localStorage.getItem("rq-lan")||"{}")')
def tra(pg,wrong=0):
    """làm 1 lượt; wrong = số câu cố ý sai. Trả về [câu hỏi, lựa chọn]"""
    out=[]
    for i in range(N):
        key=tim(pg); o=pg.locator('[role=group][aria-label="Các lựa chọn"] button'); ops=[chuan(x) for x in o.all_inner_texts()]; right=ops.index(chuan(key['answer']))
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
        pg.goto('http://localhost:8765/site.json')
        pg.evaluate('w=>{localStorage.clear();localStorage.setItem("rq-who",w)}',W1)
        pg.goto(U); pg.reload(); pg.wait_for_selector('h3[lang=en]')
        T0=time.time(); a=tra(pg,2); line=pg.inner_text('[data-lan]'); T(tag+' lần 1: báo lần làm đầu tiên','đầu tiên' in line,line); T(tag+f' đúng {N-2}/{N}',f'{N-2}/{N}' in pg.inner_text('dl'))
        pg.screenshot(path=f'{OUT}/qb1-{tag}.png',full_page=True)
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); d=tra(pg); line=pg.inner_text('[data-lan]')
        T(tag+' lần 2: nhớ điểm lần đầu','thứ 2' in line and f'{FA:g}/10' in line,line); rec=dat(pg)[K1]; T(tag+' tổng thời gian khớp đồng hồ',abs(list(rec.values())[0]['sec']-(time.time()-T0))<4,(round(list(rec.values())[0]['sec'],1),round(time.time()-T0,1))); T(tag+' 2 lần đầu không lặp câu',not {q for q,_ in a}&{q for q,_ in d})
        pg.screenshot(path=f'{OUT}/qb2-{tag}.png',full_page=True)
        pg.click('[data-me] >> text=GỬI ĐIỂM'); pg.wait_for_selector('text=Đã nộp điểm'); s=posts[-1]
        T(tag+' gửi: 10 điểm + tries 2 + lần đầu',s['score']==10 and s['tries']==2 and s['firstScore']==FA and s['lessonId']==LES and (s.get('studentName')=='Em Thử Một' if KH else s['studentNo']==60) and s['totalSeconds']>=s['seconds'],{k:s[k] for k in s if k!='submissionId'})
        # trả lời 1 câu rồi tải lại trang = vẫn tính 1 lần
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); pg.locator('[role=group][aria-label="Các lựa chọn"] button').first.click(); time.sleep(.2); pg.reload(); pg.wait_for_selector('h3[lang=en]')
        tra(pg); T(tag+' thoát giữa chừng vẫn đếm','thứ 4' in pg.inner_text('[data-lan]'),pg.inner_text('[data-lan]'))
        # làm lại câu sai không làm đổi điểm / số lần
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); tra(pg,1); pg.click('[data-rematch]'); pg.wait_for_selector('h3[lang=en]')
        key=tim(pg)
        for x in pg.locator('[role=group][aria-label="Các lựa chọn"] button').all():
            if chuan(x.inner_text())==chuan(key['answer']): x.click(); break
        pg.click('[role=status] button'); pg.wait_for_selector('[data-perfect]'); T(tag+' phục thù xong: vẫn lần 5, điểm giữ nguyên','thứ 5' in pg.inner_text('[data-lan]') and f'{N-1}/{N}' in pg.inner_text('dl'))
        # em khác cùng máy: đếm riêng
        pg.evaluate('w=>localStorage.setItem("rq-who",w)',W2); pg.reload(); pg.wait_for_selector('h3[lang=en]'); tra(pg); T(tag+' em khác cùng máy: lần đầu tiên','đầu tiên' in pg.inner_text('[data-lan]'))
        # khách làm 2 lần rồi mới nhập STT
        pg.evaluate('()=>localStorage.removeItem("rq-who")'); pg.reload(); pg.wait_for_selector('h3[lang=en]'); tra(pg,2); pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]'); tra(pg)
        pg.click('[data-send] >> button:text-is("%s")' % (f'Lớp {K} khác' if KH else LB)); pg.fill('[data-send] input','Trần Văn Ba' if KH else '12'); pg.click('[data-send] >> text=GỬI ĐIỂM >> nth=-1'); pg.wait_for_selector('text=Đã nộp điểm'); s=posts[-1]
        T(tag+' khách nhập STT lúc gửi: 2 lần, lần đầu đúng',s['tries']==2 and s['firstScore']==FA and s['classCode']==(str(K) if KH else LB),s.get('firstScore')); k=dat(pg); T(tag+' phần của khách đã chuyển cho em đó',all(v['n']==0 for v in k['khach'].values()) and all(v['n']==2 for v in k[K3].values()))
        T(tag+' trang không bị tràn ngang',pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1')); T(tag+' không lỗi JS',not errs,errs[:2]); c.close()
    b.close()
print(f'{n-len(bad)}/{n}',bad); sys.exit(bool(bad))
