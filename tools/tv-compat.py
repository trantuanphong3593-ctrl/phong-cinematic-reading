#!/usr/bin/env python3
"""Cho game chạy được trên trình duyệt Smart TV (12/2026).

Dùng: python3 tools/tv-compat.py game/xxx.html [game/yyy.html ...]
(build.py của mỗi game tự gọi sau khi đóng gói.)

1. Hạ chuẩn JavaScript trong <script> xuống Chromium 53 (TV Samsung 2018+, LG 2018+) bằng esbuild
   (?. ?? ...spread, async, class fields...). Máy tính / điện thoại chạy như cũ.
2. Thêm hàm dự phòng (flat, flatMap, replaceAll, at, fromEntries, AbortController, queueMicrotask...)
   — chỉ thêm khi trình duyệt THIẾU, nên trình duyệt mới không bị ảnh hưởng.
3. CSS dự phòng: inset-0 viết thêm top/right/bottom/left; khung 16:9 cho trình duyệt chưa có aspect-ratio
   (nằm trong @supports not, trình duyệt mới bỏ qua).
4. Chế độ TV: CHỈ bật khi user-agent là TV (SMART-TV, Tizen, webOS, Android TV, ...) hoặc mở link có ?tv=1
   (nhớ trên máy đó; ?tv=0 để tắt). Khi bật: chữ to theo bề rộng màn hình, khung Intro vừa một màn hình,
   viền vàng rõ ở nút đang chọn (điều khiển bằng remote).
5. Âm lượng giọng đọc (12/2026): nút 🗣️ cạnh nút loa, kéo 0–200% (lưu rq-voice-vol, dùng chung mọi bài);
   trên 100% tăng thêm bằng Web Audio. Chỉ áp cho giọng (thẻ audio không lặp), không đổi nhạc nền / hiệu ứng.
6. tools/thiet-bi/css-cu.js: trình duyệt thiếu tính năng CSS (TV 2018–2021, iPhone iOS 14 trở xuống) tự viết lại CSS lúc mở trang.
8. tools/thiet-bi/tieng.js: vào truyện là tự đọc câu mở đầu; bị trình duyệt chặn thì hiện nút "Bấm để nghe truyện".
7. tools/thiet-bi/khung-choi.js + .css: khung chơi luôn vừa màn hình trên mọi máy; điện thoại xoay ngang xếp hai cột.
--khoi: chỉ thay khối này ở trang đã dựng, không đóng gói lại JS.
Chạy lại nhiều lần không bị trùng (khối <!-- tvc --> được thay mới).
"""
import os, re, shutil, subprocess, sys

