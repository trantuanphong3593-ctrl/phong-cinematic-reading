# Ghép App.jsx bài 39 từ khung bài 37 (/home/claude/old/src/App.jsx) + part-head / part-intro / part-data
s = open('/home/claude/old/src/App.jsx').read()
def cut(s, a, b, new=''):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
import os
head = open('part-head.jsx').read()
IM = [('THAMES', 'IMG_THAMES', 'thames.webp'), ('LANDMARKS', 'IMG_LAND', 'landmarks.webp'), ('TRANSPORT', 'IMG_TRANSPORT', 'transport.png'), ('ICONS', 'IMG_ICONS', 'icons.png')]
imp = ''
for mark, var, f in IM:
    if os.path.exists('src/img/' + f): imp += f"import {var} from './img/{f}';\n"; head = head.replace(f"/*{mark}*/''", var)
    else: head = head.replace(f"/*{mark}*/", '')
head = head.replace('/*IMPORTS*/\n', imp)
s = cut(s, '/* =====', '/* ------------------------- Lưu trên máy', head + '\n')
s = s.replace("const LESSON_ID = 'bai-37';", "const LESSON_ID = 'bai-39';")
s = s.replace("const CLASSES = ['8'];", "const CLASSES = ['9/5', '9/12', '9'];")
FX = """    tube: () => { tone('sine', 880, 870, 0.35, 0.07); tone('sine', 660, 655, 0.45, 0.07, 0.36); tone('triangle', 1760, 0, 0.2, 0.02); },   // còi tàu điện ngầm nhẹ "bíp – bíp"
    clack: () => { noise(0.04, 900, 1.5, 0.12); tone('square', 110, 80, 0.05, 0.05); noise(0.03, 1400, 2, 0.08, 0.09); },               // bánh tàu lạch cạch
"""
s = s.replace("    correct: () =>", FX + "    correct: () =>", 1)
s = cut(s, '/* ------------------------- Bài hát "I Do"', '/* ========================= VẼ PIXEL')
s = cut(s, '/* ========================= TRANH PIXEL BÀI 37', '/* ========================= Cài đặt ảnh (Modal)', open('part-intro.jsx').read() + '\n')
s = cut(s, '/* ========================= PHẦN 2: GIẢI MÃ', 'const NQ = QUESTIONS.length;', open('part-data.jsx').read() + '\n')
for a, b in [('          <VideoBox />\n', ''),
             ('📜 Bài đọc · Something Old, Something New', '📜 Bài đọc · London'),
             ('💍 GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI', '🇬🇧 CHUYÊN GIA KHÁM PHÁ LONDON 16-BIT'),
             ("Xuất sắc! Em đã giải mã đủ 4 báu vật ngày cưới.", "Xuất sắc! Em đã trở thành Chuyên gia khám phá London."),
             ('>SOMETHING OLD, SOMETHING NEW</h1>', '>LONDON - COSMOPOLITAN CAPITAL</h1>')]:
    assert a in s, a; s = s.replace(a, b)
for bad in ['VideoBox', 'YT_', 'bride', 'IMG_ROOM']:
    if bad in s: print('CÒN', bad, s.count(bad))
open('src/App.jsx', 'w').write(s)
print(len(s.splitlines()), 'dòng')
