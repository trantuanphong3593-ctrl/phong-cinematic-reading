# Bài 36 (Bright Future Community Fair): xử lý ảnh Gemini 12/12/2026 → game/src-comm/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "SNES Science Centre") ở /home/claude/cmimg (chụp 800x447):
#   fair_raw (sân trường ngày hội, 5 gian hàng băng rôn trống), garden_raw (vườn rau + bàn đổi giấy),
#   kids_raw (nền magenta: 2 bạn đứng cạnh nhau · bạn nữ ôm giấy · bạn nam xách giỏ rau), icons_raw (nền magenta: 5 biểu tượng dự án).
import sys, os; sys.path.insert(0, '/home/claude/cmimg')
from lib import *
D = '/home/claude/cmimg/'; O = '/home/claude/comm/src/img/'
os.makedirs(O, exist_ok=True)
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png'); print(name, w, H); return p
def pieces_x(im, minh=40, dil=3):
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
def keyed(n):
    a = np.array(keyed_m(D + n + '_raw.png')); a[-6:, :, 3] = 0; hh, ww = a.shape[:2]; a[int(hh * 0.88):, int(ww * 0.93):, 3] = 0
    return Image.fromarray(a, 'RGBA')
for n in ['fair', 'garden']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
if os.path.exists(D + 'kids_raw.png'):
    ps = pieces_x(keyed('kids')); print('kids', len(ps)); assert len(ps) == 3, len(ps)
    sv(ps[0], 'pair', 200); sv(ps[1], 'girl', 200); sv(ps[2], 'boy', 200)
if os.path.exists(D + 'icons_raw.png'):
    ps = pieces_x(keyed('icons'), minh=30, dil=4); print('icons', len(ps)); assert len(ps) == 5, len(ps)
    C = 128; strip = Image.new('RGBA', (C * 5, C), (0, 0, 0, 0))
    for k, p in enumerate(ps):
        p = tight(p); r = min((C - 8) / p.size[0], (C - 8) / p.size[1]); p = p.resize((round(p.size[0] * r), round(p.size[1] * r)), Image.LANCZOS)
        strip.alpha_composite(p, (k * C + (C - p.size[0]) // 2, (C - p.size[1]) // 2))
    strip.save(O + 'icons.png'); print('icons strip', strip.size)
