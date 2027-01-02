"""python3 tv.py <bản> <rộng> <cao> [trang...] : mọi trang game trên Chromium cũ, user-agent TV: 5 tab, lỗi JS, tràn, tranh cao 0. (máy chủ: may-chu.py)"""
import sys,glob,os,json
from cdp import Br
B='http://localhost:8790/'; UA='Mozilla/5.0 (SMART-TV; LINUX; Tizen 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/5.0 TV Safari/537.36'
CK=r"""(()=>{const W=innerWidth,H=innerHeight,o={};const de=document.documentElement;const ov=Math.max(de.scrollWidth,document.body.scrollWidth)-W;if(ov>2)o.ov=ov;
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&+s.opacity>0.05};
const sc=e=>{for(let p=e.parentElement;p;p=p.parentElement){const x=getComputedStyle(p).overflowX;if((x==='auto'||x==='scroll')&&p.scrollWidth>p.clientWidth)return 1}return 0};
const ra=[];for(const e of document.querySelectorAll('button,a,p,h1,h2,h3,label,li')){if(!vis(e)||sc(e))continue;const r=e.getBoundingClientRect();if(r.right>W+3||r.left<-3)ra.push(e.textContent.trim().slice(0,30)+'['+Math.round(r.left)+'..'+Math.round(r.right)+']')}if(ra.length)o.ra=ra.slice(0,4);
const h0=[];for(const c of document.querySelectorAll('canvas')){const r=c.getBoundingClientRect();if(getComputedStyle(c).display!=='none'&&c.parentElement.getBoundingClientRect().width>50&&r.height<40)h0.push(Math.round(r.width)+'x'+Math.round(r.height))}if(h0.length)o.canvas0=h0;
const nen=getComputedStyle(document.querySelector('[class*="bg-[#"]')||document.body).backgroundColor;if(/rgba\(0, 0, 0, 0\)|255, 255, 255/.test(nen))o.matmau=nen;
const im=[...document.images].filter(i=>vis(i)&&i.complete&&!i.naturalWidth).length;if(im)o.anhhong=im;const j=(document.body.innerText.match(/.{0,15}(undefined|NaN|\[object).{0,15}/g)||[]).slice(0,2);if(j.length)o.chu=j;return o})()"""
def main():
    V,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    P=sys.argv[4:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../../game/*.html') if not os.path.basename(f).startswith(('lop9','ban-do','grammar')))
    mo=lambda:(lambda b:(b.c('Page.addScriptToEvaluateOnNewDocument',source="try{localStorage.setItem('rq-gv','1')}catch(e){}"),b)[1])(Br(V,W,H,UA)); b=mo(); bad=0
    for f in P:
        R={}; b.err=[]
        try:
            b.go(B+'game/'+f+'.html?gv=1')
            if not b.wait("document.querySelector('header button')&&document.querySelector('main canvas,canvas[data-scene]')"): R['load']='không lên'; R['err']=b.err[:3]; raise StopIteration
            b.w(1900); x=b.js(CK); q=b.js("[document.documentElement.scrollHeight-innerHeight,document.documentElement.className]")
            if q[0]>6: x['cao']=q[0]
            if 'tv' not in q[1]: x['khongTV']=q
            if x: R['1']=x
            b.js("[...document.querySelectorAll('section button.font-pixel')].pop().click()"); b.w(500); x=b.js(CK)
            if x: R['1b']=x
            for t in '234' if f.startswith('grammar') else '2345':   # Grammar có 4 tab
                b.js(f"[...document.querySelectorAll('header button')].find(e=>e.textContent.trim().startsWith('{t}.')).click()"); b.w(650); x=b.js(CK)
                if x: R[t]=x
            if b.err: R['err']=list(dict.fromkeys(b.err))[:4]
        except StopIteration: pass
        except Exception as e: R['crash']=str(e)[:200]; R['err']=b.err[:3]; b.close(); b=mo()
        if R: bad+=1; print(V,W,f,' | '.join(k+':'+json.dumps(v,ensure_ascii=False)[:150] for k,v in R.items())[:420],flush=True)
    b.close(); print(V,W,H,'xong',len(P),'trang, có vấn đề',bad)
if __name__=='__main__': main()