POLY = r"""(function(){var A=Array.prototype,S=String.prototype;
if(!A.flat)Object.defineProperty(A,'flat',{configurable:true,writable:true,value:function(d){d=d===undefined?1:Math.floor(d);var r=[];(function f(a,l){for(var i=0;i<a.length;i++){if(!(i in a))continue;var v=a[i];if(Array.isArray(v)&&l>0)f(v,l-1);else r.push(v)}})(this,d);return r}});
if(!A.flatMap)Object.defineProperty(A,'flatMap',{configurable:true,writable:true,value:function(fn,t){return A.map.call(this,fn,t).flat(1)}});
if(!A.at)Object.defineProperty(A,'at',{configurable:true,writable:true,value:function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this[n]}});
if(!S.at)Object.defineProperty(S,'at',{configurable:true,writable:true,value:function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this.charAt(n)||undefined}});
if(!S.replaceAll)Object.defineProperty(S,'replaceAll',{configurable:true,writable:true,value:function(a,b){if(a instanceof RegExp)return this.replace(a,b);return this.split(a).join(typeof b==='function'?b(a):b)}});
if(!S.trimStart)S.trimStart=S.trimLeft;if(!S.trimEnd)S.trimEnd=S.trimRight;
if(!Object.fromEntries)Object.fromEntries=function(it){var o={};Array.from(it).forEach(function(p){o[p[0]]=p[1]});return o};
if(typeof globalThis==='undefined')window.globalThis=window;
if(typeof queueMicrotask!=='function')window.queueMicrotask=function(f){Promise.resolve().then(f)};
if(typeof AbortController==='undefined'){window.AbortController=function(){var s={aborted:false,addEventListener:function(){},removeEventListener:function(){}};this.signal=s;this.abort=function(){s.aborted=true}}}
if(Promise&&!Promise.allSettled)Promise.allSettled=function(ps){return Promise.all(Array.from(ps).map(function(p){return Promise.resolve(p).then(function(v){return{status:'fulfilled',value:v}},function(e){return{status:'rejected',reason:e}})}))};
if(Promise&&!Promise.prototype.finally)Promise.prototype.finally=function(f){var C=this.constructor||Promise;return this.then(function(v){return C.resolve(f()).then(function(){return v})},function(e){return C.resolve(f()).then(function(){throw e})})};
if(!Object.entries)Object.entries=function(o){return Object.keys(o).map(function(k){return[k,o[k]]})};
if(!Object.values)Object.values=function(o){return Object.keys(o).map(function(k){return o[k]})};
if(!S.padStart)S.padStart=function(n,c){var s=String(this);c=c===undefined?' ':String(c);while(s.length<n)s=c+s;return s.slice(s.length-Math.max(n,String(this).length))};
if(window.Element&&!Element.prototype.scrollTo)Element.prototype.scrollTo=function(a,b){if(a&&typeof a==='object'){if(a.top!=null)this.scrollTop=a.top;if(a.left!=null)this.scrollLeft=a.left}else{this.scrollLeft=a;this.scrollTop=b}};
})();"""

TV = r"""(function(){try{var d=document.documentElement,u=navigator.userAgent||'',on=null,m=location.search.match(/[?&]tv=([01])/);
if(m){on=m[1]==='1';try{localStorage.setItem('rq-tv',m[1])}catch(e){}}else{try{var s=localStorage.getItem('rq-tv');if(s!==null)on=s==='1'}catch(e){}}
if(on===null)on=/SMART-TV|SmartTV|Tizen|Web0S|WebOS|NetCast|HbbTV|BRAVIA|GoogleTV|Android ?TV|AFT[A-Z]|CrKey|VIDAA|Hisense|Viera|Roku/i.test(u);
if(!on)return;d.className+=' tv';var best=0,lw=0,lh=0,last=null,grow=0;
function stage(){var c=document.querySelectorAll('canvas');for(var i=0;i<c.length;i++){var p=c[i].parentNode;if(p&&p.className&&!p.hasAttribute('data-juice-frame')&&(c[i].hasAttribute('data-scene')||/aspect-video/.test(p.className)))return p}return null}
function fit(){var w=window.innerWidth||1280,h=window.innerHeight||720;if(w!==lw||h!==lh){lw=w;lh=h;best=0;var k=Math.max(1,Math.min(1.9,w/1100));d.style.fontSize=(16*k)+'px'}
var st=stage();if(!st)return;if(st!==last){last=st;best=0;setTimeout(function(){best=0},900)}if(st.className.indexOf('tv-stage')<0)st.className+=' tv-stage';
var box=st.parentNode,cw=box?box.clientWidth:w,sh=st.offsetHeight,mn=document.querySelector('main'),other=(mn?Math.round(mn.getBoundingClientRect().bottom+(window.pageYOffset||0)):d.scrollHeight)-sh,
hh=Math.max(cw*0.36*9/16,Math.min(cw*9/16,h-other-8));if(best&&hh>best){grow=hh>best+20?grow+1:0;if(grow<4)hh=best;else grow=0}else grow=0;best=hh;
var ww=Math.round(hh*16/9);if(Math.abs(st.offsetWidth-ww)>2){d.style.setProperty('--tvw',ww+'px');d.style.setProperty('--tvh',Math.round(hh)+'px')}}
window.addEventListener('resize',function(){best=0;fit()});document.addEventListener('DOMContentLoaded',fit);setInterval(fit,600);
}catch(e){}})();"""

