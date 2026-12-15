# Bài 40 (Phu Quoc Island, lớp 7 · Revision Unit 1–5): xử lý ảnh → game/src-phuquoc/img/
# Ảnh gốc ở /home/claude/pqimg:
#   beach_raw, market_raw: ảnh nền Gemini (đoạn chat "SNES Science Centre"), chụp 800x447 → 640x360 webp, che dấu sao Gemini.
#   gear_raw (kính lặn + chân vịt, bình nước, biển báo sứa), food_raw (mâm hải sản, quà lưu niệm): Canva 200x100 nền tím hồng
#   → xoá nền, tách 3 món / 2 món theo vùng liền nhau (trái → phải), ghép lại thành dải 3 ô bằng nhau (canh đáy / canh giữa).
import sys, os; sys.path.insert(0, '/home/claude/pqimg')
from lib import *
D = '/home/claude/pqimg/'; O = '/home/claude/phuquoc/src/img/'
os.makedirs(O, exist_ok=True)
def unstar2(src, dst, th=30):     # dấu sao Gemini ở góc phải dưới (ảnh chụp 800x447)
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
for n in ['beach', 'market']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
def keyed(n, tol=90):
    a = np.array(Image.open(D + n + '_raw.png').convert('RGB')).astype(int)
    bg = a[2, 2]; near = np.abs(a - bg).sum(2) < tol
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge))
    sizes = ndimage.sum(near, lab, range(k + 1)); mask |= np.isin(lab, [i for i in range(1, k + 1) if sizes[i] >= 6])
    pink = (a[..., 0] > 150) & (a[..., 2] > 200) & (a[..., 1] < 140)
    mask |= ndimage.binary_dilation(mask, iterations=1) & pink
    return np.dstack([a.astype(np.uint8), np.where(mask, 0, 255).astype(np.uint8)])
def strip(n, bottom, count=3):
    a = keyed(n); al = a[..., 3] > 0
    lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1))
    al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 20])            # bỏ chấm lẻ
    a[..., 3] = np.where(al, a[..., 3], 0)
    col = al.sum(0) > 0; segs = []; x = 0                                     # tách theo cột trống
    while x < len(col):
        if col[x]:
            x0 = x
            while x < len(col) and col[x]: x += 1
            segs.append((x0, x))
        x += 1
    segs = [t for t in segs if t[1] - t[0] >= 8]; objs = []
    for x0, x1 in segs:
        ys = np.where(al[:, x0:x1].any(1))[0]; objs.append((x0, Image.fromarray(a[ys.min():ys.max() + 1, x0:x1], 'RGBA')))
    objs = [p for _, p in sorted(objs, key=lambda t: t[0])]; assert len(objs) == count, (n, len(objs))
    cw = max(p.size[0] for p in objs) + 4; ch = max(p.size[1] for p in objs) + 2
    out = Image.new('RGBA', (cw * count, ch), (0, 0, 0, 0))
    for i, p in enumerate(objs): out.alpha_composite(p, (i * cw + (cw - p.size[0]) // 2, ch - p.size[1] - 1 if bottom else (ch - p.size[1]) // 2))
    out.save(O + n + '.png'); print(n, out.size, [p.size for p in objs])
if os.path.exists(D + 'gear_raw.png'): strip('gear', True)
if os.path.exists(D + 'food_raw.png'): strip('food', True, 2)
