# Bài 32 (Ba Vi Camping Trip): xử lý ảnh Gemini 5/12/2026 → game/src-bavi/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/bvimg:
#   day0_raw (khu cắm trại ban ngày, đoạn chat "Ba Vi Pixel Art"; đoạn chat kẹt nên đường nhựa ở đáy thêm bằng tools/bavi-road.py → day_raw),
#   night_raw (đêm lửa trại + Đền Thượng), obj_raw (xe khách + 3 món đặc sản + mâm), kids_raw (4 bạn đi bộ / 4 bạn nhảy múa) — đoạn chat "Ba Vi Campsite".
import sys, subprocess; sys.path.insert(0, '/home/claude/bvimg')
from lib import *
D = '/home/claude/bvimg/'; O = '/home/claude/bavi/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p.resize((w, H), Image.LANCZOS).save(O + name + '.png', optimize=True); print(name, w, H)
def pieces_xy(im, minh=30, dil=8, row=120):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[0].start // row, s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, _, p in sorted(out, key=lambda t: (t[0], t[1]))]
subprocess.run(['python3', '/home/claude/w6/tools/bavi-road.py', D + 'day0_raw.png', D + 'day_raw.png', '405'], check=True)
for n in ['day', 'night']:
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
ps = pieces_xy(keyed_m(D + 'obj_raw.png'), row=200)   # hàng trên: xe khách; hàng dưới: cơm lam, gà đồi, sữa, mâm
sv(ps[0], 'coach', 120); sv(ps[1], 'lamrice', 90); sv(ps[2], 'chicken', 80); sv(ps[3], 'milk', 90); sv(ps[4], 'tray', 130)
import os
if os.path.exists(D + 'kids_raw.png'):
    unstar(D + 'kids_raw.png', D + 'kids_fix.png', th=25)   # ngôi sao Gemini nằm sát tay bạn nữ thứ 4
    ps = pieces_xy(keyed_m(D + 'kids_fix.png'), minh=60, dil=4, row=200)   # hàng trên: 4 bạn đi bộ sang phải; hàng dưới: 4 bạn nhảy múa
    for i in range(4): sv(ps[i], 'kid%d' % i, 150)
    for i in range(4): sv(ps[4 + i], 'dance%d' % i, 150)
