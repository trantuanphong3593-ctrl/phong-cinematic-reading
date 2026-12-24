# Ảnh Gemini của giáo viên (24/12) cho cảnh lặn bài 40: 3 nền, tờ 6 sinh vật, tờ 3 dáng người lặn (nền magenta)
# python3 gen-lan-img.py reef.png grass.png arch.png life.png diver.png
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
P = sys.argv[1:6]; OUT = 'src/img/'
def load(p): return Image.open(p).convert('RGB')
im = [load(p) for p in P]; W0 = im[3].width; S = W0 / 2576
bx = [int(v * S) for v in (2405, 1280, 2535, 1405)]
# độ trong của dấu sao đo trên nền magenta (kênh G = 0) → gỡ ngược chính xác khỏi 3 nền
st = np.asarray(im[4].crop(bx)).astype(float); a = np.clip((st[..., 1] - np.median(st[:6, :, 1])) / 255, 0, .97); a[a < .02] = 0
print('sao: độ đậm tối đa', a.max().round(2))
for n, i in (('reef', 0), ('grass', 1), ('arch', 2)):
    A = np.asarray(im[i]).astype(float); r = A[bx[1]:bx[3], bx[0]:bx[2]]
    A[bx[1]:bx[3], bx[0]:bx[2]] = np.clip((r - 255 * a[..., None]) / (1 - a[..., None]), 0, 255)
    Image.fromarray(A.round().astype('uint8')).resize((704, 396), Image.LANCZOS).save(OUT + f'lan-{n}.webp', quality=88, method=6)
def key(img):
    A = np.asarray(img).astype(float); m = np.minimum(A[..., 0], A[..., 2]) - A[..., 1]; al = m < 105
    lb, k = nd.label(al, np.ones((3, 3))); sz = nd.sum(al, lb, range(1, k + 1)); al = np.isin(lb, [i + 1 for i, s in enumerate(sz) if s > 300 * S * S])
    sp = np.clip(m - 12, 0, None); A[..., 0] -= sp * .9; A[..., 2] -= sp * .9
    return np.dstack([np.clip(A, 0, 255), al * 255.])
def cut(K, box, size):
    x0, y0, x1, y1 = [int(v * S) for v in box]; C = K[y0:y1, x0:x1].copy(); q = C[..., 3:] / 255
    C[..., :3] *= q; I = [Image.fromarray(C[..., i].astype('float32')).resize(size, Image.BOX if size[0] < (x1 - x0) else Image.NEAREST) for i in range(4)]
    D = np.dstack([np.asarray(i) for i in I]); al = D[..., 3:] / 255; D[..., :3] = np.where(al > 0, D[..., :3] / np.maximum(al, 1e-3), 0); D[..., 3] = np.where(D[..., 3] > 110, 255, 0)
    return Image.fromarray(np.clip(D, 0, 255).astype('uint8'), 'RGBA')
K = key(im[3]); K[int(1280 * S):, int(2405 * S):, 3] = 0
cells = [(0, 100, 860, 700, 64), (860, 100, 1720, 700, 72), (1720, 100, 2576, 700, 60), (0, 800, 860, 1400, 116), (860, 800, 1760, 1400, 116), (1760, 800, 2560, 1400, 112)]
parts = []
for x0, y0, x1, y1, h in cells:
    al = K[int(y0 * S):int(y1 * S), int(x0 * S):int(x1 * S), 3] > 0; ys, xs = np.where(al); b = (x0 + xs.min() / S, y0 + ys.min() / S, x0 + (xs.max() + 1) / S, y0 + (ys.max() + 1) / S)
    parts.append(cut(K, b, (round(h * (b[2] - b[0]) / (b[3] - b[1])), h)))
w = sum(p.width + 2 for p in parts); sheet = Image.new('RGBA', (w, 116)); x = 0; box = []
for p in parts: sheet.paste(p, (x, 0)); box.append([x, p.width, p.height]); x += p.width + 2
sheet.save(OUT + 'lan-life.webp', lossless=True, method=6); print('LIFE_BOX', box)
K = key(im[4]); K[int(1200 * S):, :, 3] = 0
d = Image.new('RGBA', (3 * 230, 140))   # 3 dáng cùng tỉ lệ, đầu ở cùng một chỗ
for i, (dx, dy) in enumerate(((0, 0), (830, 0), (1630, -35))): d.paste(cut(K, (70 + dx, 485 + dy, 890 + dx, 984 + dy), (230, 140)), (i * 230, 0))
d.save(OUT + 'lan-diver.webp', lossless=True, method=6)
