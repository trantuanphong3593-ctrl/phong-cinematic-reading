"""Chụp Intro + tab 2 ở các cỡ. python3 intro.py máy trang..."""
import sys
from playwright.sync_api import sync_playwright
VP={'ngang':(740,360),'nho':(320,568),'laptop':(1366,657)}
with sync_playwright() as p:
    b=p.chromium.launch(); w,h=VP[sys.argv[1]]; m=w<800
    for f in sys.argv[2:]:
        c=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m); g=c.new_page(); g.goto(f'http://localhost:8790/game/{f}.html?gv=1'); g.wait_for_selector('header button'); g.wait_for_timeout(1500); g.screenshot(path=f'/tmp/tv/in-{sys.argv[1]}-{f}.jpg',type='jpeg',quality=70,full_page=True); c.close()
