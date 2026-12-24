# Thầy giáo đi ngang, 6 khung nét gấp đôi (132x188 mỗi ô), quay trái, khớp bản 1x cũ. Dáng lấy từ tờ 8 dáng nhìn ngang của giáo viên (nền magenta).
# python3 walk2x.py <tờ 8 dáng.png> <bản 1x cũ.png>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); old = np.asarray(Image.open(sys.argv[2]).convert('RGBA')).astype(float); H = a.shape[0]
m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; al = m < 110; lb, k = nd.label(al, np.ones((3, 3))); sz = nd.sum(al, lb, range(1, k + 1)); ob = nd.find_objects(lb)
big = sorted(np.argsort(sz)[::-1][:8], key=lambda i: (ob[i][0].start > H / 2, ob[i][1].start)); rgb = a.copy(); sp = np.clip(m, 0, None) * nd.binary_dilation(~al, iterations=10); rgb[..., 0] -= sp; rgb[..., 2] -= sp
sheet = np.zeros((188, 132 * 6, 4)); X, Y = [], []
for c, n in enumerate((0, 1, 5, 6, 7, 4)):
    i = big[n]; y, x = ob[i]; near = [j for j in range(k) if sz[j] > 25 and ob[j][0].start >= y.start and ob[j][0].stop <= y.stop and ob[j][1].start >= x.start - 25 and ob[j][1].stop <= x.stop + 25]   # gọng kính phía xa là mảnh rời
    f = np.isin(lb, [j + 1 for j in near]); xs = np.where(f.any(0))[0]; b = (y, slice(xs[0], xs[-1] + 1)); M = f[b][:, ::-1].astype(float); P = rgb[b][:, ::-1] * M[..., None]
    o = old[:, c * 66:(c + 1) * 66]; ys, xs = np.where(o[..., 3] > 120); x0, y0, w, h = xs.min() * 2, ys.min() * 2, (xs.max() - xs.min() + 1) * 2, (ys.max() - ys.min() + 1) * 2
    z = lambda t: np.asarray(Image.fromarray(t.astype('float32')).resize((w, h), Image.BOX)); q = z(M); C = np.stack([z(P[..., j]) / np.maximum(q, 1e-3) for j in range(3)], -1)
    cell = sheet[:, c * 132:(c + 1) * 132]; cell[y0:y0 + h, x0:x0 + w, :3] = C; cell[y0:y0 + h, x0:x0 + w, 3] = np.where(q > .5, 255, 0)
    s = cell[::2, ::2]; ok = nd.binary_erosion((s[..., 3] > 0) & (o[..., 3] > 120)); X.append(s[ok][:, :3]); Y.append(o[ok][:, :3])
X, Y = np.concatenate(X), np.concatenate(Y); D = np.c_[X, np.ones(len(X))]; T = np.linalg.lstsq(D, Y, rcond=None)[0]; print('chỉnh màu theo bản cũ (khớp áo thầy đứng):', T.round(2).tolist())
p = sheet[..., :3].reshape(-1, 3); sheet[..., :3] = (np.c_[p, np.ones(len(p))] @ T).reshape(sheet.shape[0], -1, 3); sheet[sheet[..., 3] == 0] = 0
Image.fromarray(sheet.clip(0, 255).astype('uint8'), 'RGBA').save('src/topics/past/teacher-walk.png', optimize=True)
