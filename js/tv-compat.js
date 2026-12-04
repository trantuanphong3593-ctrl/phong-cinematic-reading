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
if(!on)return;d.className+=' tv';
/* Trang menu (index.html) không tính toạ độ: phóng to cả trang. Trang bài 1–3 có kéo-thả theo toạ độ nên không phóng. */
var zoomable=!!document.querySelector('script[src*="menu.js"]')||/index\.html$|\/$/.test(location.pathname);
function fit(){if(!zoomable||!document.body)return;var k=Math.max(1,Math.min(1.9,(window.innerWidth||1280)/1100));document.body.style.zoom=k}
window.addEventListener('resize',fit);document.addEventListener('DOMContentLoaded',fit);fit();
}catch(e){}})();
