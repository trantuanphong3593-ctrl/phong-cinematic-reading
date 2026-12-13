# Bài 16 (Angel Falls – Venezuela): xử lý ảnh Gemini 13/12/2026 → game/src-angel/img/
# Ảnh gốc chụp từ Gemini (đoạn chat "SNES Science Centre") ở /home/claude/afimg (chụp 800x447):
#   jungle_raw (rừng Venezuela, tepui), falls_raw (thác Angel), plane_raw (máy bay đỏ 1930, nền magenta), pilot_raw (phi công quay lưng trên vách đá cạnh máy bay đỏ, KHÔNG thấy mặt — người thật).
import sys, os; sys.path.insert(0, '/home/claude/afimg')
from lib import *
D = '/home/claude/afimg/'; O = '/home/claude/angel/src/img/'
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
for n in ['jungle', 'falls']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
for n, H in [('plane', 160)]:
    if not os.path.exists(D + n + '_raw.png'): continue
    ps = pieces_x(keyed(n)); print(n, len(ps)); sv(max(ps, key=lambda p: p.size[0] * p.size[1]), n, H)
# Phi công: ảnh Gemini 16:9 phi công đứng QUAY LƯNG trên vách đá, máy bay đỏ bên cạnh (không thấy mặt — Jimmie Angel là người thật)
#   → cắt ô vuông quanh phi công + mũi máy bay (khung chụp 800x447: x 130..430, y 112..412) → 240x240 PNG
if os.path.exists(D + 'pilot_raw.png'):
    im = Image.open(D + 'pilot_raw.png').convert('RGB')
    im.crop((130, 112, 430, 412)).resize((240, 240), Image.LANCZOS).save(O + 'pilot.png'); print('pilot 240')
