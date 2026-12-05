# Bài 31 (Street Painting Festival): xử lý ảnh Gemini 5/12/2026 → game/src-street/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/stimg (festival_raw, pave_raw, painted_raw = cùng khung với pave nhưng đã vẽ tranh, spr_raw = 2 họa sĩ + hộp phấn trên nền magenta).
import sys; sys.path.insert(0, '/home/claude/stimg')
from lib import *
D = '/home/claude/stimg/'; O = '/home/claude/street/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p.resize((w, H), Image.LANCZOS).save(O + name + '.png', optimize=True); print(name, w, H)
for n in ['festival', 'pave', 'painted']:   # nền 16:9 → webp 640x360 (xoá ngôi sao Gemini ở góc)
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
ps = pieces(keyed_m(D + 'spr_raw.png'), minh=40, dil=6)   # trái → phải: họa sĩ nam, họa sĩ nữ, hộp phấn (cả 2 họa sĩ quay sang phải)
sv(ps[0], 'artist', 160); sv(ps[1], 'artist2', 160); sv(ps[2], 'chalkbox', 120)
