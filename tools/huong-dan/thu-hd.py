import json,sys
from playwright.sync_api import sync_playwright
from base import api
B='http://localhost:8770/'; bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print('OK ' if c else 'LOI',n,x)
WHO=json.dumps({'lop':'7/1','stt':'1','ten':'Nguyễn Văn An'})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for w,h,mob in ((1366,768,0),(390,844,1),(320,568,1),(844,390,1)):
        T=f'{w}: '
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if mob else 1,is_mobile=bool(mob),has_touch=bool(mob)); c.route('**/script.google.com/**',api); g=c.new_page(); E=[]; R=[]
        g.on('pageerror',lambda e:E.append(str(e))); g.on('console',lambda m:E.append(m.text) if m.type=='error' else 0); g.on('request',lambda r:R.append(r.url)); g.on('response',lambda r:E.append(r.url+str(r.status)) if r.status>=400 else 0)
        g.goto(B+'index.html'); g.wait_for_selector('.hd-o'); g.wait_for_timeout(500); g.screenshot(path=f'web/t-{w}-dn.png',full_page=True)
        ok(T+'chưa tải video/ảnh khi mở web',not [r for r in R if '/huong-dan/' in r and '.js' not in r and '.css' not in r])
        ok(T+'không tràn ngang',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        g.click('.hd-o >> nth=0'); g.wait_for_timeout(700); g.screenshot(path=f'web/t-{w}-v0.png'); ok(T+'chưa bấm phát thì chưa tải mp4',not [r for r in R if '.mp4' in r])
        V=lambda x:g.evaluate('()=>{const v=document.querySelector(".hd video");return '+x+'}')
        g.click('.hd-to'); g.wait_for_function('document.querySelector(".hd video").currentTime>1.2',timeout=15000); ok(T+'phát',not V('v.paused')); ok(T+'phụ đề hiện','Chào các em' in g.inner_text('.hd-pd'))
        g.screenshot(path=f'web/t-{w}-v1.png')
        g.click('.hd-pl'); g.wait_for_timeout(200); ok(T+'dừng',V('v.paused'))
        t=V('v.currentTime'); g.click('text=10 ⏩'); g.wait_for_timeout(400); ok(T+'tới 10s',abs(V('v.currentTime')-t-10)<.6); g.click('text=⏪ 10'); g.wait_for_timeout(400); ok(T+'lùi 10s',abs(V('v.currentTime')-t)<.6)
        s=[]
        for _ in range(5): g.click('.hd-dk:has-text("Tốc độ")'); s.append(V('v.playbackRate'))
        ok(T+'tốc độ',s==[1.25,1.5,2,.75,1],s)
        g.click('.hd-dk:has-text("Phụ đề")'); ok(T+'tắt phụ đề',not g.is_visible('.hd-pd')); g.click('.hd-dk:has-text("Phụ đề")'); ok(T+'bật phụ đề',g.is_visible('.hd-pd'))
        bx=g.locator('.hd-thanh').bounding_box(); g.mouse.click(bx['x']+bx['width']*.5,bx['y']+bx['height']/2); g.wait_for_timeout(500); ok(T+'tua thanh',abs(V('v.currentTime')-119.5)<6,V('v.currentTime')); ok(T+'phụ đề theo giờ','GỬI ĐIỂM' in g.inner_text('.hd-pd') or 'Làm xong' in g.inner_text('.hd-pd'),g.inner_text('.hd-pd'))
        g.click('.hd-pb:has-text("Khu Vui Chơi")'); g.wait_for_timeout(900); ok(T+'chọn phần',166<=V('v.currentTime')<169 and not V('v.paused')); ok(T+'phần đang xem sáng',g.get_attribute('.hd-pb:has-text("Khu Vui Chơi")','aria-pressed')=='true')
        g.click('.hd-dk:has-text("⛶")'); g.wait_for_timeout(900); ok(T+'toàn màn hình',g.evaluate('!!document.fullscreenElement')); g.screenshot(path=f'web/t-{w}-fs.png'); g.click('.hd-dk:has-text("⛶")'); g.wait_for_timeout(600); ok(T+'thu nhỏ',g.evaluate('!document.fullscreenElement'))
        g.click('.hd-tab >> nth=1'); g.wait_for_timeout(900); ok(T+'đổi thẻ thì video dừng',g.evaluate("()=>document.querySelectorAll('.hd video').length===0")); g.screenshot(path=f'web/t-{w}-h0.png')
        ok(T+'14 mục',g.locator('.hd-the').count()==14)
        g.click('.hd-the >> nth=0'); n=0; tr=0; seen=[]
        while True:
            g.wait_for_timeout(250)
            if g.locator('.hd-hinh img').count():
                g.wait_for_function('(()=>{const i=document.querySelector(".hd-hinh img");return i.complete&&i.naturalWidth>50})()',timeout=8000); src=g.evaluate('document.querySelector(".hd-hinh img").currentSrc'); seen.append(src.split('/')[-1]); assert ('-m.' in src)==(w<=640),src
            if g.evaluate('document.querySelector(".hd").scrollWidth>innerWidth'): tr+=1
            n+=1
            if n in(1,3,4,9,10,16,26,27): g.screenshot(path=f'web/t-{w}-s{n}.png')
            q=g.locator('.hd-chinh')
            if 'hiểu rồi' in q.inner_text(): break
            q.click()
        ok(T+'đi hết các bước',n==27,n); ok(T+'không bước nào tràn',tr==0)
        q.click(); g.wait_for_timeout(500); ok(T+'đóng',g.locator('.hd').count()==0 and g.is_visible('.login-title')); ok(T+'vẫn ở trang chính','index.html' in g.url)
        # nút Quay lại
        g.click('.hd-o >> nth=1'); g.click('.hd-the >> nth=4'); g.wait_for_timeout(200); g.go_back(); g.wait_for_timeout(300); ok(T+'Back về danh sách mục',g.locator('.hd-the').count()==14); g.go_back(); g.wait_for_timeout(300); ok(T+'Back đóng hướng dẫn',g.locator('.hd').count()==0 and 'index.html' in g.url)
        g.click('.hd-o >> nth=1'); g.click('.hd-the >> nth=6'); g.click('text=Xem đoạn video'); g.wait_for_timeout(900); ok(T+'từ mục sang đúng đoạn video',abs(V('v.currentTime')-133.4)<1,V('v.currentTime')); g.keyboard.press('Escape'); g.wait_for_timeout(400); ok(T+'Esc đóng',g.locator('.hd').count()==0)
        # đăng nhập vẫn chạy
        g.click('[data-lop="7/1"]'); g.click('.login-name >> nth=0'); g.click('text=Đúng, em đây'); g.wait_for_timeout(700); ok(T+'đăng nhập',g.is_visible('text=Đổi người') and g.locator('#grid li').count()==17,g.locator('#grid li').count()); g.click('.login .chip:has-text("Hướng dẫn")'); g.wait_for_timeout(200); ok(T+'nút sau đăng nhập',g.locator('.hd-the').count()==14); g.click('.hd-dong'); g.wait_for_timeout(300)
        g.click('text=Đổi người'); g.wait_for_timeout(300); g.click('text=Thầy cô / khách'); g.wait_for_timeout(300); ok(T+'khách',g.is_visible('#filter') and g.locator('.login .chip').count()==1); g.reload(); g.wait_for_timeout(900); ok(T+'khách tải lại',g.is_visible('#filter') and g.locator('.login .chip').count()==1); g.screenshot(path=f'web/t-{w}-kh.png')
        g.goto('about:blank'); g.goto(B+'index.html#video-huong-dan'); g.wait_for_timeout(700); ok(T+'mở thẳng video',g.locator('.hd-phim').count()==1)
        ok(T+'không lỗi JS',not E,E[:3]); c.close()
    b.close()
print('LỖI:',bad)
