"""Bài mới chưa mở nhận điểm: điểm được giữ trên máy, mở bài / mở menu lại thì tự gửi khi máy chủ đã nhận. (http.server 8765)"""
import json,sys
from playwright.sync_api import sync_playwright
B='http://localhost:8765/'; bad=0
def T(x,c,e=''):
    global bad; print('PASS' if c else 'FAIL',x,e if not c else ''); bad+=not c
W=json.dumps({'lop':'7/1','stt':'60','ten':'Em Thử'}); OB=json.dumps([{'d':{'classCode':'7/1','studentNo':60,'lessonId':'bai-42','score':8.33,'seconds':100,'submissionId':'thu-1234567890abcdef'},'tries':0,'next':0}])
with sync_playwright() as p:
    b=p.chromium.launch()
    for ten,U in(('bài đọc','game/quoc-hoc-hue.html'),('menu','index.html')):
        for cu in(0,1):   # cu=1: máy đã bị từ chối trước khi có bản sửa
            c=b.new_context(); pg=c.new_page(); mo=[0]; n=[0]
            def api(r):
                if r.request.method!='POST': return r.fulfill(json={'ok':True,'progress':{}})
                d=json.loads(r.request.post_data)
                if d.get('action')=='gate': return r.fulfill(json={'ok':True})
                n[0]+=1; r.fulfill(json={'ok':True} if mo[0] else {'ok':False,'error':'Bài không có trong danh sách'})
            pg.route('**/script.google.com/**',api); pg.goto(B+'site.json'); ob=json.loads(OB)
            if cu: ob[0]['err']='Bài không có trong danh sách'
            pg.evaluate("([w,o])=>{localStorage.setItem('rq-who',w);localStorage.setItem('rq-outbox',o)}",[W,json.dumps(ob)]); pg.goto(B+U); pg.wait_for_timeout(5500)
            o=pg.evaluate("JSON.parse(localStorage.getItem('rq-outbox'))"); T(f'{ten} cu={cu}: bị từ chối vẫn giữ, không gửi dồn dập',len(o)==1 and not o[0].get('err') and n[0]==1,(o,n)); mo[0]=1; pg.reload(); pg.wait_for_timeout(5500); o=pg.evaluate("JSON.parse(localStorage.getItem('rq-outbox')||'[]')"); T(f'{ten} cu={cu}: máy chủ mở thì gửi được',o==[],o); c.close()
    b.close()
sys.exit(bad>0)
