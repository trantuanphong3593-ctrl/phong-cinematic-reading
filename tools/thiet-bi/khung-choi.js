/* Khung chơi vừa màn hình (28/12/2026), mọi loại máy. Đang chơi Đấu Trường / Khu Vui Chơi: thanh nút trên cùng cuộn đi, tranh tự co để đáp án nằm trọn trong màn hình.
   Điện thoại xoay ngang (html.thap): tranh bên trái, câu hỏi bên phải; Intro cũng vậy. */
(function(){try{var H=document.documentElement,C=H.classList,cur=null,mx=0,sec=null,wd=0,ht=0,t0=0,tay=false;
function sect(f){for(var e=f.parentElement;e;e=e.parentElement)if(e.hasAttribute('data-arena')||e.hasAttribute('data-sport')||e.hasAttribute('data-game'))return e;return null}
function dat(c,b){if(b)C.add(c);else C.remove(c)}
function tick(){var W=window.innerWidth||1280,h=window.innerHeight||720,low=h<=500&&W>h*1.2,f=document.querySelector('[data-juice-frame]'),s=f&&f.offsetWidth?sect(f):null;
 dat('thap',low);
 if(low){var c=document.querySelector('canvas[data-scene]')||document.querySelector('main .aspect-video:not([data-juice-frame])>canvas'),p=c&&c.parentElement,n=p&&p.nextElementSibling;if(n&&n.tagName==='SECTION'&&p.parentElement&&!p.parentElement.classList.contains('vn-doi'))p.parentElement.classList.add('vn-doi')}
 if(!s){if(cur){cur=null;C.remove('choi');H.style.removeProperty('--jw')}return}
 if(cur!==f||sec!==s||wd!==W||Math.abs(ht-h)>120){cur=f;sec=s;wd=W;ht=h;mx=0;t0=Date.now();tay=false;C.add('choi')}
 if(!low){var o=s.offsetHeight-f.offsetHeight;if(o>mx)mx=o;var hh=Math.max(Math.min(170,h*.3),h-mx-10),w=Math.round(Math.min(hh*16/9,s.clientWidth-(W<640?0:24)));H.style.setProperty('--jw',w+'px')}else H.style.setProperty('--jw','none');
 if(!tay&&Date.now()-t0<4000){var y=s.getBoundingClientRect().top-2;if(Math.abs(y)>3)window.scrollTo(0,Math.max(0,y+(window.pageYOffset||0)))}}
['wheel','touchmove'].forEach(function(e){window.addEventListener(e,function(v){if(e==='wheel'||!(v.target&&v.target.tagName==='CANVAS'))tay=true},{passive:true})});
document.addEventListener('DOMContentLoaded',tick);window.addEventListener('resize',tick);setInterval(tick,350);tick()}catch(e){}})();
