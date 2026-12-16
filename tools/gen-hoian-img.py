# Bài 11 (Lost in Hoi An, lớp 6): ảnh → /home/claude/hoian/src/img/
# Ảnh gốc /home/claude/haimg:
#   street_raw, tanky_raw: nền Gemini (đoạn chat "SNES Science Centre"), chụp 800x447 → 640x360 webp, che dấu sao Gemini.
#   boys_raw: Canva MAHd5DZA7Cg (3 bạn, nền tím hồng) → xoá nền, cắt sát → boys.png.
#   girl_raw: Canva MAHd5BnKTTU (cô gái chỉ đường, nền xanh đậm) → girl.png (giữ nền).
import os, numpy as np, cv2
from PIL import Image
from scipy import ndimage
D = '/home/claude/haimg/'; O = '/home/claude/hoian/src/img/'; os.makedirs(O, exist_ok=True)
def unstar2(src, dst, th=30):
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
for n in ['street', 'tanky']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6); print(n, 'webp')
if os.path.exists(D + 'boys_raw.png'):
    a = np.array(Image.open(D + 'boys_raw.png').convert('RGB')).astype(int)
    bg = a[2, 2]; near = np.abs(a - bg).sum(2) < 90
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge)); sizes = ndimage.sum(near, lab, range(k + 1))
    mask |= np.isin(lab, [i for i in range(1, k + 1) if sizes[i] >= 6])
    pink = (a[..., 0] > 150) & (a[..., 2] > 170) & (a[..., 1] < 140)
    mask |= ndimage.binary_dilation(mask, iterations=1) & pink
    al = ~mask; lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1))
    al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 20])
    edge = al & ~ndimage.binary_erosion(al, iterations=1)
    al &= ~(edge & (a[..., 0] - a[..., 1] > 25) & (a[..., 2] - a[..., 1] > 25))   # bỏ viền tím hồng
    ys, xs = np.where(al); out = np.dstack([a.astype(np.uint8), (al * 255).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(out, 'RGBA').save(O + 'boys.png'); print('boys', out.shape)
if os.path.exists(D + 'girl_raw.png'):
    Image.open(D + 'girl_raw.png').convert('RGB').save(O + 'girl.png'); print('girl')
