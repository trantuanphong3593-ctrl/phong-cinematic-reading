# Bài 34 (Wedding Traditions around the World): xử lý ảnh Gemini 7/12/2026 → game/src-wed/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/wedimg: europe_raw (vườn cưới, nhà nguyện, cổng hoa), india_raw (rạp cưới Ấn Độ),
#   objects_raw (cốc 2 quai + đôi nến kết hoa, nền magenta), couple_raw (cô dâu chú rể châu Âu), indian_raw (cô dâu, chú rể, anh trai chú rể Ấn Độ).
import sys, os; sys.path.insert(0, '/home/claude/wedimg')
from lib import *
D = '/home/claude/wedimg/'; O = '/home/claude/wed/src/img/'
os.makedirs(O, exist_ok=True)
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png', optimize=True); print(name, w, H); return p
def pieces_xy(im, minh=30, dil=3, row=200):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[0].start // row, s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, _, p in sorted(out, key=lambda t: (t[0], t[1]))]
for n in ['europe', 'india']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
    print(n, 'webp')
if os.path.exists(D + 'objects_raw.png'):
    a = np.array(keyed_m(D + 'objects_raw.png')); a[-6:, :, 3] = 0
    ps = pieces_xy(Image.fromarray(a, 'RGBA'), minh=60, dil=4); print('objects', len(ps)); assert len(ps) == 2
    sv(ps[0], 'cup', 120); sv(ps[1], 'candles', 140)
if os.path.exists(D + 'couple_raw.png'):
    a = np.array(keyed_m(D + 'couple_raw.png')); a[-6:, :, 3] = 0
    ps = pieces_xy(Image.fromarray(a, 'RGBA'), minh=80, dil=2); print('couple', len(ps)); assert len(ps) == 1
    sv(ps[0], 'couple', 180)
if os.path.exists(D + 'indian_raw.png'):
    unstar(D + 'indian_raw.png', D + 'indian_fix.png')   # dấu sao Gemini đè lên chân anh trai chú rể
    a = np.array(keyed_m(D + 'indian_fix.png')); a[-6:, :, 3] = 0
    ps = pieces_xy(Image.fromarray(a, 'RGBA'), minh=80, dil=2); print('indian', len(ps)); assert len(ps) == 2
    sv(ps[0], 'icouple', 180); sv(ps[1], 'brother', 160)
