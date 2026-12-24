# Cắt lại các tờ nhân vật Gemini (nền xanh lá, 2688 px) nét gấp đôi, khớp đúng khung và vị trí của bản 1x đang dùng.
# python3 cut2x.py <thư mục bản 1x> <thư mục ảnh gốc>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
OLD, SRC = sys.argv[1:3]; K = 2
JOBS = [('hero', '0794d803', 4, 'src/img/hero.png'), ('wish-leo', '680ebc58', 3, 'src/topics/wish/leo.png'), ('perfect-leo', '28263462', 3, 'src/topics/perfect/leo.png'),
        ('past-leo', '55b3d674', 3, 'src/topics/past/leo.png'), ('present-leo', 'b3d2d9ed', 3, 'src/topics/present/leo.png'), ('cond-leo', 'b682f00f', 3, 'src/topics/cond/leo.png'), ('gates-leo', '3c56f6a6', 3, 'src/topics/gates/leo.png'),
        ('rusty', '3417e456', 3, 'src/topics/past/rusty.png'), ('teacher', 'addb7c8e', 3, 'src/topics/past/teacher.png'), ('guests', '714e224c', 4, 'src/topics/present/guests.png')]
bb = lambda m: (np.where(m.any(0))[0][[0, -1]], np.where(m.any(1))[0][[0, -1]])
view = []
for name, f, n, out in JOBS:
    a = np.array(Image.open(f'{SRC}/{f}-image.png').convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = 1 - np.clip((g - np.maximum(r, b) - 25) / 50, 0, 1); al[int(1330 * a.shape[1] / 2688):, int(2480 * a.shape[1] / 2688):] = 0; g2 = np.minimum(g, np.maximum(r, b))
    lb, k = nd.label(al > .5, np.ones((3, 3))); sz = nd.sum(al > .5, lb, range(1, k + 1)); ob = nd.find_objects(lb)
    big = sorted(np.argsort(sz)[-n:], key=lambda i: ob[i][1].start); own = {i: [i] for i in big}
    for i in range(k):
        if i in own or sz[i] < 60: continue
        c = (ob[i][1].start + ob[i][1].stop) / 2; j = min(big, key=lambda q: max(ob[q][1].start - c, c - ob[q][1].stop, 0)); own[j].append(i)
    old = np.array(Image.open(f'{OLD}/{name}.png').convert('RGBA'))[..., 3] > 120; H, W = old.shape[0], old.shape[1] // n
    M = [np.isin(lb, [i + 1 for i in own[j]]) for j in big]; B = [bb(m) for m in M]; O = [bb(old[:, i * W:(i + 1) * W]) for i in range(n)]
    s = np.median([(o[1][1] - o[1][0] + 1) / (q[1][1] - q[1][0] + 1) for o, q in zip(O, B)]); sheet = Image.new('RGBA', (W * n * K, H * K))
    for i in range(n):
        (x0, x1), (y0, y1) = B[i]; (u0, u1), (v0, v1) = O[i]
        cw, ch = W / s, H / s; bx = x1 + 1 - (u1 + 1) / s if u0 == 0 and u1 < W - 1 else x0 - u0 / s; by = y1 + 1 - (v1 + 1) / s     # khung ô trên ảnh gốc
        X = np.arange(round(bx), round(bx + cw)); Y = np.arange(round(by), round(by + ch)); ok = (Y[:, None] >= 0) & (Y[:, None] < a.shape[0]) & (X >= 0) & (X < a.shape[1])
        yy, xx = np.clip(Y, 0, a.shape[0] - 1), np.clip(X, 0, a.shape[1] - 1); m = nd.binary_dilation(M[i], iterations=2)[np.ix_(yy, xx)] & ok
        A = al[np.ix_(yy, xx)] * m; P = np.stack([r, g2, b], -1)[np.ix_(yy, xx)] * A[..., None]
        z = lambda t: np.array(Image.fromarray(t.astype('float32')).resize((W * K, H * K), Image.BOX)); q = z(A)
        c3 = np.stack([z(P[..., j]) / np.maximum(q, 1e-3) for j in range(3)], -1).clip(0, 255)
        sheet.paste(Image.fromarray(np.dstack([c3, np.where(q > .5, 255, 0)]).astype('uint8')), (i * W * K, 0))
    sheet.save(out, optimize=True); new = np.array(sheet)[::2, ::2, 3] > 120; print(name, sheet.size, 'khớp bản cũ %.3f' % ((new & old).sum() / (new | old).sum()))
    view.append(sheet)
V = Image.new('RGBA', (1500, 1000), (70, 90, 150, 255)); x = y = 0
for v in view:
    if x + v.width > 1500: x = 0; y += 196
    V.alpha_composite(v, (x, y)); x += v.width + 10
V.save('/tmp/au/g2x.png')