VOL = r"""(function(){try{var K='rq-voice-vol',v=1,ctx=null,MAX=2;
try{var s=parseFloat(localStorage.getItem(K));if(s>=0&&s<=MAX)v=s}catch(e){}
function AC(){if(ctx)return ctx;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ctx=new C()}catch(e){ctx=null}return ctx}
function wake(){if(v>1){var c=AC();if(c&&c.state!=='running'&&c.resume)try{c.resume()}catch(e){}}}
['pointerdown','touchstart','keydown','mousedown'].forEach(function(t){document.addEventListener(t,wake,true)});
function isVoice(a){return a&&!a.loop&&a.tagName==='AUDIO'}
function apply(a){if(!isVoice(a))return;
 if(a.__rqG){a.__rqG.gain.value=v;a.volume=1;return}
 if(v>1){var c=AC();if(c&&c.state==='running'&&c.createMediaElementSource){try{var n=c.createMediaElementSource(a),g=c.createGain();g.gain.value=v;n.connect(g);g.connect(c.destination);a.__rqG=g;a.volume=1;return}catch(e){}}a.volume=1;return}
 a.volume=v}
var live=[];
var P=window.HTMLMediaElement&&HTMLMediaElement.prototype;
if(P&&P.play){var op=P.play;P.play=function(){try{apply(this);if(isVoice(this)){live.push(this);if(live.length>8)live.shift()}}catch(e){}return op.apply(this,arguments)}}
if(window.speechSynthesis&&speechSynthesis.speak){var sp=speechSynthesis.speak;speechSynthesis.speak=function(u){try{u.volume=Math.min(1,v)}catch(e){}return sp.apply(speechSynthesis,arguments)}}
function set(n){v=Math.max(0,Math.min(MAX,Math.round(n*10)/10));try{localStorage.setItem(K,String(v))}catch(e){}wake();live.forEach(function(a){try{apply(a)}catch(e){}});paint()}
window.rqVoiceVol={get:function(){return v},set:set};
/* Nút 🗣️ cạnh nút loa; trang không có nút loa thì nút nổi góc dưới trái */
var btn=null,pop=null,lab=null,rng=null;
function pct(){return Math.round(v*100)+'%'}
function paint(){if(btn){var bb=btn.querySelector('b');bb.textContent=pct();bb.style.display=btn.__float?'':'none'}if(lab)lab.textContent=pct();if(rng&&+rng.value!==Math.round(v*100))rng.value=Math.round(v*100)}
function mk(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function openPop(){if(pop){close();return}
 var r=btn.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.body).zoom)||1;
 pop=mk('div','position:fixed;z-index:2147483000;background:#120f26;color:#fff;border:3px solid #ffe27a;border-radius:8px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.6);font-family:inherit;width:'+__mm('min(300px,92vw)')+';font-size:16px;line-height:1.3');
 pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Âm lượng giọng đọc');
 var top=Math.min(window.innerHeight-170,(r.bottom/z)+6),left=Math.max(6,Math.min(window.innerWidth-310,(r.right/z)-300));
 if(!btn.__float){pop.style.top=top+'px';pop.style.left=left+'px'}else{pop.style.left='8px';pop.style.bottom='64px'}
 var h=mk('div','display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:700;color:#ffe27a');
 h.appendChild(mk('span','','🗣️ Âm lượng giọng đọc'));
 var x=mk('button','background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:0 4px','✕');x.type='button';x.setAttribute('aria-label','Đóng');x.onclick=close;h.appendChild(x);pop.appendChild(h);
 var row=mk('div','display:flex;align-items:center;gap:8px');
 var bs='min-width:40px;min-height:40px;border:2px solid #ffe27a;background:#221d3d;color:#ffe27a;font-size:22px;border-radius:6px;cursor:pointer';
 var minus=mk('button',bs,'−');minus.type='button';minus.setAttribute('aria-label','Nhỏ hơn');minus.onclick=function(){set(v-0.1)};
 var plus=mk('button',bs,'+');plus.type='button';plus.setAttribute('aria-label','To hơn');plus.onclick=function(){set(v+0.1)};
 rng=mk('input','flex:1;min-width:0;accent-color:#ffe27a;height:28px');rng.type='range';rng.min='0';rng.max=String(MAX*100);rng.step='10';rng.value=String(Math.round(v*100));rng.setAttribute('aria-label','Âm lượng giọng đọc');
 rng.oninput=function(){set(+rng.value/100)};
 row.appendChild(minus);row.appendChild(rng);row.appendChild(plus);pop.appendChild(row);
 var f=mk('div','display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:14px;color:#c9c3ee');
 lab=mk('b','font-size:20px;color:#fff',pct());f.appendChild(lab);
 var rs=mk('button','background:none;border:1px solid #6c63a8;color:#c9c3ee;border-radius:6px;padding:4px 8px;cursor:pointer;font-family:inherit','Mặc định 100%');rs.type='button';rs.onclick=function(){set(1)};f.appendChild(rs);pop.appendChild(f);
 pop.appendChild(mk('div','margin-top:6px;font-size:12px;color:#9a93c9','Trên 100%: tăng thêm cho loa nhỏ / phòng ồn.'));
 document.body.appendChild(pop);try{rng.focus()}catch(e){}
 setTimeout(function(){document.addEventListener('pointerdown',outside,true)},0)}
function outside(e){if(pop&&!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))close()}
function close(){if(pop){pop.parentNode&&pop.parentNode.removeChild(pop);pop=null;lab=null;rng=null;document.removeEventListener('pointerdown',outside,true)}}
document.addEventListener('keydown',function(e){if(pop&&(e.key==='Escape'||e.key==='Backspace'&&e.target===rng))close()});
function nudge(){if(!btn||btn.__float||!btn.__m)return;var m=btn.__m,ps=getComputedStyle(m).position;if(ps!=='fixed'&&ps!=='absolute')return;var r=m.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.body).zoom)||1;btn.style.position=ps;btn.style.left='auto';btn.style.right=Math.round((window.innerWidth-r.left/z)+6)+'px';btn.style.top=Math.round(r.top/z)+'px'}
function place(){nudge();var m=document.querySelector('button[aria-label="Tắt âm thanh"],button[aria-label="Bật âm thanh"],#btnMute,#btnSound');
 if(!m&&!document.querySelector('[data-voice-page]'))return;
 if(btn&&document.body.contains(btn)&&(btn.__float?!m:btn.previousSibling===m))return;
 if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);
 btn=mk('button');btn.type='button';btn.setAttribute('aria-label','Âm lượng giọng đọc');btn.title='Âm lượng giọng đọc';
 btn.innerHTML='🗣️<b style="margin-left:4px;font-weight:inherit"></b>';btn.onclick=openPop;
 if(m){btn.className=m.className;m.parentNode.insertBefore(btn,m.nextSibling);btn.__float=false;btn.__m=m}
 else{btn.style.cssText='position:fixed;left:8px;bottom:8px;z-index:2147482999;background:#120f26;color:#fff;border:2px solid #ffe27a;border-radius:8px;padding:8px 10px;font-size:18px;cursor:pointer';document.body.appendChild(btn);btn.__float=true}
 paint();nudge()}
document.addEventListener('DOMContentLoaded',place);window.addEventListener('resize',nudge);setInterval(place,800);
}catch(e){}})();"""

