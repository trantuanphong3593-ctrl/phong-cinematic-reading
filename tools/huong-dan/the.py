# thẻ mở đầu / kết thúc + dải phụ đề (PNG)
import segno,json,base64,html,cv2
from kb import K
from playwright.sync_api import sync_playwright
R='/home/claude/phong-cinematic-reading/'; URL='https://trantuanphong3593-ctrl.github.io/phong-cinematic-reading/'
segno.make(URL,error='m').save('img/qr.png',scale=14,border=3,dark='#14122e',light='white'); print(cv2.QRCodeDetector().detectAndDecode(cv2.imread('img/qr.png'))[0])
ff=''.join(f"@font-face{{font-family:VT;src:url(file://{R}fonts/vt323-{s}-400-normal.woff2);unicode-range:{u}}}" for s,u in(('latin','U+0000-00FF,U+2000-206F'),('latin-ext','U+0100-02AF,U+1E00-1E9F,U+1EF2-1EFF'),('vietnamese','U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB')))
cov=[40,42,31,17,21,26,7,22,38,41,5,14]
CSS=f"{ff}*{{box-sizing:border-box;margin:0}}body{{font-family:Inter;color:#fff;background:#0f0c29}}.vt{{font-family:VT}}"
bg=''.join(f'<img src="file://{R}lessons/bai-{n:02d}/cover.png" style="width:420px;height:236px;object-fit:cover;object-position:top">' for n in cov+cov[:4])
def card(kind,k=9):
    if kind=='c0': body='''<div class=vt style="font-size:132px;line-height:1;color:#ffd166;text-shadow:6px 6px 0 #000">Cinematic Reading</div><div class=vt style="font-size:64px;color:#fff;text-shadow:4px 4px 0 #000;margin-top:4px">by Mr.Phong Tran</div><div style="margin-top:44px;font-size:46px;font-weight:700;background:#7be0b4;color:#10231c;padding:16px 40px">Hướng dẫn học sinh sử dụng web</div>'''
    else:
        it=['Bấm đúng tên của mình','Đọc bài trước khi trả lời','Làm xong thì GỬI ĐIỂM','Ôn Sổ từ mỗi ngày']
        body='<div class=vt style="font-size:92px;color:#ffd166;text-shadow:5px 5px 0 #000;margin-bottom:26px">Bốn điều cần nhớ</div><div style="display:flex;gap:70px;align-items:center"><div style="display:grid;gap:20px">'+''.join(f'<div style="display:flex;gap:24px;align-items:center;background:#1d1a44;border:4px solid #7be0b4;padding:16px 34px 16px 20px;width:800px;font-size:46px;font-weight:700;opacity:{1 if i<k else 0}"><span class=vt style="font-size:64px;line-height:52px;color:#ffd166;width:44px;text-align:center">{i+1}</span>{t}</div>' for i,t in enumerate(it))+f'</div><div style="text-align:center;opacity:{1 if k>4 else 0}"><img src="file:///home/claude/huongdan/img/qr.png" style="width:380px;display:block"><div style="font-size:32px;font-weight:700;margin-top:16px">Quét mã để vào web</div></div></div>'
    return f'<style>{CSS}</style><div style="width:1680px;height:945px;position:relative;overflow:hidden"><div style="position:absolute;inset:0;display:flex;flex-wrap:wrap;opacity:{.5 if kind=="c0" else .16}">{bg}</div><div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,#0f0c29e8 0 45%,#0f0c2966)"></div><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">{body}</div></div>'
def strip(lb,cap): return f'<style>{CSS}</style><div style="width:1920px;height:119px;display:flex;align-items:center;gap:34px;padding:0 60px;background:#0b0920"><div class=vt style="flex:none;background:#ffd166;color:#14122e;font-size:36px;line-height:1;padding:12px 20px">{lb}</div><div style="font-size:37px;line-height:1.28;font-weight:600;text-wrap:balance">{html.escape(cap)}</div></div>'
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1920,'height':1080}); open('img/_.html','w').write('x')
    def S(h,f,w,hh): open('img/_.html','w').write('<meta charset=utf-8>'+h); g.goto('file:///home/claude/huongdan/img/_.html'); g.wait_for_load_state('networkidle'); g.evaluate('document.fonts.ready'); g.screenshot(path=f,clip={'x':0,'y':0,'width':w,'height':hh}); return g.evaluate('document.documentElement.scrollHeight')
    S(card('c0'),'img/c0.png',1680,945)
    S(f'<style>{CSS}</style><div style="width:1920px;height:1080px;position:relative;overflow:hidden"><div style="position:absolute;inset:0;display:flex;flex-wrap:wrap;width:2000px;opacity:.62">'+bg.replace('420px','480px').replace('236px','270px').replace('</img>','')+'</div><div style="position:absolute;inset:0;background:linear-gradient(90deg,#0f0c29f7 0 35%,#0f0c29b8 60%,#0f0c2930)"></div></div>','img/bia.png',1920,1080)
    for k in(0,1,2,3,4,9): S(card('c14',k),f'img/c14-{k}.png',1680,945)
    for sc,lb,L in K:
        for i,(cap,_) in enumerate(L): 
            S(strip(lb,cap),f'img/s-{sc}-{i}.png',1920,119)
            n=g.evaluate("(()=>{const e=document.querySelectorAll('div')[2];return e.getClientRects()[0].height/parseFloat(getComputedStyle(e).lineHeight)})()"); 
            if n>2.1: print('qua 2 dong',sc,i,n)
