# Bài 23 (The Khmer People of Viet Nam): xử lý ảnh Gemini 7/12/2026 → game/src-khmer/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/kmimg:
#   đoạn chat "Mekong Pagoda Pixel Art": temple_raw (chùa Khmer + ao sen), delta_raw (đồng bằng sông Cửu Long), school_raw (sân chùa làm lớp học);
#   tờ magenta items_raw (3 biểu tượng nghề hàng trên + 3 chú tiểu ngồi học hàng dưới), boy_raw (chân dung cậu bé 12 tuổi).
import sys, os; sys.path.insert(0, '/home/claude/kmimg')
from lib import *
D = '/home/claude/kmimg/'; O = '/home/claude/khmer/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png', optimize=True); print(name, w, H); return p
def pieces_xy(im, minh=20, dil=6, row=200):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[0].start // row, s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, _, p in sorted(out, key=lambda t: (t[0], t[1]))]
for n in ['temple', 'delta', 'school']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
if os.path.exists(D + 'items_raw.png'):
    ps = pieces_xy(keyed_m(D + 'items_raw.png'), minh=30, dil=3)   # không xoá sao (sao nằm sát bàn chú tiểu thứ 3, xoá thì lem) — sao là mảnh nhỏ, tự bị bỏ
    print(len(ps)); assert len(ps) == 6
    ic = [sv(ps[i], 'icon%d' % i, 100) for i in range(3)]
    for i in range(3): sv(ps[3 + i], 'novice%d' % i, 150)
    n2 = Image.open(O + 'novice2.png'); a = np.array(n2); h, w = a.shape[:2]   # xoá ngôi sao Gemini mờ dính góc phải dưới bàn
    rgb = a[..., :3].astype(int); m = (rgb.min(2) > 95) & (rgb.max(2) - rgb.min(2) < 70)
    m[:int(h * 0.75), :] = False; m[:, :int(w * 0.8)] = False; a[m, 3] = 0; Image.fromarray(a).save(O + 'novice2.png', optimize=True)
    # mekongLifeSprite mặc định = 3 biểu tượng ghép ngang (để ô ảnh trong modal vẫn là 1 file như trước)
    gap = 30; Wd = sum(p.size[0] for p in ic) + gap * 2; strip = Image.new('RGBA', (Wd, 100)); x = 0
    for p in ic: strip.alpha_composite(p, (x, 0)); x += p.size[0] + gap
    strip.save(O + 'life.png', optimize=True); print('life', strip.size)
if os.path.exists(D + 'boy_raw.png'):
    im = Image.open(D + 'boy_raw.png').convert('RGB'); w, h = im.size; s = h   # cắt vuông giữa ảnh 16:9
    im.crop(((w - s) // 2, 0, (w + s) // 2, s)).resize((240, 240), Image.LANCZOS).save(O + 'boy.png', optimize=True); print('boy 240')
