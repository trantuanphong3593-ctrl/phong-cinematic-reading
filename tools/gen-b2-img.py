# Bài 2 lớp 9 "Two Summer Courses": xử lý ảnh Gemini 12/12/2026 → lessons/bai-02/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "SNES Science Centre") ở /home/claude/b2img:
#   nền: campdawn, dorm, dormnight, class, evening, campus, nyclass, nytop (*_raw.png)
#   nhân vật (nền magenta): duong_raw (5 dáng Dương), cadets_raw (5 bạn ở trại), akiko_raw (4 dáng Akiko + bạn mới)
import sys, os; sys.path.insert(0, '/home/claude/b2img')
from lib import *
D = '/home/claude/b2img/'; O = '/home/claude/w6/lessons/bai-02/img/'
os.makedirs(O, exist_ok=True)
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H=200):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png'); print(name, w, H); return p
def pieces_x(im, minh=80, dil=2):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, p in sorted(out, key=lambda t: t[0])]
def unstar2(src, dst, th=30):     # dấu sao Gemini ở góc phải dưới (ảnh chụp 800x447)
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
for n in ['campdawn', 'dorm', 'dormnight', 'class', 'evening', 'campus', 'nyclass', 'nytop']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
SHEETS = {'duong': ['duong-camp', 'duong-sleepy', 'duong-salute', 'duong-wait', 'duong-letter'],
          'cadets': ['cadet-green', 'cadet-redcap', 'leader', 'cadet-glasses', 'cadet-navy'],
          'akiko': ['akiko', 'akiko-wave', 'akiko-talk', 'akiko-top', 'friend']}
for sh, names in SHEETS.items():
    if not os.path.exists(D + sh + '_raw.png'): continue
    a = np.array(keyed_m(D + sh + '_raw.png'))   # không unstar: chỉ xoá góc có dấu sao; a[-6:, :, 3] = 0; hh, ww = a.shape[:2]; a[int(hh * 0.88):, int(ww * 0.93):, 3] = 0   # bỏ dấu sao Gemini góc phải dưới
    ps = pieces_x(Image.fromarray(a, 'RGBA')); print(sh, len(ps)); assert len(ps) == len(names), (sh, len(ps))
    if sh == 'akiko':   # giữ đúng tỉ lệ trong tờ: dáng giơ tay cao hơn 200 px, thân người vẫn bằng nhau (art-bai02.js tự tính)
        k = 200 / tight(ps[0]).size[1]
        for p, nm in zip(ps, names): sv(p, nm, round(tight(p).size[1] * k))
    else:
        for p, nm in zip(ps, names): sv(p, nm)
