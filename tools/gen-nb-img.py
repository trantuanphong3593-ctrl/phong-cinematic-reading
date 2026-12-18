# Bài 12 (Khang's Blog) + bài 15 (Good Neighbourhood Rules), lớp 6 — nâng cấp ảnh 18/12/2026.
# Nền Gemini (đoạn chat "SNES Science Centre", chụp 800x447) → 640x360 webp, che dấu sao. Sprite Canva (~200 px) nền tím hồng → xoá nền, cắt sát.
#   /home/claude/blimg: beach_raw, city_raw (Gemini); khang_raw (Canva MAHeE2quCmU, giữ nền xanh nhạt), market_raw (Canva MAHeE1Ciwbs)  → /home/claude/blog/src/img
#   /home/claude/rlimg: day_raw, night_raw (Gemini); bin_raw (Canva MAHeEymeTBA), scooter_raw (Canva MAHeE_NkbkY)                       → /home/claude/rules/src/img
import os, numpy as np, cv2
from PIL import Image
from scipy import ndimage
def unstar2(src, th=30):
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    return Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1])
def keyed(src):
    a = np.array(Image.open(src).convert('RGB')).astype(int)
    bg = a[2, 2]; near = np.abs(a - bg).sum(2) < 110
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge)); sz = ndimage.sum(near, lab, range(k + 1)); mask |= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 6])
    al = ~mask; lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1)); al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 20])
    for _ in range(2):
        ed = al & ~ndimage.binary_erosion(al); al &= ~(ed & (a[..., 0] - a[..., 1] > 25) & (a[..., 2] - a[..., 1] > 25))
    ys, xs = np.where(al)
    return Image.fromarray(np.dstack([a.astype(np.uint8), (al * 255).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')
for D, O, bgs, sps, keep in [('/home/claude/blimg/', '/home/claude/blog/src/img/', ['beach', 'city'], ['market'], ['khang']),
                             ('/home/claude/rlimg/', '/home/claude/rules/src/img/', ['day', 'night'], ['bin', 'scooter'], [])]:
    os.makedirs(O, exist_ok=True)
    for n in bgs:
        if os.path.exists(D + n + '_raw.png'): unstar2(D + n + '_raw.png').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6); print(n)
    for n in sps:
        if os.path.exists(D + n + '_raw.png'): im = keyed(D + n + '_raw.png'); im.save(O + n + '.png'); print(n, im.size)
    for n in keep:
        if os.path.exists(D + n + '_raw.png'): Image.open(D + n + '_raw.png').convert('RGB').save(O + n + '.png'); print(n)
