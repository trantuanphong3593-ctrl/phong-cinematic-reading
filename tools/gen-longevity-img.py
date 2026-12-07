# Bài 24 (A Longevity Celebration): xử lý ảnh Gemini 7/12/2026 → game/src-longevity/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "Tết Đình Làng") ở /home/claude/lgimg:
#   temple_raw (đình làng ngày Tết, thảm đỏ), feast_raw (nhà ngày Tết: bàn thờ, bàn ăn bên phải),
#   elders_raw (ông, bà ngồi ghế chạm), gifts_raw (cờ đỏ, bó hoa, hộp quà), family_raw (bố, mẹ, con trai, con gái), dishes_raw (4 món) — nền magenta.
import sys, os; sys.path.insert(0, '/home/claude/lgimg')
from lib import *
D = '/home/claude/lgimg/'; O = '/home/claude/longevity/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png', optimize=True); print(name, w, H); return p
def pieces_xy(im, minh=30, dil=3, row=200):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[0].start // row, s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, _, p in sorted(out, key=lambda t: (t[0], t[1]))]
def strip(ims, name, gap=20):   # ghép ngang (ảnh mặc định 1 file cho ô ảnh trong modal)
    H = max(p.size[1] for p in ims); Wd = sum(p.size[0] for p in ims) + gap * (len(ims) - 1); s = Image.new('RGBA', (Wd, H)); x = 0
    for p in ims: s.alpha_composite(p, (x, H - p.size[1])); x += p.size[0] + gap
    s.save(O + name + '.png', optimize=True); print(name, s.size)
for n in ['temple', 'feast']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
if os.path.exists(D + 'elders_raw.png'):
    ps = pieces_xy(keyed_m(D + 'elders_raw.png'), minh=80); assert len(ps) == 2, len(ps)
    a = sv(ps[0], 'grandpa', 150); b = sv(ps[1], 'grandma', 150); strip([a, b], 'elders', 10)
if os.path.exists(D + 'gifts_raw.png'):
    ps = pieces_xy(keyed_m(D + 'gifts_raw.png'), minh=40, dil=4); print('gifts', len(ps)); assert len(ps) == 3
    f = sv(ps[0], 'flag', 150); b = sv(ps[1], 'bouquet', 100); sv(ps[2], 'giftbox', 80); strip([f, b], 'gift', 6)
if os.path.exists(D + 'family_raw.png'):
    im = keyed_m(D + 'family_raw.png'); a = np.array(im); a[-6:, :, 3] = 0   # xoá hàng mép đáy ảnh chụp (vạch sáng nối chân các nhân vật)
    ps = pieces_xy(Image.fromarray(a, 'RGBA'), minh=60); print('family', len(ps)); assert len(ps) == 4
    for i, h in enumerate([150, 146, 112, 104]): sv(ps[i], 'fam%d' % i, h)
if os.path.exists(D + 'dishes_raw.png'):
    ps = pieces_xy(keyed_m(D + 'dishes_raw.png'), minh=30, dil=5); print('dishes', len(ps)); assert len(ps) == 4
    for i in range(4): sv(ps[i], 'dish%d' % i, 60)
