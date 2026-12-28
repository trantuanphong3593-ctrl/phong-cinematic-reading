"""python3 webkit.py [trang...] : chạy trên WebKit (lõi của Safari / iPhone / iPad), khung 390x780. Cần WebKitGTK + Xvfb: xvfb-run -a python3 webkit.py"""
import sys,glob,os,json,time,threading,http.server
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
from tv import CK
G=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..')
INJ=b"<script>window.__e=[];addEventListener('error',function(e){__e.push((e.message||(e.target&&(e.target.src||e.target.href))||'?')+' @'+(e.filename||'').slice(-30)+':'+e.lineno)},true);addEventListener('unhandledrejection',function(e){__e.push('P '+(e.reason&&(e.reason.name+' '+e.reason.message)))});try{localStorage.setItem('rq-gv','1')}catch(e){}</script>"
import importlib.util; sp=importlib.util.spec_from_file_location('mc',G+'/tools/thiet-bi/may-chu.py')
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def do_GET(s):
        p=s.path.split('?')[0].split('#')[0]; f=G+p
        if not os.path.isfile(f): s.send_error(404); return
        d=open(f,'rb').read(); ct=s.guess_type(f)
        if f.endswith('.html'): i=d.lower().index(b'<head>')+6; d=d[:i]+INJ+d[i:]
        r=s.headers.get('Range'); n=len(d); c=200; h=[]
        if r and r.startswith('bytes='): a,b=(r[6:].split(',')[0].split('-')+[''])[:2]; a=int(a or 0); b=min(int(b or n-1),n-1); d=d[a:b+1]; c=206; h=[('Content-Range',f'bytes {a}-{b}/{n}')]
        s.send_response(c); s.send_header('Content-Type',ct); s.send_header('Content-Length',str(len(d))); s.send_header('Accept-Ranges','bytes'); [s.send_header(*x) for x in h]; s.end_headers()
        try: s.wfile.write(d)
        except OSError: pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',8791),H); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start()
os.environ['WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS']='1'
for k in('HTTPS_PROXY','HTTP_PROXY','https_proxy','http_proxy'): os.environ.pop(k,None)
o=Options(); o.binary_location=glob.glob('/usr/lib/*/webkit2gtk-4*/MiniBrowser')[0]; o.add_argument('--automation')
def mo():
    d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); d.set_page_load_timeout(60); d.set_window_size(390,780); return d
d=mo(); B='http://127.0.0.1:8791/'
P=sys.argv[1:] or ['index.html','lesson.html?id=bai-01','lesson.html?id=bai-02','lesson.html?id=bai-03','intro-bai-03.html']+sorted('game/'+os.path.basename(f) for f in glob.glob(G+'/game/*.html'))
bad=0
for u in P:
    R={}
    try:
        d.get(B+u); time.sleep(2.2)
        n=d.execute_script("return document.querySelectorAll('header button').length"); x=json.loads(json.dumps(d.execute_script('return '+CK))); x.pop('matmau',0); x.pop('anhhong',0)
        if x: R['1']=x
        ten=u.split('/')[-1].replace('.html','').replace('?id=','-'); d.save_screenshot(f'/tmp/tv/wk-{ten}.png')
        for t in '2345':
            if d.execute_script(f"var e=[].slice.call(document.querySelectorAll('header button')).find(function(e){{return e.textContent.trim().indexOf('{t}.')===0}});if(e)e.click();return !!e"):
                time.sleep(.7); x=d.execute_script('return '+CK); x.pop('matmau',0); x.pop('anhhong',0)
                if x: R[t]=x
        e=[z for z in d.execute_script('return window.__e||[]') if 'script.google' not in z]
        if e: R['err']=list(dict.fromkeys(e))[:4]
    except Exception as ex:
        R['crash']=str(ex)[:200]
        try: d.quit()
        except Exception: pass
        d=mo()
    if R: bad+=1; print(u,json.dumps(R,ensure_ascii=False)[:500],flush=True)
print('khung',d.execute_script('return [innerWidth,innerHeight,navigator.userAgent]')); d.quit(); print('WebKit xong',len(P),'trang, có vấn đề',bad)
