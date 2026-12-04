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
if(!on)return;d.className+=' tv';var best=0,lw=0,lh=0;
function stage(){var c=document.querySelectorAll('canvas');for(var i=0;i<c.length;i++){var p=c[i].parentNode;if(p&&p.className&&(c[i].hasAttribute('data-scene')||/aspect-video/.test(p.className)))return p}return null}
function fit(){var w=window.innerWidth||1280,h=window.innerHeight||720;if(w!==lw||h!==lh){lw=w;lh=h;best=0;var k=Math.max(1,Math.min(1.9,w/1100));d.style.fontSize=(16*k)+'px'}
var st=stage();if(!st)return;if(st.className.indexOf('tv-stage')<0)st.className+=' tv-stage';
var box=st.parentNode,cw=box?box.clientWidth:w,sh=st.offsetHeight,other=d.scrollHeight-sh,
hh=Math.max(cw*0.5*9/16,Math.min(cw*9/16,h-other-8));if(best&&hh>best)hh=best;best=hh;
var ww=Math.round(hh*16/9);if(Math.abs(st.offsetWidth-ww)>2){d.style.setProperty('--tvw',ww+'px');d.style.setProperty('--tvh',Math.round(hh)+'px')}}
window.addEventListener('resize',function(){best=0;fit()});document.addEventListener('DOMContentLoaded',fit);setInterval(fit,600);
}catch(e){}})();"""

CSS = """.inset-0{top:0;right:0;bottom:0;left:0}.inset-x-0{left:0;right:0}.inset-y-0{top:0;bottom:0}
@supports not (aspect-ratio:16/9){.aspect-video{height:0!important;padding-top:56.25%}.aspect-video>canvas,.aspect-video>img{position:absolute;top:0;left:0;width:100%;height:100%}.aspect-square{height:0!important;padding-top:100%}.aspect-square>img{position:absolute;top:0;left:0;width:100%;height:100%}}
html.tv .tv-stage{width:var(--tvw,100%)!important;height:var(--tvh,auto)!important;max-width:100%;padding-top:0!important;margin-left:auto!important;margin-right:auto!important}
html.tv .tv-stage>canvas{position:absolute;top:0;left:0;width:100%;height:100%}
html.tv button:focus,html.tv a:focus,html.tv [tabindex]:focus,html.tv input:focus,html.tv select:focus{outline:4px solid #ffe27a!important;outline-offset:2px}"""

BLOCK = '<!-- tvc --><script>' + POLY + TV + '</script><style>' + CSS + '</style><!-- /tvc -->'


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


def process(path):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<!-- tvc -->.*?<!-- /tvc -->', '', s, flags=re.S)
    def rep(m):
        attrs, body = m.group(1), m.group(2)
        if 'src=' in attrs or 'json' in attrs or not body.strip():
            return m.group(0)
        return '<script' + attrs + '>' + lower(body) + '</script>'
    s = re.sub(r'<script([^>]*)>(.*?)</script>', rep, s, flags=re.S)
    i = s.find('<head>')
    if i < 0:
        raise SystemExit('không thấy <head> trong ' + path)
    i += len('<head>')
    s = s[:i] + BLOCK + s[i:]
    open(path, 'w', encoding='utf-8').write(s)
    print('tv-compat OK', path)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        process(p)
