# Tranh minh hoạ thẻ bài giảng + đồ vật cảnh truyện (30/12/2026, vẽ bằng Gemini, tờ gốc raw8/). python3 img8.py
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as nd
P = [(12, 12, 599, 333), (612, 12, 1199, 333), (12, 347, 599, 669), (612, 347, 1199, 669)]   # 4 ô trong tờ 1211x681
def pic(sheet, i, out, w=560, box=None):
    a = Image.open(f'raw8/{sheet}.jpg').convert('RGB').crop(P[i]); a = a.crop(box) if box else a; W, H = a.size; h = W * 9 / 16
    if h < H: a = a.crop((0, round((H - h) / 2), W, round((H + h) / 2)))
    else: k = H * 16 / 9; a = a.crop((round((W - k) / 2), 0, round((W + k) / 2), H))
    a.resize((w, w * 9 // 16), Image.LANCZOS).save(f'src/topics/{out}.webp', quality=82, method=6)
for t in ('past', 'present', 'perfect', 'gates', 'cond', 'wish'):
    for i in range(4): pic(t, i, f'{t}/p{i + 1}')
for i in range(4): pic('prepB', i, f'prep/p{i + 1}')
for i, k in enumerate(('at', 'on', 'in')): pic('prepA', i, f'prep/m{k}', 420)
for k, b in (('at', (206, 30, 404, 228)), ('on', (838, 38, 998, 198)), ('in', (190, 380, 420, 610))): a = Image.open('raw8/prepA.jpg').convert('RGB').crop(b); a.resize((132, 132), Image.LANCZOS).save(f'src/topics/prep/s{k}.webp', quality=84, method=6)   # hình nhỏ vuông
pic('prepA', 3, 'prep/tet', box=(0, 0, 560, 322))
for i in range(4): pic('road', i, f'road/p{i + 1}')
a = Image.open('raw8/way.jpg').convert('RGB').crop((0, 300, 1211, 681)); a.resize((840, 264), Image.LANCZOS).save('src/topics/road/way.webp', quality=82, method=6)
# đồ vật nền hồng: tách nền, khử ám hồng, cắt sát
def key(s):
    a = np.array(Image.open(f'raw8/{s}.jpg').convert('RGB').crop((0, 0, 1211, 680))).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = np.minimum(r, b) - g > 105; fg = ~bg; fg = nd.binary_erosion(fg, iterations=1); near = nd.binary_dilation(~fg, iterations=3); sp = near & (np.minimum(r, b) - g > 8); m = np.minimum(r, b) - g
    a[..., 0] = np.where(sp, r - m * .85, r); a[..., 2] = np.where(sp, b - m * .85, b); return np.dstack([a.clip(0, 255), fg * 255]).astype(np.uint8)
def cut(A, box, name, w):
    c = A[box[1]:box[3], box[0]:box[2]].copy(); lab, n = nd.label(c[..., 3] > 0); sz = nd.sum(c[..., 3] > 0, lab, range(1, n + 1)); c[..., 3] = np.where(np.isin(lab, [i + 1 for i, q in enumerate(sz) if q > 60]), c[..., 3], 0)
    ys, xs = np.where(c[..., 3] > 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; f = c[..., :3].astype(float) * (c[..., 3:] / 255); im = Image.fromarray(np.dstack([f, c[..., 3]]).astype(np.uint8), 'RGBA')
    h = round(w * im.height / im.width); im = im.resize((w, h), Image.LANCZOS); q = np.array(im).astype(float); al = q[..., 3:] / 255; q[..., :3] = np.where(al > 0, q[..., :3] / np.maximum(al, .01), 0); im = Image.fromarray(q.clip(0, 255).astype(np.uint8), 'RGBA')
    im.quantize(128, method=Image.Quantize.FASTOCTREE).save(f'src/img/obj/{name}.png', optimize=True); print(name, im.size)
A, B = key('obj1'), key('obj2')
for box, n, w in (((20, 120, 290, 250), 'key', 80), ((330, 50, 580, 320), 'chest-open', 108), ((630, 80, 880, 300), 'chest', 108), ((910, 100, 1211, 280), 'bridge', 172), ((0, 400, 150, 600), 'wing', 92), ((320, 400, 590, 630), 'map', 92), ((610, 400, 905, 630), 'museum', 68), ((915, 420, 1205, 610), 'bike', 88)): cut(A, box, n, w)
for box, n, w in (((30, 60, 275, 310), 'cup', 48), ((310, 130, 600, 250), 'puddle', 120), ((940, 50, 1180, 310), 'basket', 84), ((10, 410, 292, 612), 'card', 292), ((329, 427, 579, 579), 'sign', 256), ((955, 420, 1058, 630), 'shoe', 24)): cut(B, box, n, w)
