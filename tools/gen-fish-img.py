# Bài 18 (England & Fish and Chips): xử lý ảnh Gemini 7/12/2026 → game/src-fish/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "English Countryside Pixel-Art") ở /home/claude/fcimg:
#   england_raw (đồi nước Anh, xa xa Luân Đôn + tháp đồng hồ), shop_raw (tiệm fish & chips 1860s, bảng hiệu trống),
#   kitchen_raw (bếp: chảo dầu bên trái, quầy gỗ trống bên phải); đoạn chat "Pixel Art Sprites": items_raw (đĩa, khay trà, cá sống/chín, 4 topping — nền magenta), sheep_raw (2 con cừu).
import sys, os; sys.path.insert(0, '/home/claude/fcimg')
from lib import *
D = '/home/claude/fcimg/'; O = '/home/claude/fish/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p.resize((w, H), Image.LANCZOS).save(O + name + '.png', optimize=True); print(name, w, H)
def pieces_xy(im, minh=20, dil=6, row=200):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[0].start // row, s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, _, p in sorted(out, key=lambda t: (t[0], t[1]))]
for n in ['england', 'shop', 'kitchen']:
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
if os.path.exists(D + 'items_raw.png'):
    unstar(D + 'items_raw.png', D + 'items_fix.png', th=25)
    ps = pieces_xy(keyed_m(D + 'items_fix.png'))
    print(len(ps))
    names = [('plate', 110), ('tea', 110), ('fishraw', 50), ('fishgold', 50), ('peas', 60), ('vinegar', 90), ('lemon', 40), ('ketchup', 90)]
    assert len(ps) == len(names)
    for p, (nm, h) in zip(ps, names): sv(p, nm, h)
if os.path.exists(D + 'sheep_raw.png'):
    unstar(D + 'sheep_raw.png', D + 'sheep_fix.png', th=25)
    ps = pieces_xy(keyed_m(D + 'sheep_fix.png'), minh=40)
    sv(ps[0], 'sheep1', 80); sv(ps[1], 'sheep2', 80)   # trái: cúi gặm cỏ quay phải; phải: ngẩng đầu quay trái
