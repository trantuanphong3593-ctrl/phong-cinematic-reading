"""Điều khiển Chromium đời cũ bằng CDP thuần. Cài trình duyệt: python3 cai.py (lấy từ npm chrome-aws-lambda)."""
import subprocess,json,time,urllib.request,websocket,os,base64,itertools
B='/home/claude/br/'; port=itertools.count(9400+os.getpid()%400)
class Br:
    def __init__(s,v,w=1920,h=1080,ua=None,extra=()):
        p=next(port); env=dict(os.environ,LD_LIBRARY_PATH=f'{B}v{v}/aws/lib:{B}v{v}/lib'); exe='/usr/bin/google-chrome' if v=='new' else f'{B}v{v}/chrome'
        for k in('HTTPS_PROXY','HTTP_PROXY','https_proxy','http_proxy'): env.pop(k,None)
        a=[exe,'--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--hide-scrollbars','--mute-audio','--autoplay-policy=no-user-gesture-required',f'--remote-debugging-port={p}','--remote-allow-origins=*',f'--window-size={w},{h}',f'--user-data-dir=/tmp/br-{p}-{os.getpid()}']+list(extra)
        if ua: a.append('--user-agent='+ua)
        s.p=subprocess.Popen(a+['about:blank'],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for _ in range(60):
            try: j=json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f'http://127.0.0.1:{p}/json')); t=[x for x in j if x['type']=='page'][0]; break
            except Exception: time.sleep(.25)
        else: raise RuntimeError('không mở được '+v)
        s.ws=websocket.create_connection(t['webSocketDebuggerUrl'],timeout=40,suppress_origin=True); s.n=0; s.err=[]
        for m in('Page','Runtime','Network','Log'): s.c(m+'.enable')
    def _h(s,m):
        k=m.get('method'); q=m.get('params',{})
        if k=='Runtime.exceptionThrown': d=q['exceptionDetails']; s.err.append('JS '+(d.get('exception',{}).get('description') or d.get('text',''))[:220]+' @'+str(d.get('url',''))[-40:]+':'+str(d.get('lineNumber')))
        elif k=='Runtime.consoleAPICalled' and q['type']=='error': s.err.append('console '+' '.join(str(a.get('value',a.get('description','')))[:160] for a in q['args']))
        elif k=='Network.responseReceived' and q['response']['status']>=400: s.err.append(f"{q['response']['status']} {q['response']['url'][-60:]}")
        elif k=='Page.javascriptDialogOpening': s.n+=1; s.ws.send(json.dumps(dict(id=s.n,method='Page.handleJavaScriptDialog',params=dict(accept=False))))
    def c(s,m,**p):
        s.n+=1; i=s.n; s.ws.send(json.dumps(dict(id=i,method=m,params=p)))
        while True:
            r=json.loads(s.ws.recv())
            if r.get('id')==i:
                if 'error' in r: raise RuntimeError(m+' '+str(r['error']))
                return r['result']
            s._h(r)
    def js(s,e):
        r=s.c('Runtime.evaluate',expression=e,returnByValue=True,awaitPromise=True)
        if 'exceptionDetails' in r: raise RuntimeError(str(r['exceptionDetails'])[:300])
        return r['result'].get('value')
    def w(s,ms):
        t=time.time()+ms/1000
        while time.time()<t: s.js('1'); time.sleep(min(.1,max(0,t-time.time())))
    def go(s,u): s.c('Page.navigate',url=u); s.w(300)
    def wait(s,e,t=25):
        t=time.time()+t
        while time.time()<t:
            try:
                if s.js('!!('+e+')'): return True
            except RuntimeError: pass
            time.sleep(.15)
        return False
    def shot(s,f): open(f,'wb').write(base64.b64decode(s.c('Page.captureScreenshot',format='jpeg',quality=70)['data']))
    def close(s):
        try: s.ws.close()
        except Exception: pass
        s.p.kill(); s.p.wait()
