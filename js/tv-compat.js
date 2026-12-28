/* Smart TV (12/2026): hàm dự phòng cho trình duyệt TV đời cũ + chế độ TV (chỉ bật khi là TV hoặc ?tv=1; ?tv=0 để tắt).
   Máy tính / điện thoại: các hàm chỉ thêm khi THIẾU nên không đổi gì. */
(function(){var A=Array.prototype,S=String.prototype;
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
})();
(function(){try{var d=document.documentElement,u=navigator.userAgent||'',on=null,m=location.search.match(/[?&]tv=([01])/);
if(m){on=m[1]==='1';try{localStorage.setItem('rq-tv',m[1])}catch(e){}}else{try{var s=localStorage.getItem('rq-tv');if(s!==null)on=s==='1'}catch(e){}}
if(on===null)on=/SMART-TV|SmartTV|Tizen|Web0S|WebOS|NetCast|HbbTV|BRAVIA|GoogleTV|Android ?TV|AFT[A-Z]|CrKey|VIDAA|Hisense|Viera|Roku/i.test(u);
if(!on)return;d.className+=' tv tv-zoom';
/* Trang menu (index.html) không tính toạ độ: phóng to cả trang. Trang bài 1–3 có kéo-thả theo toạ độ nên không phóng. */
var zoomable=!!document.querySelector('script[src*="menu.js"]')||/index\.html$|\/$/.test(location.pathname);
function fit(){if(!zoomable||!document.body)return;var k=Math.max(1,Math.min(1.9,(window.innerWidth||1280)/1100));document.body.style.zoom=k;document.documentElement.style.setProperty('--z',k)}
window.addEventListener('resize',fit);document.addEventListener('DOMContentLoaded',fit);fit();
}catch(e){}})();
/* CSS cho trình duyệt cũ (28/12/2026): TV 2018–2021, iPhone iOS 14 trở xuống. CHỈ chạy khi trình duyệt thiếu tính năng; trình duyệt mới bỏ qua hết.
   Viết lại <style> và file css: màu rgb(r g b / a), min() max() clamp(), dvh, inset, :where, khoảng cách gap của flex, :focus-visible.
   __mm("min(…)"): dùng cho style viết trong JS, trình duyệt cũ thì tính ra px. Chế độ TV: cỡ chữ ghi bằng px phóng theo màn hình. */
