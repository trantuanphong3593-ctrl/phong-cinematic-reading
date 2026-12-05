# Thêm đường nhựa pixel ở đáy ảnh khu cắm trại (Gemini không sửa được ảnh trong đoạn chat bị kẹt)
import numpy as np, sys
from PIL import Image
src, dst, y0 = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('RGB'); W, H = im.size; a = np.array(im)
S = 3   # cỡ điểm pixel của đường (khớp độ hạt ảnh nền)
h, w = (H - y0 + S - 1) // S, W // S + 1
rng = np.random.default_rng(7)
road = np.zeros((h, w, 3), np.uint8); road[:] = (92, 90, 98)
n = rng.random((h, w)); road[n > 0.82] = (104, 102, 110); road[n < 0.12] = (80, 78, 86)
road[0] = (150, 146, 128); road[1] = (118, 114, 104); road[-1] = (70, 68, 76)   # mép đường + bóng
mid = h // 2 + 1
for x in range(0, w, 14): road[mid:mid + 1, x:x + 7] = (238, 236, 220)
big = np.repeat(np.repeat(road, S, 0), S, 1)[:H - y0, :W]
a[y0:] = big
Image.fromarray(a).save(dst)
