# Bài 38 (Time Management, lớp 9 · Unit 3): xử lý ảnh → game/src-time/img/
# Ảnh gốc ở /home/claude/tmimg:
#   desk_raw, break_raw: ảnh nền Gemini (đoạn chat "SNES Science Centre"), chụp 800x447 → 640x360 webp, che dấu sao Gemini.
#   planner_raw, shield_raw: Canva 200px nền tím hồng (13/12/2026) → xoá nền bằng loang màu từ viền, cắt sát, giữ cỡ gốc.
import sys, os; sys.path.insert(0, '/home/claude/tmimg')
from lib import *
D = '/home/claude/tmimg/'; O = '/home/claude/time/src/img/'
os.makedirs(O, exist_ok=True)
def unstar2(src, dst, th=30):     # dấu sao Gemini ở góc phải dưới (ảnh chụp 800x447)
    a = np.array(Image.open(src).convert('RGB')); hh, ww = a.shape[:2]; y0, x0 = hh - 56, ww - 60
    L = a[y0:, x0:].astype(int).sum(2); med = cv2.medianBlur(a, 21)[y0:, x0:].astype(int).sum(2)
    m = np.zeros(a.shape[:2], np.uint8); m[y0:, x0:] = ((L - med) > th).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    Image.fromarray(cv2.inpaint(a[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]).save(dst)
for n in ['desk', 'break']:
    if not os.path.exists(D + n + '_raw.png'): continue
    unstar2(D + n + '_raw.png', D + n + '_fix.png')
    Image.open(D + n + '_fix.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
    print(n, 'webp')
def canva_cut(n, tol=90):
    a = np.array(Image.open(D + n + '_raw.png').convert('RGB')).astype(int)
    bg = a[2, 2]; near = np.abs(a - bg).sum(2) < tol
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge))
    sizes = ndimage.sum(near, lab, range(k + 1)); mask |= np.isin(lab, [i for i in range(1, k + 1) if sizes[i] >= 6])   # nền lọt bên trong (lòng đồng hồ cát)
    pink = (a[..., 0] > 160) & (a[..., 2] > 200) & (a[..., 1] < 120)          # viền tím hồng còn sót
    mask |= ndimage.binary_dilation(mask, iterations=1) & pink
    al = np.where(mask, 0, 255).astype(np.uint8)
    ys, xs = np.where(al > 0); p = Image.fromarray(np.dstack([a.astype(np.uint8), al]), 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    p.save(O + n + '.png'); print(n, p.size)
for n in ['planner', 'shield']:
    if os.path.exists(D + n + '_raw.png'): canva_cut(n)
