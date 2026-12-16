# Bài 41 (Cozy Room Colours, lớp 6 · Revision Unit 1–5): ảnh → /home/claude/colours/src/img/
# Ảnh gốc /home/claude/climg:
#   rooms1_raw (phòng ăn cam | phòng ngủ xanh), rooms2_raw (phòng học vàng | phòng khách hồng): nền Gemini chụp 800x447 → 640x360 webp, che dấu sao.
#   cans_raw: Canva MAHd5B9e_Tg (4 thùng sơn cam / xanh / vàng / hồng, nền xanh lá) → dải 4 ô bằng nhau, canh đáy.
#   painter_raw: Canva MAHd5Ok8Dvc (cô họa sĩ áo yếm trắng, mũ đỏ, nền xanh lá) → cắt sát.
import os, numpy as np, cv2
from PIL import Image
from scipy import ndimage
D = '/home/claude/climg/'; O = '/home/claude/colours/src/img/'; os.makedirs(O, exist_ok=True)
def unstar2(src, dst, th=30):
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
for n in ['rooms1', 'rooms2']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6); print(n, 'webp')
def keyed(n, tol=110):
    a = np.array(Image.open(D + n + '_raw.png').convert('RGB')).astype(int)
    bg = a[2, 2]; near = np.abs(a - bg).sum(2) < tol
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge)); sizes = ndimage.sum(near, lab, range(k + 1))
    mask |= np.isin(lab, [i for i in range(1, k + 1) if sizes[i] >= 6])
    green = (a[..., 1] > 150) & (a[..., 1] - a[..., 0] > 60) & (a[..., 1] - a[..., 2] > 60)
    mask |= ndimage.binary_dilation(mask, iterations=1) & green
    al = ~mask; lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1))
    al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 20])
    for _ in range(2):   # bỏ viền xanh lá
        ed = al & ~ndimage.binary_erosion(al)
        al &= ~(ed & (a[..., 1] - a[..., 0] > 20) & (a[..., 1] - a[..., 2] > 20))
    return np.dstack([a.astype(np.uint8), (al * 255).astype(np.uint8)]), al
if os.path.exists(D + 'cans_raw.png'):
    a, al = keyed('cans'); col = al.sum(0) > 0; segs = []; x = 0
    while x < len(col):
        if col[x]:
            x0 = x
            while x < len(col) and col[x]: x += 1
            segs.append((x0, x))
        x += 1
    segs = [t for t in segs if t[1] - t[0] >= 8]; assert len(segs) == 4, segs
    objs = []
    for x0, x1 in segs:
        ys = np.where(al[:, x0:x1].any(1))[0]; objs.append(Image.fromarray(a[ys.min():ys.max() + 1, x0:x1], 'RGBA'))
    cw = max(p.size[0] for p in objs) + 4; ch = max(p.size[1] for p in objs) + 2
    out = Image.new('RGBA', (cw * 4, ch), (0, 0, 0, 0))
    for i, p in enumerate(objs): out.alpha_composite(p, (i * cw + (cw - p.size[0]) // 2, ch - p.size[1] - 1))
    out.save(O + 'cans.png'); print('cans', out.size)
if os.path.exists(D + 'painter_raw.png'):
    a, al = keyed('painter'); ys, xs = np.where(al)
    Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA').save(O + 'painter.png'); print('painter', xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)
