# Ảnh Gemini (24/12) cho bài 1 "Nam's First Song": 6 nền + 3 tờ nhân vật nền magenta, chụp 1211x676.
# python3 tools/gen-b1-img.py <thư mục ảnh gốc>
import sys, os, colorsys, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = sys.argv[1]; OUT = 'lessons/bai-01/img/'; os.makedirs(OUT, exist_ok=True)
def load(n):
    for e in ('png', 'jpg'):
        p = f'{SRC}/{n}.{e}'
        if os.path.exists(p): return Image.open(p).convert('RGB')
bx = (1074, 544, 1132, 602)
g = np.asarray(load('kids').crop(bx)).astype(float)[..., 1]
a = np.clip((g - np.median(g[-5:])) / 255, 0, .97); a[a < .02] = 0; a[:18, :24] = 0          # góc trên trái dính mũi giày
print('sao', a.max().round(2))
def unstar(im):
    A = np.asarray(im).astype(float); r = A[bx[1]:bx[3], bx[0]:bx[2]]
    A[bx[1]:bx[3], bx[0]:bx[2]] = np.clip((r - 255 * a[..., None]) / (1 - a[..., None]), 0, 255)
    return Image.fromarray(A.round().astype('uint8'))
BG = {}
for n in ('school', 'living', 'backstage', 'hall', 'front', 'newstage'):
    im = unstar(load(n)); w = round(676 * 16 / 9); x = (1211 - w) // 2
    BG[n] = im.crop((x, 0, x + w, 676)); BG[n].resize((640, 360), Image.LANCZOS).save(OUT + n + '.webp', quality=88, method=6)
# lớp khán giả tách khỏi nền hội trường (để nhún theo nhạc, che chân Lan)
A = np.asarray(BG['hall'].resize((640, 360), Image.LANCZOS)).astype(float); yy = np.arange(360)[:, None] * np.ones((1, 640))
m = (A[..., 2] > A[..., 0] - 6) | (A.sum(-1) < 95)
m &= yy > 258; m = nd.binary_closing(nd.binary_opening(m, iterations=1), iterations=2); m = nd.binary_fill_holes(m); m |= yy > 336
lb, k = nd.label(m); sz = nd.sum(m, lb, range(1, k + 1)); m = np.isin(lb, [i + 1 for i, s in enumerate(sz) if s > 120])
al = nd.gaussian_filter(m * 255., .6)
Image.fromarray(np.dstack([A, al]).astype('uint8'), 'RGBA').crop((0, 250, 640, 360)).save(OUT + 'crowd.webp', quality=88, method=6)

def key(im):
    A = np.asarray(im).astype(float); m = np.minimum(A[..., 0], A[..., 2]) - A[..., 1]; al = m < 105
    al[562:, :] = False; sb = al[544:562, 1095:1132]; sb &= A[544:562, 1095:1132].sum(-1) < 480
    lb, k = nd.label(al, np.ones((3, 3))); sz = nd.sum(al, lb, range(1, k + 1)); al = np.isin(lb, [i + 1 for i, s in enumerate(sz) if s > 200])
    sp = np.clip(m - 12, 0, None) * (m > 12); A[..., 0] -= sp * .9; A[..., 2] -= sp * .9
    return np.dstack([np.clip(A, 0, 255), al * 255.])
def bluer(C):           # áo xanh nhạt -> xanh dương rõ (đúng câu "a blue shirt")
    R, G, B = C[..., 0], C[..., 1], C[..., 2]; L = C[..., :3].mean(-1)
    m = (B > R + 14) & (B >= G) & (L > 105); m[:int(len(m) * .3)] = False; m[int(len(m) * .62):] = False
    k = np.clip((L - 90) / 150, 0, 1)[..., None]; T = np.array([28, 74, 168]) * (1 - k) + np.array([92, 158, 246]) * k
    C[..., :3] = np.where(m[..., None], T, C[..., :3])
def cut(K, x0, x1, name, blue=False):
    C = K[:, x0:x1].copy(); ys, xs = np.where(C[..., 3] > 0); C = C[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    if blue: bluer(C)
    H, W = C.shape[:2]; s = 200 / 424; size = (round(W * s), round(H * s)); q = C[..., 3:] / 255; C[..., :3] *= q
    D = np.dstack([np.asarray(Image.fromarray(C[..., i].astype('float32')).resize(size, Image.BOX)) for i in range(4)]); al = D[..., 3:] / 255
    D[..., :3] = np.where(al > 0, D[..., :3] / np.maximum(al, 1e-3), 0)
    D[..., 3] = np.clip((D[..., 3] - 60) * 1.6, 0, 255)
    im = Image.fromarray(np.clip(D, 0, 255).astype('uint8'), 'RGBA'); im.save(OUT + name + '.png', optimize=True); print(name, im.size); return im
C5 = [(30, 285), (290, 490), (500, 715), (720, 940), (945, 1190)]
S = {}
for f, names in (('nam', 'nam-wave nam-sheet nam-nervous nam-blank nam-sing'), ('mix', 'nam-flowers nam-mic brother lan-clap lan-sing'), ('kids', 'kid-cap kid-glasses lan kid-pink kid-longhair')):
    K = key(load(f))
    for (x0, x1), n in zip(C5, names.split()): S[n] = cut(K, x0, x1, n, n.startswith('lan') or n == 'kid-longhair')
sheet = Image.new('RGBA', (15 * 130, 215), (90, 130, 90, 255))
for i, im in enumerate(S.values()): sheet.alpha_composite(im, (i * 130 + 3, 210 - im.height))
sheet.save('/tmp/au/b1sheet.png'); c = Image.open(OUT + 'crowd.webp'); z = Image.new('RGBA', c.size, (0, 200, 0, 255)); z.alpha_composite(c); z.save('/tmp/au/crowd.png')