def _doc(f):
    return open(os.path.join(os.path.dirname(os.path.realpath(__file__)), 'thiet-bi', f), encoding='utf-8').read().strip()


OLD, VUA = _doc('css-cu.js'), _doc('khung-choi.js')   # CSS cho trình duyệt cũ; khung chơi vừa màn hình

CSS = """.inset-0{top:0;right:0;bottom:0;left:0}.inset-x-0{left:0;right:0}.inset-y-0{top:0;bottom:0}
@supports not (aspect-ratio:16/9){.aspect-video{height:0!important;padding-top:56.25%}.aspect-video>canvas,.aspect-video>img{position:absolute;top:0;left:0;width:100%;height:100%}.aspect-square{height:0!important;padding-top:100%}.aspect-square>img{position:absolute;top:0;left:0;width:100%;height:100%}}
html.tv .tv-stage{width:var(--tvw,100%)!important;height:var(--tvh,auto)!important;max-width:100%;padding-top:0!important;margin-left:auto!important;margin-right:auto!important}
html.tv .tv-stage>canvas{position:absolute;top:0;left:0;width:100%;height:100%}
html.tv header.sticky{padding-top:.3rem;padding-bottom:.3rem}html.tv header.sticky button,html.tv header.sticky a{font-size:1.02rem!important;min-height:2.2rem!important;padding:.1rem .5rem!important}html.tv header.sticky h1{font-size:1rem!important}
html.tv button:focus,html.tv a:focus,html.tv [tabindex]:focus,html.tv input:focus,html.tv select:focus{outline:4px solid #ffe27a!important;outline-offset:2px}"""

