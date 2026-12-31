"""Ảnh bìa bài 58: màn chào không chữ. python3 bia.py"""
import base64,io; from PIL import Image; from playwright.sync_api import sync_playwright
D='/home/claude/phong-cinematic-reading/lessons/bai-58/'
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=b.new_page(viewport={'width':1100,'height':900}); p.goto('http://localhost:8765/game/getting-around-hong-kong.html'); p.wait_for_timeout(2600)
    im=Image.open(io.BytesIO(base64.b64decode(p.evaluate("document.querySelector('canvas[data-scene]').toDataURL('image/png')").split(',')[1]))).convert('RGB'); print(im.size)
im.resize((856,482),Image.LANCZOS).save(D+'cover.png'); im.resize((560,315),Image.LANCZOS).save(D+'cover.webp',quality=82); im.resize((144,81),Image.LANCZOS).save(D+'thumb.webp',quality=80)
