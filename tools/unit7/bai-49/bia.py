from playwright.sync_api import sync_playwright
import base64,io,os
from PIL import Image
D='/home/claude/phong-cinematic-reading/lessons/bai-49/'
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=1.6); p.add_init_script("localStorage['rq-who']=JSON.stringify({lop:'7/1',stt:'60',ten:'Em Thử'})")
    p.goto('http://localhost:8765/game/three-minute-film.html'); p.wait_for_timeout(2500)
    q=p.locator('canvas[data-scene]').bounding_box(); im=Image.open(io.BytesIO(p.screenshot(clip=q))).convert('RGB'); print(im.size)
im=im.resize((856,482),Image.LANCZOS); im.save(D+'cover.png'); im.resize((560,315),Image.LANCZOS).save(D+'cover.webp',quality=82); im.resize((144,81),Image.LANCZOS).save(D+'thumb.webp',quality=80)
