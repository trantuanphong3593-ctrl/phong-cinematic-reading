# Bài 37: cô dâu 3 vẻ mặt (Gemini 24/12, nền xanh dương, vẽ theo ảnh giáo viên gửi) → bride.png (mỉm cười), bride-happy.png, bride-wow.png
# python3 tools/gen-old-bride.py /home/claude/oldimg/bride3_raw.png <thư mục img>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); O = sys.argv[2]; H = 244
R, G, B = a[..., 0], a[..., 1], a[..., 2]; m = B - np.maximum(R, G); al = m < 120
lb, k = nd.label(al, np.ones((3, 3))); sz = nd.sum(al, lb, range(1, k + 1)); ob = nd.find_objects(lb); big = sorted(np.argsort(sz)[::-1][:3], key=lambda i: ob[i][1].start)
near = nd.binary_dilation(~al, iterations=4); B2 = np.where(near, np.minimum(B, np.where(R > G + 22, G + 12, np.maximum(R, G) + 10)), np.minimum(B, np.maximum(R, G) + 24))      # khử ám xanh ở viền và voan
C = np.stack([R, G, B2], -1); hh = max(ob[i][0].stop for i in big) - min(ob[i][0].start for i in big); y0 = max(ob[i][0].stop for i in big) - hh
V = Image.new('RGBA', (560, 250), (214, 170, 180, 255))
for n, i in enumerate(big):
    M = lb == i + 1; xs = np.where(M.any(0))[0]; foot = np.where(M[-90 + ob[i][0].stop:ob[i][0].stop - 20].any(0))[0]; cx = (foot[0] + foot[-1]) / 2; hw = int(max(cx - xs[0], xs[-1] - cx)) + 2       # tâm ảnh = giữa chân váy
    b = (slice(y0, y0 + hh), slice(int(cx) - hw, int(cx) + hw)); q0 = M[b].astype(float); s = H / hh; W = round(2 * hw * s / 2) * 2
    z = lambda t: np.asarray(Image.fromarray(t.astype('float32')).resize((W, H), Image.BOX)); q = z(q0); P = np.stack([z(C[b][..., j] * q0) / np.maximum(q, 1e-3) for j in range(3)], -1)
    im = Image.fromarray(np.dstack([P, np.where(q > .5, 255, 0)]).clip(0, 255).astype('uint8'), 'RGBA'); im.save(f"{O}/{('bride', 'bride-happy', 'bride-wow')[n]}.png", optimize=True); print(im.size); V.alpha_composite(im, (6 + n * 185, 3))
V.resize((1680, 750), 0).save('/tmp/au/br.png')
