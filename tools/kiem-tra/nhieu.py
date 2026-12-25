"""Làm nhiều vòng Luyện tập ở mọi bài: đáp án nhiễu không được hợp nghĩa (theo src/nhieu.js), gợi ý hiện đúng lúc, đủ 4 lựa chọn khác nhau.
   python3 tools/kiem-tra/nhieu.py [số vòng]   (cần: python3 -m http.server 8765 ở gốc kho)"""
import json,re,sys
from playwright.sync_api import sync_playwright
V=int(sys.argv[1]) if len(sys.argv)>1 else 3
s=open('game/src-phuquoc/src/nhieu.js').read(); NO={k:json.loads(v) for k,v in re.findall(r'^  "(bai-\d\d)": (\{.*\}),$',s,re.M)}; SYN=json.loads(re.search(r'const SYN = (.*);',s).group(1))
kh=lambda a,b:not any(a in g and b in g for g in SYN); bad=[]; n=0
JS="""(m)=>{const q=document.querySelector('[data-q]');const p=q.querySelectorAll('p');return{q:p[1].textContent,hint:!!document.querySelector('[data-hint]'),o:[...document.querySelectorAll('[data-opt]')].map(e=>e.textContent.trim())}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in json.load(open('lessons/index.json'))['lessons']:
        k=l['id']; VO={w.lower():v['vi'] for w,v in json.load(open(f'lessons/{k}/quiz.json'))['vocab'].items()}; no=NO.get(k,{}); err=[]; c=b.new_context(reduced_motion='reduce'); pg=c.new_page(); pg.on('pageerror',lambda e:err.append(str(e)))
        pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
        pg.goto(f"http://localhost:8765/game/lop9-hoc.html?id={k}#luyen-tap" if l['number']<4 else f"http://localhost:8765/{l['intro']}#luyen-tap"); pg.wait_for_selector('[data-start=cloze]')
        for m in ['cloze']*V+['meaning']*V:
            pg.click(f'[data-start={m}]')
            while True:
                x=pg.evaluate(JS,m); pg.locator('[data-opt]').first.click(); w=pg.locator('[data-explain] p').nth(1).locator('b').first.inner_text().strip().lower(); n+=1; o=[z.lower() for z in x['o']]
                e=[]
                if len(set(o))!=4: e.append('không đủ 4')
                if m=='cloze':
                    if w not in o: e.append('thiếu đáp án')
                    e+=['hợp nghĩa: '+z for z in o if z!=w and z in no.get(w,[])]
                    if x['hint']!=('*' in no.get(w,[])): e.append('gợi ý sai')
                    f=pg.locator('[data-q] p').nth(1).inner_text()
                    if re.match(r'\s*[a-z]',f) and re.match(r'\s*[_ ]',x['q']): e.append('đầu câu chưa viết hoa '+f[:30])
                else: e+=['gần nghĩa: '+z for z,v in VO.items() if z!=w and v.lower() in o and not kh(z,w)]
                if e: bad.append((k,m,w,e)); print('FAIL',k,m,w,e,flush=True)
                pg.click('[data-explain] button')
                if pg.locator('[data-over]').count(): break
            pg.locator('[data-over] button').last.click()
        if err: bad.append((k,err)); print('JS',k,err[:2])
        print(k,'xong',flush=True); c.close()
    b.close()
print(f'{n} câu, lỗi {len(bad)}'); sys.exit(bool(bad))
