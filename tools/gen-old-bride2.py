# Bài 37: cô dâu cắt thẳng từ tranh giáo viên gửi (24/12), giữ nguyên nét vẽ và gương mặt, viền mềm → bride-art.webp
# python3 tools/gen-old-bride2.py <tranh.png> <mặt nạ isnet.png> <ra.webp>      (tranh gốc KHÔNG đưa vào kho vì có tên và ngày cưới)
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
S, M, O = sys.argv[1:4]; H = 720
a = np.asarray(Image.open(S).convert('RGB')).astype(float); m = np.asarray(Image.open(M)).astype(float) / 255; h, w = m.shape
R, G, B = a[..., 0], a[..., 1], a[..., 2]; sat = a.max(-1) - a.min(-1); lum = a.mean(-1); y, x = np.mgrid[:h, :w]
k = np.clip((m - .30) / .5, 0, 1); lb, n = nd.label(k > .3); sz = nd.sum(k > .3, lb, range(1, n + 1)); keep = nd.binary_dilation(lb == np.argmax(sz) + 1, iterations=4); k = k * keep
# bó hoa: cánh và cọng rủ bên phải nằm trên nền giấy kem → lấy theo màu
box = (x > 1090) & (x < 1345) & (y > 975) & (y < 1290); c = box & ((sat > 62) & (R > G + 30) & (lum < 215) | (G > R - 6) & (G > B + 26) | (lum < 120))
c = nd.binary_closing(c, iterations=2); l2, n2 = nd.label(nd.binary_dilation(c, iterations=4)); s2 = nd.sum(c, l2, range(1, n2 + 1)); c &= np.isin(l2, [i + 1 for i, s in enumerate(s2) if s > 300])
from PIL import ImageDraw      # chiếc lá của phông nền còn dính trên mép voan
D = Image.new('L', (w, h)); ImageDraw.Draw(D).polygon([(51 + px * 2.183, 641 + py * 2.182) for px, py in ((232, 366), (290, 366), (293, 386), (263, 403), (230, 400))], fill=1); k = k * (1 - nd.gaussian_filter(np.asarray(D).astype(float), 1))
k = np.maximum(k, nd.gaussian_filter(nd.binary_dilation(c, iterations=1) * 1., 1.1)); 
# voan, đuôi váy ám đỏ / xanh của nền cũ → trắng kem
v = (sat > 30) & ((y > 1480) | (y > 1040) & (x < 900)) | (y > 1900) & (G > R + 1) & (sat > 9); q = (nd.gaussian_filter(v * 1., 4) * .92)[..., None]; a = a * (1 - q) + np.stack([lum * .5 + 124, lum * .5 + 118, lum * .5 + 116], -1).clip(0, 255) * q
ys, xs = np.where(k > .4); b = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); a, k = a[b], k[b]; W = round(k.shape[1] * H / k.shape[0]); print('khung', b, W, H)
z = lambda t: np.asarray(Image.fromarray(t.astype('float32')).resize((W, H), Image.LANCZOS)); p = z(k).clip(0, 1); C = np.stack([z(a[..., j] * k) / np.maximum(p, 2e-2) for j in range(3)], -1).clip(0, 255)
rgb = Image.fromarray(C.astype('uint8')).filter(ImageFilter.UnsharpMask(1.2, 60, 2)); im = Image.fromarray(np.dstack([np.asarray(rgb), (p * 255).astype('uint8')]), 'RGBA'); im.save(O, quality=90, method=6)
V = Image.new('RGBA', (W * 2, H), (236, 190, 196, 255)); V.paste((60, 110, 70, 255), (W, 0, W * 2, H)); V.alpha_composite(im); V.alpha_composite(im, (W, 0)); V.save('/tmp/au/ba.png')
