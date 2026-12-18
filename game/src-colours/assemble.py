# Ghép App.jsx bài 41 từ khung bài 37 (/home/claude/old/src/App.jsx) + part-head / part-intro / part-data
s = open('/home/claude/old/src/App.jsx').read()
def cut(s, a, b, new=''):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
import os
head = open('part-head.jsx').read()
IM = [('ROOMS1', 'IMG_ROOMS1', 'rooms1.webp'), ('ROOMS2', 'IMG_ROOMS2', 'rooms2.webp'), ('CANS', 'IMG_CANS', 'cans.png'), ('PAINTER', 'IMG_PAINTER', 'painter.png')]
imp = ''
for mark, var, f in IM:
    if os.path.exists('src/img/' + f): imp += f"import {var} from './img/{f}';\n"; head = head.replace(f"/*{mark}*/''", var)
    else: head = head.replace(f"/*{mark}*/", '')
head = head.replace('/*IMPORTS*/\n', imp)
s = cut(s, '/* =====', '/* ------------------------- Lưu trên máy', head + '\n')
s = s.replace("const LESSON_ID = 'bai-37';", "const LESSON_ID = 'bai-41';")
s = s.replace("const CLASSES = ['8'];", "const CLASSES = ['6'];")
FX = """    brush: () => { noise(0.16, 2600, 0.9, 0.05); tone('square', 320 + Math.random() * 60, 260, 0.06, 0.025, 0.02); },   // quét cọ sơn 8-bit "xoẹt"
"""
s = s.replace("    correct: () =>", FX + "    correct: () =>", 1)
s = cut(s, '/* ------------------------- Bài hát "I Do"', '/* ========================= VẼ PIXEL')
s = cut(s, '/* ========================= TRANH PIXEL BÀI 37', '/* ========================= Cài đặt ảnh (Modal)', open('part-intro.jsx').read() + '\n')
s = cut(s, '/* ========================= PHẦN 2: GIẢI MÃ', 'const NQ = QUESTIONS.length;', open('part-data.jsx').read() + '\n')
for a, b in [('          <VideoBox />\n', ''),
             ('📜 Bài đọc · Something Old, Something New', '📜 Bài đọc · Colours for a Comfortable Home'),
             ('💍 GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI', '🎨 CHUYÊN GIA PHỐI MÀU 16-BIT'),
             ("Xuất sắc! Em đã giải mã đủ 4 báu vật ngày cưới.", "Xuất sắc! Em đã trở thành Chuyên gia phối màu cho ngôi nhà ấm cúng."),
             ('>SOMETHING OLD, SOMETHING NEW</h1>', '>COZY ROOM COLOUR DESIGNER</h1>')]:
    assert a in s, a; s = s.replace(a, b)
for bad in ['VideoBox', 'YT_', 'bride', 'IMG_ROOM']:
    if bad in s: print('CÒN', bad, s.count(bad))
# Tab 4 ⚔️ Đấu Trường Hành Động (tools/Arena.jsx chép vào src/Arena.jsx) — 18/12/2026
ARENA = [
  ("import Practice from './Practice.jsx';", "import Practice from './Practice.jsx';\nimport Arena from './Arena.jsx';"),
  ("location.hash === '#luyen-tap' ? 'practice' : 'intro'", "location.hash === '#luyen-tap' ? 'practice' : location.hash === '#dau-truong' ? 'arena' : location.hash === '#khu-vui-choi' ? 'arcade' : 'intro'"),
  ("mode === 'practice' ? '#luyen-tap' : '#intro'", "mode === 'practice' ? '#luyen-tap' : mode === 'arena' ? '#dau-truong' : mode === 'arcade' ? '#khu-vui-choi' : '#intro'"),
  ("onClick={() => switchTo('practice')}>3. Luyện tập</button>", "onClick={() => switchTo('practice')}>3. Luyện tập</button>\n          <button type=\"button\" className={tab(mode === 'arena')} aria-pressed={mode === 'arena'} onClick={() => switchTo('arena')}>4. ⚔️<span className=\"hidden sm:inline\"> Đấu Trường</span><span className=\"hidden 2xl:inline\"> Hành Động</span></button>"),
  ("          : mode === 'practice'", "          : mode === 'arena'\n            ? <Arena lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} bg={imgs[Object.keys(DEFAULT_ASSETS)[0]]} Sound={Sound} />\n          : mode === 'practice'"),
]
# Tab 5 🕹️ Khu Vui Chơi 5 Game (tools/arcade → src/arcade) — 18/12/2026
ARENA += [
  ("import Arena from './Arena.jsx';", "import Arena from './Arena.jsx';\nimport Arcade from './arcade/Hub.jsx';"),
  ("> Hành Động</span></button>", "> Hành Động</span></button>\n          <button type=\"button\" className={tab(mode === 'arcade')} aria-pressed={mode === 'arcade'} onClick={() => switchTo('arcade')}>5. 🕹️<span className=\"hidden sm:inline\"> Khu Vui Chơi</span></button>"),
  ("          : mode === 'arena'\n", "          : mode === 'arcade'\n            ? <Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} Sound={Sound} />\n          : mode === 'arena'\n"),
]
for a2, b2 in ARENA:
    assert s.count(a2) == 1, a2; s = s.replace(a2, b2)
import shutil; shutil.copy('/home/claude/phong-cinematic-reading/tools/Arena.jsx', 'src/Arena.jsx')
shutil.copytree('/home/claude/phong-cinematic-reading/tools/arena', 'src/arena', dirs_exist_ok=True)
shutil.copytree('/home/claude/phong-cinematic-reading/tools/arcade', 'src/arcade', dirs_exist_ok=True)   # 5 mini-game + sprite Canva   # sprite xe tăng / võ sĩ (Canva)
open('src/App.jsx', 'w').write(s)
print(len(s.splitlines()), 'dòng')