(function(){var d=document,H=d.documentElement,S=function(p,v){try{return !!(window.CSS&&CSS.supports&&CSS.supports(p,v))}catch(e){return false}};
var mm=S('width','min(1px,2px)'),clr=S('color','rgb(1 2 3 / .5)'),dv=S('height','1dvh'),ins=S('inset','0'),gg=S('gap','1px'),ev=S('top','env(safe-area-inset-top)'),fv=true,fg=true,wh=true;
try{d.querySelector(':focus-visible')}catch(e){fv=false}try{d.querySelector(':where(a)')}catch(e){wh=false}
try{var t=d.createElement('div');t.style.cssText='display:flex;flex-direction:column;position:absolute;visibility:hidden';t.style.rowGap='1px';t.appendChild(d.createElement('i'));t.appendChild(d.createElement('i'));H.appendChild(t);fg=t.scrollHeight===1;H.removeChild(t)}catch(e){}
function px(s){var W=window.innerWidth||1280,h=window.innerHeight||720,r=parseFloat(getComputedStyle(H).fontSize)||16;
 var e=s.replace(/env\([^()]*\)/g,'0px').replace(/(\d*\.?\d+)(px|dvh|svh|lvh|vh|vw|vmin|rem|em|deg)/g,function(m,n,u){n=+n;return '('+(u==='px'?n:u==='vw'?n*W/100:u==='vmin'?n*Math.min(W,h)/100:u==='rem'||u==='em'?n*r:n*h/100)+')'});
 if(/%|var\(|[a-z]{2,}(?![a-z]*\()/i.test(e.replace(/\b(calc|min|max|clamp)\(/g,'(')))return null;
 e=e.replace(/\bcalc\(/g,'(').replace(/\bclamp\(/g,'__c(').replace(/\bmin\(/g,'Math.min(').replace(/\bmax\(/g,'Math.max(');
 try{var v=Function('__c','return '+e)(function(a,b,c){return Math.max(a,Math.min(b,c))});return isFinite(v)?Math.round(v*100)/100+'px':null}catch(x){return null}}
window.__mm=function(s){if(mm)return dv?s:s.replace(/dvh/g,'vh');return px(s)||s};
function fn(s){var o='',re=/(^|[^\w-])(min|max|clamp)\(/g,m,p=0;while((m=re.exec(s))){var a=m.index+m[1].length,i=re.lastIndex,k=1;while(i<s.length&&k){var c=s.charAt(i++);if(c==='(')k++;else if(c===')')k--}
  var x=s.slice(a,i),v=/^m(in|ax)\(0,1fr\)/.test(x)?null:px(x);if(v===null&&/%/.test(x)){var q=x.slice(x.indexOf('(')+1,-1).split(',');v=q[q.length-1].trim()}
  if(v){o+=s.slice(p,a)+v;p=i}re.lastIndex=i}return o+s.slice(p)}
function gap(sel,body,rg,cg){var F=/display:\s*(inline-)?flex/.test(body);if(/display:\s*(inline-)?grid|grid-template/.test(body))return '';
 var L=sel.split(',').map(function(x){return x.trim()}).filter(function(x){return x&&!/::|:hover|:focus|:active/.test(x)}),o='';if(!L.length)return '';
 var add=function(suf,ch,css){var z=[];L.forEach(function(l){(F?['']:['.flex','.inline-flex']).forEach(function(f){z.push(l+f+suf+'>'+ch)})});o+=z.join(',')+'{'+css+'}'};
 if(F){var col=/flex-direction:\s*column/.test(body),wr=/flex-wrap:\s*wrap|flex-flow:[^;]*wrap/.test(body);if(!col&&cg)add('','*:not(:last-child)','margin-right:'+cg);if((col||wr)&&rg)add('',col?'*:not(:last-child)':'*','margin-bottom:'+rg)}
 else{if(cg)add(':not(.flex-col)','*:not(:last-child)','margin-right:'+cg);if(rg){add('.flex-wrap','*','margin-bottom:'+rg);add('.flex-col','*:not(:last-child)','margin-bottom:'+rg)}}
 return o}
function css(s,tv){s=s.replace(/\/\*[\s\S]*?\*\//g,'');if(!ev)s=s.replace(/env\([^()]*\)/g,'0px');
 if(!clr)s=s.replace(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g,'rgba($1,$2,$3,$4)').replace(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\)/g,'rgb($1,$2,$3)');
 if(!dv||!mm)s=s.replace(/\{([^{}]*)\}/g,function(m,b){if(!dv)b=b.replace(/([\d.])[dsl]vh/g,'$1vh');return '{'+(mm?b:fn(b))+'}'});
 if(!wh)s=s.replace(/:where\(([^(),]*(?:\([^()]*\))?[^(),]*)\)/g,'$1');
 if(!fv)s=s.replace(/:focus-visible/g,':focus');
 if(!ins)s=s.replace(/([{;]\s*)inset:\s*([^;}]+)/g,function(m,a,v){var im=/!important/.test(v)?'!important':'';v=v.replace('!important','').trim().split(/\s+/);var t=v[0],r=v[1]||t,b=v[2]||t,l=v[3]||r;return a+'top:'+t+im+';right:'+r+im+';bottom:'+b+im+';left:'+l+im});
 if(!fg)s=s.replace(/([^{}]+)\{([^{}]*)\}/g,function(m,sel,body){if(!/(^|[;\s])(row-|column-)?gap:/.test(body)||/^\s*@/.test(sel))return m;
  var g=/(?:^|[;\s])gap:\s*([^;]+)/.exec(body),r=/row-gap:\s*([^;]+)/.exec(body),c=/column-gap:\s*([^;]+)/.exec(body),R=null,C=null;if(g){var z=g[1].replace('!important','').trim().split(/\s+/);R=z[0];C=z[1]||z[0]}if(r)R=r[1].trim();if(c)C=c[1].trim();
  var b2=gg?body:body.replace(/(^|[;\s])gap:\s*([^;]+)/g,'$1grid-gap:$2').replace(/(^|[;\s])row-gap:\s*([^;]+)/g,'$1grid-row-gap:$2').replace(/(^|[;\s])column-gap:\s*([^;]+)/g,'$1grid-column-gap:$2');
  return sel+'{'+b2+'}'+gap(sel,body,R,C)});
 if(tv)s=s.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g,function(m,n){var k=(parseFloat(H.style.fontSize)||16)/16;return 'font-size:'+(n<20?n/16+'rem':Math.round(n*(1+(k-1)*.55)*10)/10+'px')});
 return s}
function run(){var tv=/\btv\b/.test(H.className),big=tv&&!/\btv-zoom\b/.test(H.className),du=mm&&clr&&ins&&fg&&fv&&wh;if(du&&!big)return;
 [].forEach.call(d.querySelectorAll('style'),function(e){if(e.__cu)return;e.__cu=1;var a=e.textContent,b=css(a,big);if(a!==b)e.textContent=b});
 if(du)return;
 [].forEach.call(d.querySelectorAll('link[rel=stylesheet]'),function(l){if(l.__cu||new URL(l.href).host!==location.host)return;l.__cu=1;var x=new XMLHttpRequest();x.open('GET',l.href);x.onload=function(){if(x.status!==200&&x.status!==0)return;
  var t=x.responseText.replace(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g,function(m,u){return /^(data:|https?:|\/\/)/.test(u)?m:'url('+new URL(u,l.href).href+')'}),e=d.createElement('style');e.__cu=1;e.textContent=css(t,false);l.parentNode.insertBefore(e,l.nextSibling);l.disabled=true};x.send()})}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',run);else run()})();
/* Tự đọc câu mở đầu khi vào truyện (28/12/2026). Trình duyệt cho phát tiếng (mở bài từ danh sách) thì đọc ngay;
   không cho (mở thẳng bằng đường dẫn, iPhone) thì hiện nút to "Bấm để nghe truyện": chạm đâu cũng đọc.
   iPhone/iPad/Safari: mỗi lần chạm trữ sẵn vài máy phát đã được phép, để câu tự đọc phía sau không bị chặn. */
(function(){
  if(window.__tieng)return;window.__tieng=1;
  var A=window.Audio,ua=navigator.userAgent,N=null,cho=false,duoc=null,hop=null,kho=[];
  if(!A||!document.addEventListener)return;
  if(/AppleWebKit/.test(ua)&&!/Chrome|Chromium|Android|Tizen|Web0S/i.test(ua)){
    var tru=function(){try{while(kho.length<8){var a=new A();a.load();kho.push(a)}}catch(e){}};
    window.addEventListener('touchend',tru,true);window.addEventListener('click',tru,true);
    window.Audio=function(s){var a=kho.length?kho.pop():new A();if(s!==undefined)a.src=s;return a};window.Audio.prototype=A.prototype;
  }
  function tat(){try{return localStorage.getItem('rq-muted')==='1'}catch(e){return false}}
  function can(st){return st&&!st.current&&!tat()}
  function boc(n){var m=n.moi,c=n.chain;
    if(m)n.moi=function(st){if(can(st))cho=true;return m.apply(n,arguments)};
    if(c)n.chain=function(a,b,d,e,st){if(can(st))cho=true;return c.apply(n,arguments)};}
  try{Object.defineProperty(window,'__nghe',{configurable:true,get:function(){return N},set:function(v){N=v;if(v)boc(v)}})}catch(e){return}
  /* Bấm hộ một nút ẩn trong khung truyện: nghe.js thấy "lần chạm đầu" thì đọc từ đầu; không còn chờ thì không làm gì */
  function doc_(){
    var z=document.querySelector('[data-nghe]');if(!z||!cho)return false;
    var b=document.createElement('button'),e;b.setAttribute('aria-label','Nghe');b.style.display='none';z.appendChild(b);
    try{e=new MouseEvent('click',{bubbles:false,cancelable:true})}catch(x){e=document.createEvent('Event');e.initEvent('click',false,true)}
    var xong=!b.dispatchEvent(e);z.removeChild(b);
    if(xong){cho=false;var n=document.getElementById('nghe-nhac');if(n)n.style.display='none'}
    return xong;
  }
  function an(){if(hop)hop.style.display='none'}
  function hien(){
    if(!document.body)return;
    if(!hop){hop=document.createElement('button');hop.type='button';hop.id='bam-nghe';hop.setAttribute('data-nghe-ok','');hop.textContent='🔊 Bấm để nghe truyện';
      hop.style.cssText='position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9990;max-width:92vw;padding:14px 22px;background:#ffd23f;color:#1a1033;border:4px solid #fff;outline:4px solid #1a1033;font:700 22px/1.3 system-ui,sans-serif;cursor:pointer';
      document.body.appendChild(hop)}
    hop.style.display='';
  }
  /* Thử phát một mẩu im lặng để biết trình duyệt có cho không */
  function thu(){
    var d='data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==',p;
    try{p=new A(d).play()}catch(e){duoc=false;return}
    if(p&&p.then)p.then(function(){duoc=true},function(e){if(duoc===null)duoc=!(e&&e.name==='NotAllowedError')});else duoc=false;
  }
  function cham(e){
    if(e.isTrusted===false)return;duoc=true;an();
    var t=e.target;if(t&&t.closest&&t.closest('header'))return;
    if(cho){var h=t&&t.closest&&t.closest('#bam-nghe');if(doc_()&&h){e.preventDefault();e.stopPropagation()}}
  }
  window.addEventListener('click',cham,true);
  setTimeout(function(){if(duoc===null)duoc=false},2500);   /* máy không trả lời: coi như bị chặn, hiện nút */
  thu();
  setInterval(function(){
    if(!cho||document.hidden){if(!cho)an();return}
    if(!document.querySelector('[data-nghe]')||tat()){an();return}
    if(duoc===true){doc_();an()}else if(duoc===false)hien();
  },200);
})();
/* Âm lượng giọng đọc: nút 🗣️ cạnh nút loa (0–200%, lưu rq-voice-vol) */
(function(){try{var K='rq-voice-vol',v=1,ctx=null,MAX=2;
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
}catch(e){}})();
