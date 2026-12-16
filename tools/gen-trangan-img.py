# Bài 17 (Trang An School Trip): xử lý ảnh Gemini 13/12/2026 → game/src-trangan/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "SNES Science Centre") ở /home/claude/taimg (chụp 800x447):
#   trangan_raw (non nước Tràng An), cave_raw (hang nước tối), boat_raw (thuyền: cô chèo + 2 học sinh, nền magenta), phone_raw (điện thoại, nền magenta).
import sys, os; sys.path.insert(0, '/home/claude/taimg')
from lib import *
D = '/home/claude/taimg/'; O = '/home/claude/trangan/src/img/'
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
for n in ['trangan', 'cave']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
for n, H in [('boat', 220), ('phone', 240)]:
    if not os.path.exists(D + n + '_raw.png'): continue
    ps = pieces_x(keyed(n)); print(n, len(ps)); sv(max(ps, key=lambda p: p.size[0] * p.size[1]), n, H)

# 16/12: biểu tượng phim trường (Canva MAHd5EgdKoU, nền tím hồng): bảng clapper, máy quay, đảo vách đá đầu lâu → dải 3 ô film.png (canh đáy)
if os.path.exists(D + 'film_raw.png'):
    import numpy as _np
    from PIL import Image as _I
    from scipy import ndimage as _nd
    a = _np.array(_I.open(D + 'film_raw.png').convert('RGB')).astype(int); bg = a[2, 2]; near = _np.abs(a - bg).sum(2) < 110
    lab, k = _nd.label(near); edge = set(_np.unique(_np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = _np.isin(lab, list(edge)); sz = _nd.sum(near, lab, range(k + 1)); mask |= _np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 6])
    al = ~mask; lab, k = _nd.label(al); sz = _nd.sum(al, lab, range(k + 1)); al &= _np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 20])
    for _ in range(2):
        ed = al & ~_nd.binary_erosion(al); al &= ~(ed & (a[..., 0] - a[..., 1] > 25) & (a[..., 2] - a[..., 1] > 25))
    rgba = _np.dstack([a.astype(_np.uint8), (al * 255).astype(_np.uint8)])
    col = al.sum(0) > 0; segs = []; x = 0
    while x < len(col):
        if col[x]:
            x0 = x
            while x < len(col) and col[x]: x += 1
            segs.append((x0, x))
        x += 1
    segs = [t for t in segs if t[1] - t[0] >= 8]; assert len(segs) == 3, segs
    objs = []
    for x0, x1 in segs:
        ys = _np.where(al[:, x0:x1].any(1))[0]; objs.append(_I.fromarray(rgba[ys.min():ys.max() + 1, x0:x1], 'RGBA'))
    cw = max(p.size[0] for p in objs) + 4; ch = max(p.size[1] for p in objs) + 2
    out = _I.new('RGBA', (cw * 3, ch), (0, 0, 0, 0))
    for i, p in enumerate(objs): out.alpha_composite(p, (i * cw + (cw - p.size[0]) // 2, ch - p.size[1] - 1))
    out.save(O + 'film.png'); print('film', out.size)
