# Bài 21 (Edinburgh): xử lý ảnh Gemini 5/12/2026 → game/src-edin/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/edimg (castle_raw, dusk_raw, mile_raw, tour_raw, perf_raw). Hàm dùng chung: lib.py (gen-b3-img.py + keyed_m).
import sys; sys.path.insert(0, '/home/claude/edimg')
from lib import *
D = '/home/claude/edimg/'; O = '/home/claude/edin/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p.resize((w, H), Image.LANCZOS).save(O + name + '.png', optimize=True); print(name, w, H)
for n in ['castle', 'dusk', 'mile']:
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360) if n != 'mile' else (800, 447), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
def keyed_noline(path):   # Gemini vẽ thêm vạch nền dưới chân → xoá các hàng có vệt alpha dài
    a = np.array(keyed_m(path)); al = a[..., 3] > 150
    for y in range(380, a.shape[0]):
        if al[y].sum() > 350: a[y, :, 3] = 0
    return a
unstar(D + 'tour_raw.png', D + 'tour_fix.png', th=25)
ps = pieces(Image.fromarray(keyed_noline(D + 'tour_fix.png')), minh=60, dil=2)
sv(ps[0], 'girl', 150); sv(ps[1], 'boy', 150); sv(ps[2], 'chest', 70); sv(ps[3], 'chestopen', 95)
a = keyed_noline(D + 'perf_raw.png')
emb = a.copy(); emb[:, :630, 3] = 0; emb[:175, :, 3] = 0
acr = a.copy(); acr[175:, 630:, 3] = 0
pa = pieces(Image.fromarray(acr), minh=60, dil=2)   # bóng tung hứng (nhỏ) bị bỏ, game tự vẽ bóng bay vòng
for p, n in zip(pa, ['piper', 'juggler', 'mime', 'acrobat']): sv(p, n, 130)
sv(pieces(Image.fromarray(emb), minh=40, dil=2)[-1], 'emblem', 90)
