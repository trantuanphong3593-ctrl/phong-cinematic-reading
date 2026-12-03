#!/usr/bin/env python3
"""Biến web thành "app" khi Thêm vào Màn hình chính (PWA): mở toàn màn hình, không thanh địa chỉ.

Chạy từ thư mục gốc web:  python3 tools/pwa.py
- Tạo icons/ (biểu tượng pixel 16-bit) + manifest.webmanifest (nếu chưa có thì tạo, có rồi thì ghi đè).
- Chèn thẻ <head> cho MỌI trang .html ở gốc và trong game/ (chạy lại nhiều lần không bị chèn trùng: có dấu <!-- pwa -->).
Bài mới: build xong, chép html vào game/ rồi chạy lại script này (build.py các bài từ 29 trở đi đã có sẵn thẻ).
"""
import json, pathlib, re
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME = json.load(open(ROOT / 'site.json', encoding='utf-8')).get('name', 'Cinematic Reading')
BG, INK = '#0f0c29', '#ffd23f'


def icon(size, pad=0):
    """Vẽ 32x32 pixel rồi phóng to: cuộn phim + quyển sách mở + chữ CR."""
    s = Image.new('RGB', (32, 32), BG); d = ImageDraw.Draw(s)
    d.rectangle([0, 3, 31, 8], fill='#1a1a1a'); d.rectangle([0, 23, 31, 28], fill='#1a1a1a')      # dải phim trên, dưới
    for x in range(1, 32, 4): d.rectangle([x, 5, x + 1, 6], fill='#e8e0c8'); d.rectangle([x, 25, x + 1, 26], fill='#e8e0c8')
    # sách mở
    d.polygon([(4, 20), (15, 18), (15, 10), (4, 12)], fill='#f4ecd8'); d.polygon([(27, 20), (16, 18), (16, 10), (27, 12)], fill='#fff8e8')
    d.line([(15, 10), (15, 19)], fill='#8a6a4a'); d.line([(16, 10), (16, 19)], fill='#8a6a4a')
    for y in (13, 15, 17): d.line([(6, y), (13, y - 1)], fill='#8a8aa8'); d.line([(18, y - 1), (25, y)], fill='#8a8aa8')
    # ngôi sao vàng lấp lánh trên sách
    d.rectangle([15, 0, 16, 2], fill=INK); d.point([(14, 1), (17, 1)], fill=INK)
    d.rectangle([3, 21, 28, 21], fill='#5a3a1e')
    big = s.resize((size - 2 * pad, size - 2 * pad), Image.NEAREST)
    out = Image.new('RGB', (size, size), BG); out.paste(big, (pad, pad)); return out


def main():
    ic = ROOT / 'icons'; ic.mkdir(exist_ok=True)
    icon(192).save(ic / 'icon-192.png'); icon(512).save(ic / 'icon-512.png')
    icon(512, pad=64).save(ic / 'icon-maskable-512.png')        # vùng an toàn cho icon bo tròn Android
    icon(180).save(ic / 'apple-touch-icon.png')
    man = {
        'name': NAME, 'short_name': 'Cinematic Reading', 'lang': 'vi',
        'description': 'Web game luyện đọc tiếng Anh 16-bit cho học sinh THCS',
        'start_url': './index.html', 'scope': './', 'id': './index.html',
        'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'],
        'orientation': 'any', 'background_color': BG, 'theme_color': BG,
        'icons': [
            {'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
            {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
            {'src': 'icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
    (ROOT / 'manifest.webmanifest').write_text(json.dumps(man, ensure_ascii=False, indent=2), encoding='utf-8')
    n = 0
    for f in sorted(list(ROOT.glob('*.html')) + list((ROOT / 'game').glob('*.html'))):
        pre = '../' if f.parent.name == 'game' else ''
        tags = (f'<!-- pwa --><link rel="manifest" href="{pre}manifest.webmanifest">'
                f'<meta name="theme-color" content="{BG}">'
                '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">'
                '<meta name="apple-mobile-web-app-status-bar-style" content="black">'
                f'<meta name="apple-mobile-web-app-title" content="Cinematic Reading">'
                f'<link rel="apple-touch-icon" href="{pre}icons/apple-touch-icon.png"><link rel="icon" href="{pre}icons/icon-192.png"><!-- /pwa -->')
        s = f.read_text(encoding='utf-8')
        s = re.sub(r'<!-- pwa -->.*?<!-- /pwa -->', '', s, flags=re.S)
        s = s.replace('</head>', tags + '\n</head>', 1); f.write_text(s, encoding='utf-8'); n += 1
    print('OK', n, 'trang')


if __name__ == '__main__':
    main()
