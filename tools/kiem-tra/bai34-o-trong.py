"""Bài 34: 6 ô trống trong bài đọc khớp 6 câu cloze rút được, trả lời xong thì điền đúng chữ, bài đọc trở lại nguyên văn."""
import json, re, time
from playwright.sync_api import sync_playwright
Z=json.load(open('lessons/bai-34/quiz.json')); FULL=re.sub(r'\s+','',''.join(Z['sentences'])); bad=0
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':1280,'height':800}); pg=c.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
    pg.route('**/script.google.com/**',lambda r:r.fulfill(json={'ok':True,'progress':{},'steps':{}}))
    pg.goto('http://localhost:8765/game/wedding-traditions.html#bai-hoc'); pg.wait_for_selector('h3[lang=en] >> nth=0')
    van=lambda:re.sub(r'\s+','',re.sub(r'\(\d\)','',''.join(pg.locator('[data-paras] p').all_inner_texts())))
    H='section[data-juice-frame] h3'
    for lan in range(6):
        gaps=pg.locator('[data-gap]'); n=gaps.count(); so=[gaps.nth(i).get_attribute('data-gap') for i in range(n)]; ok=n==6 and so==list('123456')
        for i in range(9):
            q=re.sub(r'\W|_','',pg.inner_text(H)); k=max((x for x in Z['questions'] if re.sub(r'\W|_','',x['q'])==q),key=lambda x:len(x['q']))
            if i<6: ok&=k['type']=='cloze' and f'chỗ trống ({i+1})' in pg.inner_text('section[data-juice-frame]')
            o=pg.locator('[aria-label="Các lựa chọn"] button'); t=[re.sub(r'^[ABCD]\.\s*','',x.strip()) for x in o.all_inner_texts()]; o.nth(t.index(k['answer'])).click(); time.sleep(.1)
            if i<6: ok&=k['answer'] in pg.locator(f'[data-gap="{i+1}"]').inner_text()
            if lan==0 and i==2: pg.screenshot(path='/tmp/qs/b34.png')
            pg.click('[role=status] button'); time.sleep(.1)
        ok&=van()==FULL; bad+=not ok; print('PASS' if ok else 'FAIL','lần',lan+1,'ô',so); pg.click('text=CHƠI LẠI THỬ THÁCH'); time.sleep(.2)
    print('lỗi JS',e); b.close()
print('ĐẠT' if not bad and not e else 'LỖI')