TIENG = _doc('tieng.js')   # tự đọc câu mở đầu của truyện
BLOCK = '<!-- tvc --><script>' + POLY + TV + OLD + '\n' + VUA + '\n' + TIENG + '\n' + VOL + '</script><style>' + CSS + '\n' + _doc('khung-choi.css') + '</style><!-- /tvc -->'


def esbuild_bin():
    for p in ['/home/claude/pho/node_modules/.bin/esbuild', os.path.join(os.path.dirname(__file__), '..', 'node_modules', '.bin', 'esbuild')]:
        if os.path.exists(p):
            return [p]
    if shutil.which('esbuild'):
        return ['esbuild']
    return ['npx', '-y', 'esbuild']


def lower(js):
    r = subprocess.run(esbuild_bin() + ['--loader=js', '--target=chrome53', '--charset=utf8', '--minify', '--log-level=error'],
                       input=js.encode(), capture_output=True)
    if r.returncode:
        raise SystemExit('esbuild lỗi: ' + r.stderr.decode()[:500])
    out = r.stdout.decode()
    return out.replace('</script', '<\\/script')


def mm(js):
    # style viết trong JS: "min(3vw, 21px)" -> __mm("min(3vw, 21px)") (trình duyệt mới nhận lại đúng chuỗi đó)
    return re.sub(r'(?<!__mm\()(["`])((?:min|max|clamp)\((?:(?!\1)[^\\\n])*\))\1', r'__mm(\1\2\1)', js)


def khoi(path):
    """Chỉ thay khối tvc và bọc __mm, KHÔNG đóng gói lại JS (dùng cho trang đã dựng)."""
    s = open(path, encoding='utf-8', newline='').read()
    s, n = re.subn(r'<!-- tvc -->.*?<!-- /tvc -->', '\0', s, flags=re.S)
    assert n == 1, path
    a, b = s.split('\0'); b = mm(b)
    open(path, 'w', encoding='utf-8', newline='').write(a + BLOCK + b)
    print('khoi OK', path, b.count('__mm('))


def process(path):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<!-- tvc -->.*?<!-- /tvc -->', '', s, flags=re.S)
    def rep(m):
        attrs, body = m.group(1), m.group(2)
        if 'src=' in attrs or 'json' in attrs or not body.strip():
            return m.group(0)
        return '<script' + attrs + '>' + mm(lower(body)) + '</script>'
    s = re.sub(r'<script([^>]*)>(.*?)</script>', rep, s, flags=re.S)
    i = s.find('<head>')
    if i < 0:
        raise SystemExit('không thấy <head> trong ' + path)
    i += len('<head>')
    s = s[:i] + BLOCK + s[i:]
    open(path, 'w', encoding='utf-8').write(s)
    print('tv-compat OK', path)


if __name__ == '__main__':
    k = '--khoi' in sys.argv
    for p in [a for a in sys.argv[1:] if a[0] != '-']:
        (khoi if k else process)(p)
