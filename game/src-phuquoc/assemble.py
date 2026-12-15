# Ghép App.jsx bài 40 từ khung bài 37 (/home/claude/old/src/App.jsx) + part-head / part-intro / part-data
s = open('/home/claude/old/src/App.jsx').read()
def cut(s, a, b, new=''):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
import os
head = open('part-head.jsx').read()
IM = [('BEACH', 'IMG_BEACH', 'beach.webp'), ('MARKET', 'IMG_MARKET', 'market.webp'), ('GEAR', 'IMG_GEAR', 'gear.png'), ('FOOD', 'IMG_FOOD', 'food.png')]
imp = ''
for mark, var, f in IM:
    if os.path.exists('src/img/' + f): imp += f"import {var} from './img/{f}';\n"; head = head.replace(f"/*{mark}*/''", var)
    else: head = head.replace(f"/*{mark}*/", '')
head = head.replace('/*IMPORTS*/\n', imp)
s = cut(s, '/* =====', '/* ------------------------- Lưu trên máy', head + '\n')
s = s.replace("const LESSON_ID = 'bai-37';", "const LESSON_ID = 'bai-40';")
s = s.replace("const CLASSES = ['8'];", "const CLASSES = ['7/1', '7/3', '7/7', '7'];")
FX = """    bubble: () => { for (let i = 0; i < 4; i++) tone('sine', 500 + Math.random() * 500, 1400 + Math.random() * 600, 0.07, 0.07, i * 0.06 + Math.random() * 0.03); },   // bọt nước khi lặn "blúp blúp"
    seaWave: () => { noise(1.4, 700, 0.5, 0.06); noise(1.0, 1800, 0.6, 0.035, 0.35); tone('sine', 180, 120, 1.2, 0.02, 0.2); },            // sóng biển 8-bit nhẹ
"""
s = s.replace("    correct: () =>", FX + "    correct: () =>", 1)
s = cut(s, '/* ------------------------- Bài hát "I Do"', '/* ========================= VẼ PIXEL')
s = cut(s, '/* ========================= TRANH PIXEL BÀI 37', '/* ========================= Cài đặt ảnh (Modal)', open('part-intro.jsx').read() + '\n')
s = cut(s, '/* ========================= PHẦN 2: GIẢI MÃ', 'const NQ = QUESTIONS.length;', open('part-data.jsx').read() + '\n')
for a, b in [('          <VideoBox />\n', ''),
             ('📜 Bài đọc · Something Old, Something New', '📜 Bài đọc · Phu Quoc Island'),
             ('💍 GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI', '🏝️ HƯỚNG DẪN VIÊN ĐẢO NGỌC 16-BIT'),
             ("Xuất sắc! Em đã giải mã đủ 4 báu vật ngày cưới.", "Xuất sắc! Em đã trở thành Hướng dẫn viên đảo ngọc Phú Quốc."),
             ('>SOMETHING OLD, SOMETHING NEW</h1>', '>PHU QUOC ISLAND — TRIPXL GUIDE</h1>')]:
    assert a in s, a; s = s.replace(a, b)
for bad in ['VideoBox', 'YT_', 'bride', 'IMG_ROOM']:
    if bad in s: print('CÒN', bad, s.count(bad))
open('src/App.jsx', 'w').write(s)
print(len(s.splitlines()), 'dòng')
