/* Khung chơi vừa màn hình (28/12/2026), mọi loại máy. Đang chơi Đấu Trường / Khu Vui Chơi: thanh nút trên cùng cuộn đi, tranh tự co để đáp án nằm trọn trong màn hình.
   Điện thoại xoay ngang (html.thap): tranh bên trái, câu hỏi bên phải; Intro cũng vậy. */
(function(){try{var H=document.documentElement,C=H.classList,cur=null,mx=0,sec=null,wd=0,ht=0,t0=0,tay=false;
function sect(f){for(var e=f.parentElement;e;e=e.parentElement)if(e.hasAttribute('data-arena')||e.hasAttribute('data-sport')||e.hasAttribute('data-game'))return e;return null}
function dat(c,b){if(b)C.add(c);else C.remove(c)}
/* Laptop, máy tính, máy tính bảng nằm ngang (html.rong, 2/1/2027): Intro xếp tranh bên trái, lời thoại bên phải, tranh to hết mức mà vẫn trọn trong một màn hình. TV: Intro có cách riêng (html.tv), Cốt truyện Grammar dùng chung cách này. */
function rong(W,h,low){var g=document.querySelector('[data-story]>[data-juice-frame]'),c=document.querySelector('canvas[data-scene]')||document.querySelector('main .aspect-video:not([data-juice-frame])>canvas'),p=g||(c&&c.parentElement),n=p&&p.nextElementSibling,
 tv=C.contains('tv'),ok=!low&&(!tv||g)&&W>=1000&&W>=h*1.15&&n&&(g||n.tagName==='SECTION')&&p.offsetWidth>0;dat('rong',!!ok);if(!ok)return;
 if(!g){p.parentElement.classList.add('vn-doi');for(var e=p.parentElement;e&&e.tagName!=='MAIN';e=e.parentElement)if(/max-w-/.test(e.className)&&!e.classList.contains('vn-om'))e.classList.add('vn-om')}
 var D=H.clientWidth||W,top=p.getBoundingClientRect().top+(window.pageYOffset||0),w=Math.min((h-top-(g?(n.nextElementSibling?66:26):22))*16/9,D-64-Math.max(340,Math.min(tv?620:460,D*(tv?.34:.3))));w=Math.round(Math.max(560,w));
 if(Math.abs((rong.w||0)-w)>2||rong.D!==D){rong.w=w;rong.D=D;H.style.setProperty('--vw',w+'px');H.style.setProperty('--vx',Math.round(Math.min(tv?640:480,D-64-w))+'px')}}
function tick(){var W=window.innerWidth||1280,h=window.innerHeight||720,low=h<=500&&W>h*1.2,f=document.querySelector('[data-juice-frame]'),s=f&&f.offsetWidth?sect(f):null;
 dat('thap',low);
 rong(W,h,low);
 if(low){var c=document.querySelector('canvas[data-scene]')||document.querySelector('main .aspect-video:not([data-juice-frame])>canvas'),p=c&&c.parentElement,n=p&&p.nextElementSibling;if(n&&n.tagName==='SECTION'&&p.parentElement&&!p.parentElement.classList.contains('vn-doi'))p.parentElement.classList.add('vn-doi')}
 if(!s){if(cur){cur=null;C.remove('choi');H.style.removeProperty('--jw')}return}
 if(cur!==f||sec!==s||wd!==W||Math.abs(ht-h)>120){cur=f;sec=s;wd=W;ht=h;mx=0;t0=Date.now();tay=false;C.add('choi')}
 if(!low){var o=s.offsetHeight-f.offsetHeight;if(o>mx)mx=o;var hh=Math.max(Math.min(170,h*.3),h-mx-10),w=Math.round(Math.min(hh*16/9,s.clientWidth-(W<640?0:24)));H.style.setProperty('--jw',w+'px')}else H.style.setProperty('--jw','none');
 if(!tay&&Date.now()-t0<4000){var y=s.getBoundingClientRect().top-2;if(Math.abs(y)>3)window.scrollTo(0,Math.max(0,y+(window.pageYOffset||0)))}}
['wheel','touchmove'].forEach(function(e){window.addEventListener(e,function(v){if(e==='wheel'||!(v.target&&v.target.tagName==='CANVAS'))tay=true},{passive:true})});
document.addEventListener('DOMContentLoaded',tick);window.addEventListener('resize',tick);setInterval(tick,350);tick()}catch(e){}})();
