# Bài 8 (At a Vietnamese Restaurant): xử lý ảnh Gemini 5/12/2026 → game/src-restaurant/img/
# Ảnh gốc chụp từ Gemini ở /home/claude/rsimg (rest_raw, fam_raw, waiter_raw, dish_raw, feast_raw). Hàm dùng chung: lib.py (gen-b3-img.py + keyed_m).
import sys; sys.path.insert(0, '/home/claude/rsimg')
from lib import *
D = '/home/claude/rsimg/'; O = '/home/claude/rest/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H=None, scale=None):
    p = tight(p)
    if scale: H = round(p.size[1] * scale)
    w = round(p.size[0] * H / p.size[1]); q = p.resize((w, H), Image.LANCZOS); q.save(O + name + '.png', optimize=True); print(name, w, H); return p
def pieces_xy(im, minh=40, dil=2):   # như pieces() nhưng trả kèm toạ độ để sắp theo hàng
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[0].start // 120, s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, _, p in sorted(out, key=lambda t: (t[0], t[1]))]
# Nền nhà hàng + mảng bàn phía trước (vẽ đè lên người ngồi): vùng x 478–800, y 298–447 của ảnh 800×447
for n in ['rest', 'feast']:
    unstar(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=90, method=6)
a = np.array(Image.open(D + 'rest_fix.png').convert('RGB')).astype(int)
sub = a[298:447, 478:800]; r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
cloth = (r > 200) & (g > 195) & (b > 180)   # khăn trải bàn trắng
top = np.array([np.where(cloth[:, x])[0].min() if cloth[:, x].any() else 999 for x in range(cloth.shape[1])])
top = np.array([top[max(0, x - 14):x + 15].min() for x in range(len(top))])   # lấp chỗ khuyết do bát / đũa trên mép bàn
m = np.zeros(cloth.shape, bool)
for x in range(cloth.shape[1]):   # từ mép trên khăn trở xuống: giữ cả chân bàn và sàn phía trước
    if top[x] < 999: m[top[x]:, x] = True
m = ndimage.binary_closing(m, iterations=2)
tf = np.dstack([sub, np.where(m, 255, 0)]).astype('uint8')
Image.fromarray(tf, 'RGBA').resize((round(322 * 0.8), round(149 * 360 / 447)), Image.LANCZOS).save(O + 'tablefront.png', optimize=True)
# Gia đình Mark (từ thắt lưng trở lên), cùng một tỉ lệ để giữ chênh lệch người lớn / trẻ em
for p, n in zip(pieces(keyed_m(D + 'fam_raw.png'), minh=40, dil=2), ['dad', 'mum', 'mark', 'sister']): sv(p, n, scale=0.5)
ps = pieces(keyed_m(D + 'waiter_raw.png'), minh=40, dil=2)
w0 = sv(ps[0], 'waiter', 200); sv(ps[1], 'waiterwalk', 200); sv(ps[2], 'can', 90); sv(ps[3], 'water', 60); sv(ps[4], 'tea', 44)
# Chân dung người phục vụ (ô waiterPortrait): nửa trên ảnh đứng trên nền vàng ấm
w, h = w0.size; c = w0.crop((0, 0, w, int(h * 0.36))); P = Image.new('RGBA', (180, 180))
gr = np.linspace(0, 1, 180)[:, None]
P = Image.fromarray(np.dstack([np.repeat((236 - 30 * gr).astype('uint8'), 180, 1), np.repeat((190 - 40 * gr).astype('uint8'), 180, 1), np.repeat((110 - 40 * gr).astype('uint8'), 180, 1), np.full((180, 180), 255, 'uint8')]))
s = 186 / c.size[1]; c = c.resize((round(c.size[0] * s), 186), Image.LANCZOS); P.alpha_composite(c, ((180 - c.size[0]) // 2, 4)); P.convert('RGB').save(O + 'waiter_portrait.png', optimize=True)
# Món ăn: hàng trên khay, canh chua, thịt kho, gà quay; hàng dưới cá, đậu phụ, nem rán, rau xào
unstar(D + 'dish_raw.png', D + 'dish_fix.png', th=25)
dish = pieces_xy(keyed_m(D + 'dish_fix.png'))
names = ['tray', 'soup', 'pork', 'chicken', 'fish', 'tofu', 'rolls', 'veg']
for p, n in zip(dish, names): sv(p, n, scale=0.5)
# Ảnh khay đầy đủ món (ô foodTraySprite mặc định, dùng khi giáo viên cần ảnh tĩnh)
T = Image.open(O + 'tray.png').convert('RGBA'); T = T.resize((T.size[0] * 2, T.size[1] * 2), Image.LANCZOS); W2, H2 = T.size
canvas = Image.new('RGBA', (W2 + 40, H2 + 60)); canvas.alpha_composite(T, (20, 50))
for n, (fx, fy, k) in {'pork': (0.22, 0.25, 0.8), 'chicken': (0.78, 0.25, 0.8), 'tofu': (0.25, 0.72, 0.8), 'rolls': (0.75, 0.72, 0.8), 'soup': (0.5, 0.5, 0.95)}.items():
    q = Image.open(O + n + '.png').convert('RGBA'); q = q.resize((round(q.size[0] * k), round(q.size[1] * k)), Image.LANCZOS)
    canvas.alpha_composite(q, (20 + int(W2 * fx) - q.size[0] // 2, 50 + int(H2 * fy) - q.size[1] // 2))
tight(canvas).save(O + 'tray_full.png', optimize=True)
