# Đấu Trường Hành Động — sprite Canva (18/12/2026) → tools/arena/*.png (Arena.jsx import './arena/…')
#   tank_raw: Canva MAHeFLhkH74 (xe tăng đỏ, hướng phải, nền xanh lá) → tank-red.png + tank-blue.png (đổi màu đỏ → xanh dương)
#   fighter_raw: Canva MAHeFFKjsp4 (võ sĩ áo đỏ băng đô vàng, 4 tư thế: thủ, đẩy chưởng, trúng đòn, K.O.) → fighter-red.png / fighter-blue.png (dải 4 ô bằng nhau, canh đáy; bỏ quả cầu năng lượng vẽ sẵn)
import os, numpy as np, cv2
from PIL import Image
from scipy import ndimage
D = '/home/claude/arimg/'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arena') + '/'; os.makedirs(O, exist_ok=True)
def keyed(src):
    a = np.array(Image.open(src).convert('RGB')).astype(int); bg = a[2, 2]; near = np.abs(a - bg).sum(2) < 110
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge)); sz = ndimage.sum(near, lab, range(k + 1)); mask |= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 6])
    al = ~mask; lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1)); al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 20])
    for _ in range(2):
        ed = al & ~ndimage.binary_erosion(al); al &= ~(ed & (a[..., 1] - a[..., 0] > 20) & (a[..., 1] - a[..., 2] > 20))
    return a.astype(np.uint8), al
def to_blue(rgba):
    rgb = np.ascontiguousarray(rgba[..., :3]); hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int)   # H 0..179
    m = ((hsv[..., 0] <= 8) | (hsv[..., 0] >= 170)) & (hsv[..., 1] > 110) & (hsv[..., 2] > 60)
    hsv[..., 0][m] = 108; out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    r = rgba.copy(); r[..., :3] = out; return r
def save2(rgba, name):
    Image.fromarray(rgba, 'RGBA').save(O + name + '-red.png'); Image.fromarray(to_blue(rgba), 'RGBA').save(O + name + '-blue.png'); print(name, rgba.shape[1], rgba.shape[0])
if os.path.exists(D + 'tank_raw.png'):
    a, al = keyed(D + 'tank_raw.png'); ys, xs = np.where(al)
    save2(np.dstack([a, (al * 255).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'tank')
if os.path.exists(D + 'fighter_raw.png'):
    a, al = keyed(D + 'fighter_raw.png')
    hsv = cv2.cvtColor(a, cv2.COLOR_RGB2HSV)
    ball = (hsv[..., 0] > 85) & (hsv[..., 0] < 130) & (hsv[..., 2] > 120) | ((a.astype(int).sum(2) > 690) & (hsv[..., 1] < 40))   # quả cầu xanh/trắng
    al &= ~ndimage.binary_dilation(ball & al, iterations=1)   # xoá quả cầu (game tự vẽ cầu lửa)
    lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1)); al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 12])
    col = al.sum(0) > 0; segs = []; x = 0
    while x < len(col):
        if col[x]:
            x0 = x
            while x < len(col) and col[x]: x += 1
            segs.append((x0, x))
        x += 1
    segs = [s for s in segs if s[1] - s[0] >= 10]; print('segs', segs)
    rgba = np.dstack([a, (al * 255).astype(np.uint8)]); objs = []
    for x0, x1 in segs[:4]:
        ys = np.where(al[:, x0:x1].any(1))[0]; objs.append(rgba[ys.min():ys.max() + 1, x0:x1])
    cw = max(o.shape[1] for o in objs) + 2; ch = max(o.shape[0] for o in objs) + 1
    out = np.zeros((ch, cw * 4, 4), np.uint8)
    for i, o in enumerate(objs): h, w = o.shape[:2]; x = i * cw + (cw - w) // 2; out[ch - h - 1:ch - 1, x:x + w] = o
    save2(out, 'fighter')
