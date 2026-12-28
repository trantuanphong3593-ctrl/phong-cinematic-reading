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
