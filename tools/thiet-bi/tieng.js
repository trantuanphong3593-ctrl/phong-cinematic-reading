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
