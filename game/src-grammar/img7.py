# Ảnh 2 bài Grammar lớp 7 (at/on/in và It + should): tách nền, ghép dải 3 ô, thu nền về 640x360. python3 img7.py
import sys, os; sys.path.insert(0, '../../tools/unit7/bai-52'); import prep as P
from PIL import Image
P.O = 'raw7/'; P.I = 'src/topics/prep/'
import numpy as np
from scipy import ndimage as nd
def key(p):   # mũ của Leo màu xanh lá nên chỉ bỏ đúng màu nền (0, 255, 0) sáng
    a = np.array(Image.open(P.O + p).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; bg = (g > 170) & (g - np.maximum(r, b) > 95); lab, n = nd.label(~bg); sz = nd.sum(~bg, lab, range(1, n + 1)); fg = np.isin(lab, [i + 1 for i, q in enumerate(sz) if q > 400])
    near = nd.binary_dilation(~fg, iterations=2) & (g > np.maximum(r, b) + 12); a[..., 1] = np.where(near, np.maximum(r, b) + 4, g); return np.dstack([a, fg * 255]).astype(np.uint8)
A, B = key('leo1.png'), key('leo2.png')
B[135:151, 336:361, 3] = 0   # vệt thừa cạnh cằm
P.dai([(A, 20, 285, 160), (B, 0, 262, 135), (B, 338, 575, 435)], 146, 'leo', 176)
P.nen('yard.png', 'yard.webp')
if os.path.exists('raw7/library.png'): P.nen('library.png', 'library.webp')
s = Image.open('../../tools/unit7/bai-52/img/leo.png').convert('RGBA'); w = s.width // 4; o = Image.new('RGBA', (w * 3, s.height))   # Leo cảnh sát của bài 52: đứng, mừng, thổi còi
for i, k in enumerate((0, 2, 1)): o.paste(s.crop((k * w, 0, k * w + w, s.height)), (i * w, 0))
o.quantize(256, method=Image.Quantize.FASTOCTREE).save('src/topics/road/leo.png', optimize=True)
import shutil
for a, b in (('crosswalk.webp', 'cross.webp'), ('cyclelane.webp', 'lane.webp'), ('light.png', 'light.png')): shutil.copy('../../tools/unit7/bai-52/img/' + a, 'src/topics/road/' + b)
