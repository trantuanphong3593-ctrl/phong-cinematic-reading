import json
from PIL import Image, ImageDraw
d = json.load(open('/tmp/geo/ne10.geojson'))
W, H = 320, 180
SC = 10.0
def P(lon, lat): return (70 + (lon - 102.0) * SC, 22 + (23.5 - lat) * SC)
def polys(code):
    out = []
    for f in d['features']:
        if f['properties'].get('ADM0_A3') != code: continue
        g = f['geometry']; cs = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in cs: out.append(poly[0])
    return out
def mask(codes):
    im = Image.new('1', (W, H), 0); dr = ImageDraw.Draw(im)
    for c in codes:
        for ring in polys(c): dr.polygon([P(x, y) for x, y in ring], fill=1)
    return im.load()
vn = mask(['VNM']); nb = mask(['LAO', 'KHM', 'CHN', 'THA', 'MMR'])
# chỉ số màu: 0 biển, 1 nước láng giềng, 2 đất VN, 3 viền bờ VN, 4 sáng (cạnh trên-trái), 5 tối (cạnh dưới-phải)
grid = [[0] * W for _ in range(H)]
for y in range(H):
    for x in range(W):
        if vn[x, y]:
            g = lambda a, b: 0 <= a < W and 0 <= b < H and vn[a, b]
            if not (g(x-1, y) and g(x+1, y) and g(x, y-1) and g(x, y+1)): grid[y][x] = 3
            elif not g(x-2, y) or not g(x, y-2): grid[y][x] = 4
            elif not g(x+2, y) or not g(x, y+2): grid[y][x] = 5
            else: grid[y][x] = 2
        elif nb[x, y]: grid[y][x] = 1
# RLE theo hàng, bỏ biển: "x,len,c;..."
rows = []
for y in range(H):
    runs, x = [], 0
    while x < W:
        c = grid[y][x]; s = x
        while x < W and grid[y][x] == c: x += 1
        if c: runs.append(f'{s}.{x-s}.{c}')
    rows.append(' '.join(runs))
js = "// Bản đồ Việt Nam pixel 320x180 dựng từ Natural Earth 10m (public domain); mỗi hàng: 'x.dài.màu' (1 láng giềng, 2 đất, 3 viền, 4 sáng, 5 tối)\n"
js += 'const VN_MAP = ' + json.dumps(rows) + ';\n'
js += 'const VN_PROJ = { x0: 70, y0: 22, lon0: 102, lat0: 23.5, sc: %s };\n' % SC
open('/tmp/geo/vnmap.js', 'w').write(js)
# xem trước
pal = {0: (31, 74, 107), 1: (44, 74, 92), 2: (63, 143, 78), 3: (31, 94, 58), 4: (110, 200, 120), 5: (40, 110, 60)}
im = Image.new('RGB', (W, H)); px = im.load()
for y in range(H):
    for x in range(W): px[x, y] = pal[grid[y][x]]
dr = ImageDraw.Draw(im)
for lon, lat in [(111.6, 16.5), (112.3, 16.8), (112.7, 16.2), (111.9, 15.9), (112.0, 16.3)]: x, y = P(lon, lat); dr.rectangle([x, y, x + 1, y + 1], fill=(110, 200, 120))
for lon, lat in [(114.3, 10.4), (114.5, 11.0), (112.9, 8.6), (113.8, 9.9), (115.0, 9.5), (114.2, 8.9), (112.3, 9.0), (116.0, 10.2)]: x, y = P(lon, lat); dr.rectangle([x, y, x + 1, y + 1], fill=(110, 200, 120))
im.resize((W * 4, H * 4), Image.NEAREST).save('/tmp/geo/preview.png')
print(len(js), 'bytes')
