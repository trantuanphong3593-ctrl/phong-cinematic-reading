# Ghép App.jsx bài 38 từ khung bài 37 (/home/claude/old/src/App.jsx) + part-head / part-intro / part-data
s = open('/home/claude/old/src/App.jsx').read()
def cut(s, a, b, new=''):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
s = cut(s, '/* =====', '/* ------------------------- Lưu trên máy', open('part-head.jsx').read() + '\n')
s = s.replace("const LESSON_ID = 'bai-37';", "const LESSON_ID = 'bai-38';")
s = s.replace("const CLASSES = ['8'];", "const CLASSES = ['9/5', '9/12', '9'];")
FX = """    clock: (i = 0) => { tone('square', i ? 1500 : 1900, 0, 0.03, 0.06); noise(0.02, i ? 2600 : 3400, 3, 0.05); },   // đồng hồ tích – tắc 8-bit
    notif: () => { tone('square', 1760, 0, 0.06, 0.06); tone('triangle', 2637, 0, 0.12, 0.06, 0.07); },               // thông báo "ting"
    shield: () => { noise(0.5, 900, 0.6, 0.22); tone('square', 220, 880, 0.35, 0.09); [1047, 1319, 1568].forEach((f, i) => tone('triangle', f, 0, 0.3, 0.09, 0.3 + i * 0.06)); },   // dựng khiên
    block: () => { tone('square', 1200, 300, 0.09, 0.08); noise(0.06, 4000, 2, 0.12); },                              // thông báo dội khỏi khiên
    charge: (q = 0) => { const f = 220 + q * 660; tone('square', f, f * 1.06, 0.12, 0.06); tone('triangle', f * 2, 0, 0.08, 0.03, 0.04); },   // nạp năng lượng tăng dần
    full: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('square', f, 0, 0.1, 0.11, i * 0.06); tone('triangle', f * 2, 0, 0.12, 0.04, i * 0.06); }),   // đầy pin
    check: () => { tone('square', 880, 1320, 0.06, 0.12); noise(0.03, 5000, 2, 0.08); },                              // đánh dấu việc xong
"""
s = s.replace("    correct: () =>", FX + "    correct: () =>", 1)
s = cut(s, '/* ------------------------- Bài hát "I Do"', '/* ========================= VẼ PIXEL')
s = cut(s, '/* ========================= TRANH PIXEL BÀI 37', '/* ========================= Cài đặt ảnh (Modal)', open('part-intro.jsx').read() + '\n')
s = cut(s, '/* ========================= PHẦN 2: GIẢI MÃ', 'const NQ = QUESTIONS.length;', open('part-data.jsx').read() + '\n')
for a, b in [('          <VideoBox />\n', ''),
             ('📜 Bài đọc · Something Old, Something New', '📜 Bài đọc · Time Management'),
             ('💍 GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI', '⏰ BẬC THẦY QUẢN LÝ THỜI GIAN 16-BIT'),
             ("Xuất sắc! Em đã giải mã đủ 4 báu vật ngày cưới.", "Xuất sắc! Em đã trở thành Bậc thầy quản lý thời gian."),
             ('>SOMETHING OLD, SOMETHING NEW</h1>', '>TIME MANAGEMENT MASTER</h1>')]:
    assert a in s, a; s = s.replace(a, b)
for bad in ['VideoBox', 'YT_', 'bride', 'IMG_ROOM']:
    if bad in s: print('CÒN', bad, s.count(bad))
open('src/App.jsx', 'w').write(s)
print(len(s.splitlines()), 'dòng')
