# Bài 13 (Natural Wonders of Viet Nam): xử lý ảnh Gemini 13/12/2026 → game/src-geo/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "SNES Science Centre") ở /home/claude/geoimg (chụp 800x447):
#   club_raw (phòng CLB Địa lý, cửa bên phải), ganh_raw (Gành Đá Đĩa), halong_raw (Vịnh Hạ Long, đảo Tuần Châu góc dưới phải),
#   Alice và Elena vẽ bằng Canva (13/12 Gemini báo hết lượt vẽ ảnh): alice_raw (chân dung vuông 200px), elena_raw (Elena tóc đỏ vẫy tay, nền hồng tím 200px).
import sys, os; sys.path.insert(0, '/home/claude/geoimg')
from lib import *
D = '/home/claude/geoimg/'; O = '/home/claude/geo/src/img/'
os.makedirs(O, exist_ok=True)
def tight(p):
    al = np.array(p.getchannel('A')); c = np.where((al > 150).sum(0))[0]; r = np.where((al > 150).sum(1))[0]
    return p.crop((c.min(), r.min(), c.max() + 1, r.max() + 1))
def sv(p, name, H):
    p = tight(p); w = round(p.size[0] * H / p.size[1]); p = p.resize((w, H), Image.LANCZOS); p.save(O + name + '.png'); print(name, w, H); return p
def pieces_x(im, minh=40, dil=3):
    al = np.array(im.getchannel('A')) > 150
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=dil)); out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or s[0].stop - s[0].start < minh: continue
        c = np.array(im)[s].copy(); c[..., 3] = np.where(lab[s] == i + 1, c[..., 3], 0)
        out.append((s[1].start, Image.fromarray(c, 'RGBA')))
    return [p for _, p in sorted(out, key=lambda t: t[0])]
def unstar2(src, dst, th=30):     # dấu sao Gemini ở góc phải dưới (ảnh chụp 800x447)
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
def keyed(n):
    a = np.array(keyed_m(D + n + '_raw.png')); a[-6:, :, 3] = 0; hh, ww = a.shape[:2]; a[int(hh * 0.88):, int(ww * 0.93):, 3] = 0
    return Image.fromarray(a, 'RGBA')
def unstar_at(src, dst, cx, cy, r=7):   # phòng CLB: dấu sao nằm trên ghế, chỉ che đúng chấm sao (unstar2 làm nhoè cạnh ghế)
    a = np.array(Image.open(src).convert('RGB')); m = np.zeros(a.shape[:2], np.uint8); cv2.circle(m, (cx, cy), r, 255, -1)
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 3, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
for n in ['club', 'ganh', 'halong']:
    if not os.path.exists(D + n + '_raw.png'): continue
    if n == 'club': unstar_at(D + n + '_raw.png', D + n + '_fix.png', 764, 412)
    else: unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
# Elena (Canva 200px): xoá nền hồng tím bằng loang màu từ viền ảnh, cắt sát, giữ cỡ gốc
if os.path.exists(D + 'elena_raw.png'):
    a = np.array(Image.open(D + 'elena_raw.png').convert('RGB')).astype(int)
    bg = a[2, 2]; near = np.abs(a - bg).sum(2) < 90
    lab, n = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge))
    pink = (a[..., 0] > 180) & (a[..., 2] > 180) & (a[..., 1] < 150)            # viền hồng tím còn sót quanh tóc / tay
    mask |= ndimage.binary_dilation(mask, iterations=1) & pink
    out = np.dstack([a.astype(np.uint8), np.where(mask, 0, 255).astype(np.uint8)])
    sv(Image.fromarray(out, 'RGBA'), 'elena', 180)
# Alice (Canva, vuông 200px) → 240x240 PNG
if os.path.exists(D + 'alice_raw.png'):
    Image.open(D + 'alice_raw.png').convert('RGB').resize((240, 240), Image.LANCZOS).save(O + 'alice.png'); print('alice 240')
