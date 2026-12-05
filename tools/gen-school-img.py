# Bài 20 (One-Room Schoolhouses): xử lý ảnh Gemini 5/12/2026 → game/src-school/img/
# Ảnh gốc chụp từ Gemini để ở /home/claude/scimg (farm_raw, class_raw, kids_raw, tch_raw). Hàm dùng chung: lib.py (= gen-b3-img.py + keyed_m của gen-dalat-img.py)
import sys; sys.path.insert(0, '/home/claude/scimg')
from lib import *
D = '/home/claude/scimg/'; O = '/home/claude/school/src/img/'
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H, scale=None):
    p = tight(p)
    if scale: H = round(p.size[1] * scale)   # giữ đúng chiều cao thật giữa các bạn (nhiều lứa tuổi)
    w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png', optimize=True); print(name, w, H); return p
# Nền trường giữa đồng: che dấu sao, tách quả chuông trên tháp ra sprite riêng (game cho chuông đung đưa), lấp chỗ trống bằng màu trong tháp
unstar(D + 'farm_raw.png', D + 'farm_fix.png')
a = np.array(Image.open(D + 'farm_fix.png').convert('RGB')); x0, y0 = 438, 155
sub = a[150:186, 432:470].astype(int); R, G, B = sub[..., 0], sub[..., 1], sub[..., 2]
m = ndimage.binary_fill_holes(ndimage.binary_closing((R > 120) & (R - B > 50) & (G > 60), iterations=1))
lab, n = ndimage.label(m); m = lab == (np.argmax(ndimage.sum(m, lab, range(1, n + 1))) + 1)
md = ndimage.binary_dilation(m, iterations=2); ys, xs = np.where(md)
bell = np.zeros(sub.shape[:2] + (4,), np.uint8); bell[..., :3] = sub; bell[..., 3] = np.where(md, 255, 0)
bell = Image.fromarray(bell[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); bell.resize((bell.size[0] * 2, bell.size[1] * 2), Image.NEAREST).save(O + 'bell.png')
al = np.zeros(a.shape[:2], bool); al[150 + ys.min():150 + ys.max() + 1, 432 + xs.min():432 + xs.max() + 1] = md[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
al = ndimage.binary_dilation(al, iterations=3); al[:, :437] = False; al[:, 464:] = False; al[189:, :] = False
Y, X = np.where(al); a[Y, X] = a[Y, 436]
Image.fromarray(a).resize((640, 360), Image.LANCZOS).save(O + 'farm.webp', quality=90, method=6)
print('bell pivot (khung 320):', (432 + (xs.min() + xs.max()) / 2) * 0.4, (150 + ys.min()) * 360 / 447 / 2, 'cao', (ys.max() - ys.min() + 1) * 0.4)
unstar(D + 'class_raw.png', D + 'class_fix.png')
Image.open(D + 'class_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + 'class.webp', quality=90, method=6)
# Học sinh ngồi bàn (6) + bạn đứng đọc to; các bàn sát nhau → cắt cột alpha ở khe rồi tách với độ nở 1
im = keyed_m(D + 'kids_raw.png'); k = np.array(im)
for x in [112, 214, 312, 411, 512, 614]: k[:, x, 3] = 0
for i, p in enumerate(pieces(Image.fromarray(k), minh=60, dil=1)): sv(p, 'kid%d' % i if i < 6 else 'reciter', 0, scale=0.55)
ps = pieces(keyed_m(D + 'tch_raw.png'), minh=40, dil=3)
t0 = sv(ps[0], 'teacher', 160); sv(ps[1], 'teacherpoint', 160); sv(ps[2], 'board', 240); sv(ps[3], 'scroll', 70)
# Chân dung cô giáo (ô teacherPortrait): nửa trên ảnh cô giáo trên nền tím chuyển màu
src = tight(ps[0]); w, h = src.size; c = src.crop((0, 0, w, int(h * 0.42)))
P = Image.new('RGBA', (170, 200)); g = np.linspace(0, 1, 200)[:, None]
P = Image.fromarray(np.dstack([np.repeat((70 - 30 * g).astype('uint8'), 170, 1), np.repeat((50 - 20 * g).astype('uint8'), 170, 1), np.repeat((96 - 40 * g).astype('uint8'), 170, 1), np.full((200, 170), 255, 'uint8')]))
s = 200 / c.size[1] * 1.0; c = c.resize((round(c.size[0] * s), 200), Image.LANCZOS); P.alpha_composite(c, ((170 - c.size[0]) // 2 + 8, 6)); P.convert('RGB').save(O + 'teacher_portrait.png', optimize=True)
