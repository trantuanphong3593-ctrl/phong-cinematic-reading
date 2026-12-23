#!/usr/bin/env python3
"""Gắn 📒 Sổ từ + nút 🗺️ Bản đồ vào App.jsx của 1 bài (chạy SAU nhan-ra.sh):  python3 tools/add-sotu.py <thư mục src>
Bài có SENTENCES: câu dẫn chứng lấy theo SENTENCES; bài hội thoại: theo PRACTICE_TEXTS (đã đối chiếu số thứ tự ev khớp ở cả 10 bài).
Chạy lại không chèn trùng."""
import re, sys
f = sys.argv[1].rstrip('/') + '/App.jsx'; s = open(f, encoding='utf-8').read()
if 'sotu/core.js' in s: print('đã có', f); sys.exit()
def one(a, b):
    global s
    assert s.count(a) == 1, (f, s.count(a), a); s = s.replace(a, b)
one("import { WORDS } from './words.js';", "import { setBook, bookRight, bookWrong } from './sotu/core.js';   // 📒 SỔ TỪ chung cho mọi bài\nimport { BookButton, giveGift } from './sotu/SoTu.jsx';\nimport { WORDS } from './words.js';")
one("    const ok = opt === Q.answer;\n    setPicked(opt);", "    const ok = opt === Q.answer;\n    if (!(rm && !rm.done)) (ok ? bookRight : bookWrong)(Q);   // 📒 SỔ TỪ\n    setPicked(opt);")
one("        <JuiceHeader />", "        <a href={'ban-do.html?bai=' + LESSON_ID} className={icon} data-map-btn aria-label=\"Bản đồ phiêu lưu\">🗺️</a>\n        <BookButton Sound={Sound} />\n        <JuiceHeader />")
has = re.search(r'^const SENTENCES = ', s, re.M); full = 'const PRACTICE_TEXTS = SENTENCES.map(fullText)' in s
src = 'SENTENCES' if has and not full else 'DECK ? DECK.sentences : PRACTICE_TEXTS'
one("createRoot(document.getElementById('root'))", f"setBook(LESSON_ID, VOCAB, {src}, giveGift);   // 📒 SỔ TỪ\ncreateRoot(document.getElementById('root'))")
# header gọn: tên bài + chữ "Cài đặt ảnh" chỉ hiện trên màn rất rộng, để thêm nút mà không cao thêm hàng
s = re.sub(r'(<h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden )(?:lg|sm)(:block">)', r'\g<1>2xl\2', s, count=1)
s = re.sub(r'(mr-auto )(?:lg|sm)(:mr-0" aria-label="Chọn phần")', r'\g<1>2xl\2', s, count=1)
s = s.replace('🖼️<span className="hidden md:inline ml-1">', '🖼️<span className="hidden 2xl:inline ml-1">')
open(f, 'w', encoding='utf-8').write(s); print('đã gắn', f)
