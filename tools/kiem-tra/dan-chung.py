"""Mọi câu hỏi: trả lời xong thì (các) câu dẫn chứng trong bài đọc phải được tô vàng.
   python3 tools/kiem-tra/dan-chung.py <trang html> <bai-NN>   (cần: python3 -m http.server 8765 ở gốc kho)"""
import sys,json,re,time
from playwright.sync_api import sync_playwright
F,LES=sys.argv[1:3]; B=json.load(open(f'lessons/{LES}/quiz.json'))['questions']
if LES=='bai-01':   # câu "best title" nằm trong lesson.json, không có câu dẫn chứng riêng
    k=[q for q in json.load(open('lessons/bai-01/lesson.json'))['questions'] if 'best title' in q['q']][0]; B.append({'type':'mc','q':k['q'],'answer':k['options'][k['answer']],'ev':[]})
chuan=lambda x:re.sub(r'\W+','',re.sub(r'^[ABCD]\.\s*','',x.strip()).replace('_',''))
ds=lambda e:e if isinstance(e,list) else [e]
OPS='[role=group][aria-label="Các lựa chọn"] button'
seen={}; bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':1280,'height':800})
    c.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True,'steps':{},'progress':{}})); pg=c.new_page()
    pg.goto('http://localhost:8765/site.json'); pg.evaluate('()=>{localStorage.clear();localStorage.setItem("rq-who",JSON.stringify({lop:"9/5",stt:"60",ten:"Em Thử"}))}')
    pg.goto(f'http://localhost:8765/game/{F}{"?id="+LES if LES in ("bai-01","bai-02","bai-03") else ""}#bai-hoc'); pg.reload(); pg.wait_for_selector('h3[lang=en]')
    for luot in range(4):
        for i in range(len(B)//3):
            q=chuan(pg.inner_text('h3[lang=en]')); tf=pg.locator(OPS).count()==2
            k=max((x for x in B if q.endswith(chuan(x['q'])) and (x['type']=='tf')==tf),key=lambda x:len(x['q']))
            o=pg.locator(OPS); t=[chuan(x) for x in o.all_inner_texts()]; o.nth(t.index(chuan(k['answer']))).click(); pg.wait_for_selector('[role=status] button'); time.sleep(.15)
            thieu=[e for e in ds(k['ev']) if 'bg-yellow' not in (pg.evaluate('i=>{const x=document.getElementById("s"+i);return x?x.className:"KHONG CO"}',e))]
            if thieu: bad.append((k['q'],thieu))
            seen[k['q']]=1; pg.click('[role=status] button'); time.sleep(.12)
        if len(seen)>=len(B): break
        pg.click('text=CHƠI LẠI THỬ THÁCH'); pg.wait_for_selector('h3[lang=en]')
    b.close()
print(LES,'FAIL' if bad else 'PASS',f'{len(seen)}/{len(B)} câu',bad[:4])
