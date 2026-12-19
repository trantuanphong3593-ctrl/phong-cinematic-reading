# Thủ thành nâng cấp — sprite Canva (19/12/2026): mobs2 (MAHeKKUeuXE: goblin, bộ xương, bóng ma, nhện), boss2 (MAHeKMT8H4k: golem đá, rồng lửa), towers2 (MAHeKDi6VTo, nền xanh lá — bản nền tím MAHeKDetGIw không tách được pha lê tím: tháp lửa, tháp sét, tháp phép)
# (dựa trên gen-arcade-img.py), nền tím hồng → PNG trong suốt, dải n ô bằng nhau (canh đáy) → tools/arcade/img/
#   td_raw (MAHeFYtUn9c): tháp cung, tháp băng, tháp đại bác, quái slime, lâu đài → td.png (5 ô)
#   catch_raw (MAHeFdDfFng): cá nhỏ, cá mập, rương báu, giày rách, ngôi sao → catch.png (5 ô)
#   boat_raw (MAHeFbBaXEs): thuyền + bạn nhỏ áo mưa vàng cầm cần câu → boat.png (1 ô, bỏ dây câu vẽ sẵn: game tự vẽ dây)
#   shooter_raw (MAHeFYBaGiE): phi thuyền, thiên thạch, máy bay ta, máy bay địch → shooter.png (4 ô)
#   mole_raw (MAHeFTpu208): chuột đội mũ, chuột choáng, búa gỗ → mole.png (3 ô)
#   npc_raw (MAHeFuNgR8s, nền xanh lá): hiệp sĩ chỉ huy, ông lão câu cá, nữ thuyền trưởng vũ trụ, cậu phi công, cô nông dân nón lá → npc.png (5 ô)
#   extra_raw (MAHeFkSfurk): dơi, orc giáp, hải âu, đĩa bay, chuột vàng đội vương miện → extra.png (5 ô)
import os, numpy as np
from PIL import Image
from scipy import ndimage
D = '/home/claude/acimg2/'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arcade', 'img') + '/'; os.makedirs(O, exist_ok=True)
def keyed(src):
    a = np.array(Image.open(src).convert('RGB')).astype(int); bg = a[2, 2]; near = np.abs(a - bg).sum(2) < 110
    lab, k = ndimage.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge)); sz = ndimage.sum(near, lab, range(k + 1)); mask |= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 6])
    al = ~mask; lab, k = ndimage.label(al); sz = ndimage.sum(al, lab, range(k + 1)); al &= np.isin(lab, [i for i in range(1, k + 1) if sz[i] >= 8])
    for _ in range(2):
        ed = al & ~ndimage.binary_erosion(al); al &= ~(ed & (a[..., 0] - a[..., 1] > 25) & (a[..., 2] - a[..., 1] > 25))
        ed = al & ~ndimage.binary_erosion(al); al &= ~(ed & (a[..., 1] - a[..., 0] > 30) & (a[..., 1] - a[..., 2] > 30) & (bg[1] > 200))   # viền xanh lá (nền xanh)
    return a.astype(np.uint8), al
def strip(name, n):
    a, al = keyed(D + name + '_raw.png')
    if name == 'pen': al[68:81, 18:29] = False   # xoá quả bóng vẽ sẵn dưới chân ô 0 (game tự vẽ bóng)
    if name in ('red', 'blue', 'keeper'):   # bỏ vệt bóng mảnh dưới chân (cao ≤ 3 px)
        lab, k = ndimage.label(al)
        for i, sl in enumerate(ndimage.find_objects(lab), 1):
            if sl[0].stop - sl[0].start <= 3: al[lab == i] = False
    col = al.sum(0) > 0; segs = []; x = 0
    while x < len(col):
        if col[x]:
            x0 = x
            while x < len(col) and col[x]: x += 1
            segs.append([x0, x])
        x += 1
    segs = [s for s in segs if s[1] - s[0] >= 2]
    while len(segs) > n:   # gộp các mảnh rời (sao bay, mép) vào vật gần nhất
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]; i = int(np.argmin(gaps)); segs[i] = [segs[i][0], segs[i + 1][1]]; del segs[i + 1]
    if len(segs) != n:   # vật dính nhau: chia đều theo bề ngang
        x0, x1 = segs[0][0], segs[-1][1]; w = (x1 - x0) / n; segs = [[int(x0 + i * w), int(x0 + (i + 1) * w)] for i in range(n)]
    rgba = np.dstack([a, (al * 255).astype(np.uint8)]); objs = []
    for x0, x1 in segs:
        ys = np.where(al[:, x0:x1].any(1))[0]; objs.append(rgba[ys.min():ys.max() + 1, x0:x1])
    cw = max(o.shape[1] for o in objs) + 2; ch = max(o.shape[0] for o in objs) + 1; out = np.zeros((ch, cw * n, 4), np.uint8)
    for i, o in enumerate(objs): h, w = o.shape[:2]; xx = i * cw + (cw - w) // 2; out[ch - h - 1:ch - 1, xx:xx + w] = o
    oo = (os.path.join(os.path.dirname(os.path.abspath(__file__)), 'juice', 'img') + '/') if name in ('pets1', 'pets2', 'eggs') else (os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sports', 'img') + '/') if name in ('red', 'blue', 'keeper', 'pen') else O; os.makedirs(oo, exist_ok=True)
    if name == 'pen':   # số 10 sút chân TRÁI: lật ngang ô 3, rồi lật lại riêng vùng số áo cho số 10 không bị ngược
        f = out[:, 3 * cw:4 * cw][:, ::-1].copy(); x0, x1 = cw - 31, cw - 20; f[14:25, x0:x1] = f[14:25, x0:x1][:, ::-1].copy(); out[:, 3 * cw:4 * cw] = f
    Image.fromarray(out, 'RGBA').save(oo + name + '.png'); print(name, out.shape[1], out.shape[0])
# Thú cưng & trứng gacha (19/12 tối): pets1 (MAHeKgXo7pA, nền tím: mèo, corgi, rùa, cú, rồng con), pets2 (MAHeKvqXYZw, nền xanh: cá mập, cáo lửa, phượng hoàng, kỳ lân),
#   eggs (MAHeKvHzEM4, nền xanh: trứng đồng, bạc, vàng, kim cương) → tools/juice/img/
# Đá luân lưu (19/12 22h): pen (MAHeLiw_mWw, nền xanh, sau lưng): áo đỏ số 7 đứng, số 7 sút, áo xanh nhạt số 10 đứng, số 10 sút (lật thành chân trái) → tools/sports/img/pen.png
# Đấu Trường Thể Thao (19/12 tối): keeper (MAHeK2U4VA4: thủ môn đứng, thủ môn bay người sang phải, cúp vàng) · red (MAHeK7SQNo4) / blue (MAHeKyfSp3A), nền xanh: cầu thủ sút phạt (sau lưng), chạy A, chạy B, ném rổ, đứng → tools/sports/img/
for nm, n in [('mobs2', 4), ('boss2', 2), ('towers2', 3), ('pets1', 5), ('pets2', 4), ('eggs', 4), ('red', 5), ('blue', 5), ('keeper', 3), ('pen', 4)]:
    if os.path.exists(D + nm + '_raw.png'): strip(nm, n)
