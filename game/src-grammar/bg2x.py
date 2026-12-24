# Nền Grammar nét gấp đôi (640x360): 6 nền Gemini chụp 1211x676 (24/12) + 6 nền Gemini gốc 2688 px của giáo viên
# python3 bg2x.py <thư mục 6 nền mới> <thư mục ảnh gốc> <tờ nhân vật nền magenta 1211 px để đo dấu sao>
import sys, numpy as np
from PIL import Image
N, U, M = sys.argv[1:4]; T = 'src/topics/'; view = []
def unstar(im, bx, a):
    A = np.asarray(im).astype(float); r = A[bx[1]:bx[3], bx[0]:bx[2]]; A[bx[1]:bx[3], bx[0]:bx[2]] = np.clip((r - 255 * a[..., None]) / (1 - a[..., None]), 0, 255); return Image.fromarray(A.round().astype('uint8'))
def save(im, out, box=None):
    old = Image.open(T + out).convert('RGB').resize((320, 180)); w, h = im.size; k = min(w / 16, h / 9); x, y = (w - 16 * k) / 2, (h - 9 * k) / 2; box = box or (x, y, x + 16 * k, y + 9 * k)
    im = im.resize((640, 360), Image.LANCZOS, box=box); im.save(T + out, quality=88, method=6)
    c = np.corrcoef(np.asarray(old).ravel(), np.asarray(im.resize((320, 180), Image.BOX)).ravel())[0, 1]; print(out, 'giống bản cũ %.3f' % c); view.append(im)
b1 = (1074, 544, 1132, 602); g = np.asarray(Image.open(M).convert('RGB').crop(b1)).astype(float)[..., 1]; a1 = np.clip((g - np.median(g[-5:])) / 255, 0, .97); a1[a1 < .02] = 0; a1[:18, :24] = 0
for n, o in (('lab', 'cond/lab.webp'), ('park', 'cond/park.webp'), ('class', 'past/class.webp'), ('hall', 'past/hall.webp'), ('town', 'present/town.webp'), ('street', 'present/street.webp')): save(unstar(Image.open(f'{N}/{n}.jpg').convert('RGB'), b1, a1), o)
S = 2688 / 2576; b2 = [int(v * S) for v in (2395, 1270, 2545, 1415)]; r = np.asarray(Image.open(f'{U}/0794d803-image.png').convert('RGB').crop(b2)).astype(float)[..., 0]; a2 = np.clip((r - np.median(r[:6])) / 255, 0, .97); a2[a2 < .02] = 0; print('sao', a1.max().round(2), a2.max().round(2))
# khung cắt đo bằng khớp ảnh (ECC) với bản 1x cũ, để mọi toạ độ trong look.jsx giữ nguyên
for f, o, bx in (('21b2df7a', 'wish/fountain.webp', (0, 63, 2504, 1471)), ('4be4d1b8', 'wish/garden.webp', (0, 63, 2504, 1471)), ('bf703fd9', 'perfect/bridge.webp', (172, 0, 2437, 1275)),
                 ('5d7b83b0', 'perfect/tower.webp', (451, 0, 2625, 1223)), ('b5d6ec0a', 'gates/hall.webp', (0, 95, 2520, 1512)), ('017a409d', 'gates/gates.webp', (250, 0, 2643, 1346))): save(unstar(Image.open(f'{U}/{f}-image.png').convert('RGB'), b2, a2), o, bx)
V = Image.new('RGB', (1920, 360 * -(-len(view) // 3)))
for i, v in enumerate(view): V.paste(v, (i % 3 * 640, i // 3 * 360))
V.save('/tmp/au/bg2x.png')
