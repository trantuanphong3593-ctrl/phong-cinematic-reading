# Bài 25 (Tom's Da Lat Adventure): xử lý ảnh Gemini 5/12/2026 → game/src-dalat/img/
# Ảnh gốc chụp từ Gemini (800x447) để ở /home/claude/dlimg/*_raw.png; hàm dùng chung như tools/gen-b3-img.py
import sys; sys.path.insert(0, '/home/claude/dlimg')
from lib import *
D = '/home/claude/dlimg/'; O = '/home/claude/dalat/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p.resize((w, H), Image.LANCZOS).save(O + name + '.png', optimize=True); print(name, w, H)
for n in ['langbiang', 'culan', 'gong']:
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
ps = pieces(keyed_m(D + 'jeep_raw.png')); sv(ps[0], 'jeep', 100); sv(ps[1], 'jeepe', 100)
for p, n in zip(pieces(keyed_m(D + 'horses_raw.png')), ['horse_tom', 'horse_dad', 'horse_mom']): sv(p, n, 120)
for i, p in enumerate(pieces(keyed_m(D + 'dancers_raw.png'))): sv(p, 'local%d' % i, 120)
for p, n, h in zip(pieces(keyed_m(D + 'fam_raw.png')), ['tom', 'mi', 'tomdance', 'daddance', 'momdance', 'grill'], [140, 136, 120, 124, 120, 70]): sv(p, n, h)
