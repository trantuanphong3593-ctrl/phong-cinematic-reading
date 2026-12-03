#!/usr/bin/env python3
"""Chuẩn bị ảnh Gemini cho game đọc hiểu (canvas 320x180).

Cách dùng:
  python3 prep-gemini.py bg     anh.png  ra.png            # ảnh nền 16:9 -> 320x180, che dấu sao Gemini
  python3 prep-gemini.py sprite anh.png  ra.png [rong=200] # nhân vật/đồ vật nền xanh lá -> PNG trong suốt, cắt sát
  python3 prep-gemini.py cover  nen.png  ra.png [sprite.png] # ảnh bìa menu 856x482 (có thể ghép nhân vật)

Ghi chú:
- Dấu sao Gemini nằm ở góc phải dưới (~5% chiều rộng); ảnh nền được che bằng mảng ảnh ngay bên trái.
- Sprite: chỉ xoá màu đúng với màu nền đo ở góc trên trái và vùng liền nhau lớn, nên màu xanh
  bên trong nhân vật (bản đồ, lá cây, áo xanh) được giữ lại. Nền nên là xanh lá tươi (#00FF00 hoặc gần đó);
  nếu nhân vật mặc đồ xanh lá tươi, vẽ nền magenta (#FF00FF) — script tự đo màu nền nên vẫn chạy.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage


def hide_mark(im):
    """Che dấu sao Gemini góc phải dưới bằng mảng ảnh bên trái."""
    w, h = im.size
    bw, bh = int(w * 0.055), int(h * 0.11)
    x0, y0 = w - bw, h - bh
    im.paste(im.crop((x0 - bw, y0, w - bw, h)), (x0, y0))
    return im


def bg(src, out, size=(320, 180)):
    im = hide_mark(Image.open(src).convert('RGB'))
    w, h = im.size
    r = size[0] / size[1]                       # cắt đúng 16:9 ở giữa
    if w / h > r:
        nw = int(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w / r); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize(size, Image.LANCZOS).save(out, optimize=True)


def key_sprite(src):
    a = np.array(Image.open(src).convert('RGBA')).astype(int)
    h, w = a.shape[:2]
    bgc = np.median(a[10:80, 10:80, :3].reshape(-1, 3), 0)
    d = np.sqrt(((a[..., :3] - bgc) ** 2).sum(-1))
    near = d < 80
    lab, n = ndimage.label(near)
    sizes = ndimage.sum(near, lab, range(1, n + 1))
    mask = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 40])
    mask[int(h * 0.85):, int(w * 0.93):] = True          # dấu sao Gemini
    a[..., 3] = np.where(mask, 0, 255)
    edge = ndimage.binary_dilation(mask, iterations=1) & ~mask
    a[..., 3] = np.where(edge & (d < 140), 120, a[..., 3])  # viền mềm
    ch = int(np.argmax(bgc))                               # khử ám màu nền ở viền
    others = [c for c in range(3) if c != ch]
    spill = edge & (a[..., ch] > a[..., others].max(-1) + 10)
    a[..., ch] = np.where(spill, a[..., others].max(-1), a[..., ch])
    im = Image.fromarray(a.astype('uint8'), 'RGBA')
    al = np.array(im.getchannel('A'))
    cols = np.where((al > 200).sum(0) > 3)[0]; rows = np.where((al > 200).sum(1) > 3)[0]
    return im.crop((int(cols.min()), int(rows.min()), int(cols.max()) + 1, int(rows.max()) + 1))


def sprite(src, out, width=200):
    im = key_sprite(src)
    im.resize((width, round(width * im.size[1] / im.size[0])), Image.LANCZOS).save(out, optimize=True)


def cover(src, out, spr=None):
    c = hide_mark(Image.open(src).convert('RGB')).resize((856, 482), Image.LANCZOS).convert('RGBA')
    if spr:
        t = key_sprite(spr); tw = 300
        t = t.resize((tw, round(tw * t.size[1] / t.size[0])), Image.LANCZOS)
        c.alpha_composite(t, (856 - tw - 86, 482 - t.size[1] - 6))
    c.convert('RGB').save(out, optimize=True)


if __name__ == '__main__':
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    cmd, src, out = sys.argv[1:4]
    if cmd == 'bg': bg(src, out)
    elif cmd == 'sprite': sprite(src, out, int(sys.argv[4]) if len(sys.argv) > 4 else 200)
    elif cmd == 'cover': cover(src, out, sys.argv[4] if len(sys.argv) > 4 else None)
    else: sys.exit(__doc__)
    print('OK', out)
