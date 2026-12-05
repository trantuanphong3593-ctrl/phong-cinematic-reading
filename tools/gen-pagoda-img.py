# Bài 27 (One Pillar Pagoda): xử lý ảnh Gemini 5/12/2026 → game/src-pagoda/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/pgimg (pond_raw, dream_raw, spr_raw). Hàm dùng chung: lib.py (gen-b3-img.py + keyed_m).
import sys; sys.path.insert(0, '/home/claude/pgimg')
from lib import *
D = '/home/claude/pgimg/'; O = '/home/claude/pagoda/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png', optimize=True); print(name, w, H); return p
for n in ['pond', 'dream']:
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
ps = pieces(keyed_m(D + 'spr_raw.png'), minh=60, dil=2)
sv(ps[0], 'king', 180); sv(ps[1], 'sage', 140); sv(ps[2], 'baby', 70); pg = sv(ps[3], 'pagoda', 200)
# Ảnh onePillarBg mặc định (cho modal & khi cần ảnh tĩnh): hồ vuông trống + chùa đặt đúng chỗ game vẽ (chân cột x 178, y 162; cao 96 trong khung 320×180)
bg = Image.open(D + 'pond_fix.png').convert('RGBA').resize((640, 360), Image.LANCZOS)
h = 192; w = round(pg.size[0] * h / pg.size[1]); p2 = pg.resize((w, h), Image.LANCZOS)
cut = p2.crop((0, 0, w, h - 12))   # phần chân cột dưới mặt nước bị che
bg.alpha_composite(cut, (356 - w // 2, 324 - h))
bg.convert('RGB').save(O + 'onepillar.webp', quality=90, method=6)
