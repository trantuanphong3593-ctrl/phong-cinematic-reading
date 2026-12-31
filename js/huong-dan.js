/* =====================================================================
   HƯỚNG DẪN HỌC SINH ngay ở trang mở đầu (chung khung với chọn lớp, js/login.js gọi vào).
   - 🎬 Video: huong-dan/video.mp4 + phụ đề huong-dan/phu-de.vtt. Nút dừng / phát, lùi – tới 10 giây,
     tốc độ, bật tắt phụ đề, toàn màn hình, chọn phần. Video CHỈ tải khi em bấm phát.
   - 🖼️ Bằng hình: chọn mục rồi xem từng bước. Ảnh huong-dan/img/<tên>.webp (máy tính) và <tên>-m.webp (điện thoại),
     ảnh nào xem mới tải ảnh đó.
   - Muốn sửa chữ hướng dẫn: sửa mảng MUC bên dưới. **chữ đậm**, {1} = số hồng khớp với số trên ảnh.
   - Mở thẳng: index.html#huong-dan (hình) hoặc index.html#video-huong-dan.
   ===================================================================== */
(function () {
  'use strict';
  var IMG = 'huong-dan/img/';
  /* t: tên mục · th: ảnh nhỏ · v: giây bắt đầu trong video · s: các bước [ảnh, lời] · l: danh sách [nút, tên, lời] · q: hỏi – đáp */
  var MUC = [
    { t: 'Đăng nhập', th: 't1', v: 7, s: [
      ['a1', 'Mở web, em thấy câu hỏi **Em học lớp nào?** Bấm vào **lớp của em**.'],
      ['a2', 'Danh sách lớp hiện ra. Bấm vào **đúng tên của em**.'],
      ['a3', 'Máy hỏi lại một lần nữa. Đúng là em thì bấm **✓ Đúng, em đây**. Bấm nhầm thì chọn **Không, chọn lại**.'],
      ['a5', 'Lớp em không có trong danh sách? Bấm **Lớp 6 khác**, **7 khác**, **8 khác** hoặc **9 khác**, đúng khối của em. Gõ đủ họ và tên có dấu {1}, bấm **Vào học** {2}, xem lại tên rồi bấm **✓ Đúng, em đây**.'],
      ['a6', 'Dùng chung máy với bạn? Nhìn dòng **Xin chào …** trước khi học. Không phải tên em thì bấm **Đổi người**. Nếu quên, điểm của em sẽ ghi vào tên bạn.']] },
    { t: 'Chọn bài học', th: 't2', v: 35, s: [
      ['a4', 'Em chỉ thấy các bài dành cho khối lớp của mình. {1} **Reading**: bài đọc hiểu. {2} **Grammar**: ngữ pháp. {3} **Bản đồ phiêu lưu**: xem em đã xong bao nhiêu bài. {4} **Thẻ bài học**: bấm vào để bắt đầu.']] },
    { t: 'Năm phần của một bài', th: 't3', v: 48.3, s: [
      ['b1', 'Mỗi bài có 5 phần, em làm lần lượt từ trái sang phải: {1} **Game Intro**, {2} **Game Bài Học**, {3} **Luyện tập**, {4} **Đấu Trường**, {5} **Khu Vui Chơi**.'],
      ['b1', 'Phần 4 và phần 5 mở khóa khi em xong đủ ba việc: xem hết **Game Intro**, làm **Game Bài Học** tới màn kết quả (điểm bao nhiêu cũng được), và làm hết một lượt của một dạng **Luyện tập** (Chọn nghĩa, Nghe chọn từ hoặc Điền từ).']] },
    { t: 'Phần 1: Game Intro', th: 't4', v: 58.6, s: [
      ['b2', 'Em xem truyện có tranh, giọng đọc và phụ đề. **Nút bị mờ** {2} nghĩa là máy đang đọc: em nghe hết câu, nút sáng lên thì bấm được. Muốn nghe lại câu vừa rồi, em bấm **Nghe** {1}.'],
      ['b3', 'Xem hết truyện một lần rồi thì lần sau có thêm hai nút: **Bỏ qua câu** {1} để sang câu kế, và **Vào bài học** {2} để tới thẳng phần 2.']] },
    { t: 'Phần 2: Game Bài Học', th: 't5', v: 78.9, s: [
      ['c1', 'Đây là phần lấy điểm. Em **đọc bài trước, trả lời sau**. {1} **Nghe cả bài**. {2} **Từ gạch chân**: bấm vào để xem nghĩa.'],
      ['c5', '{1} **Trái tim**: em có 3 trái tim, sai một câu mất một. {2} **50:50**: bỏ bớt hai đáp án sai (không dùng cho câu True / False). {3} **Khiên**: bật trước khi trả lời, lỡ sai thì không mất tim. Mỗi lượt được dùng 50:50 và Khiên một lần.'],
      ['c2', 'Trả lời xong, **câu chứa đáp án được tô vàng** trong bài đọc, kèm lời giải thích ngắn. Em đọc lại câu đó để hiểu vì sao, rồi bấm **Câu tiếp**.']] },
    { t: 'Gửi điểm cho thầy cô', th: 't6', v: 115.6, s: [
      ['c3', 'Làm xong, em xem lại tên và lớp trong ô có đúng là em không, rồi bấm **GỬI ĐIỂM** {1}. Muốn làm lại với câu hỏi khác, em bấm **Chơi lại thử thách** {2}.'],
      ['c4', 'Chờ tới khi hiện dòng **Đã nộp điểm cho thầy/cô**. Lúc đó thầy cô mới nhận được. Mất mạng thì em đừng lo: máy giữ điểm lại và tự gửi khi có mạng.']] },
    { t: 'Phần 3: Luyện tập', th: 't7', v: 133.4, s: [
      ['d1', 'Có 4 dạng luyện từ vựng, không tính điểm. {1} **Thẻ từ vựng** để học. {2} **Chọn nghĩa đúng**. {3} **Nghe và chọn từ**. {4} **Điền từ vào câu**. Làm hết một lượt của dạng 2, 3 hoặc 4 là mở được phần 4 và 5.']] },
    { t: 'Phần 4: Đấu Trường', th: 't8', v: 149.9, s: [
      ['e1', 'Trả lời đúng và nhanh hơn thì được tấn công hoặc ghi điểm. Có ba cách chơi: {1} **2 người / 2 đội** trên một máy. {2} **Đấu với máy**. {3} **Online 2 máy**.'],
      ['e2', 'Chơi online: hai bạn mở **cùng một bài đọc**, cùng vào phần 4 và cùng một khu, bấm **ONLINE 2 MÁY**. Một bạn bấm **TẠO PHÒNG** {1} rồi đọc mã cho bạn kia. Bạn kia gõ mã vào ô **Mã phòng** {2}, bấm **VÀO** {3}.']] },
    { t: 'Phần 5: Khu Vui Chơi', th: 't9', v: 165.9, s: [
      ['e4', 'Có 5 trò chơi. Em chọn mức độ ở trên trước, rồi bấm **CHƠI NGAY** ở trò em thích. Câu hỏi lấy từ bài em vừa đọc, nên em vừa chơi vừa ôn bài.']] },
    { t: 'Sổ từ, Bản đồ, Boss', th: 't10', v: 177.7, s: [
      ['f1', 'Câu nào em làm sai, máy tự ghi vào **Sổ từ**. Mỗi ngày em bấm **ÔN NGAY** một lần. Trả lời đúng, 7 ngày sau máy hỏi lại; đúng tiếp thì câu đó được tính là đã thuộc.'],
      ['f5', 'Mỗi bài có 3 ngôi sao, ứng với ba phần đầu. Đủ 3 sao thì bài sáng lên. Khi mọi bài trong một Unit đều sáng, em được **ĐÁNH BOSS**.']] },
    { t: 'Xu, trứng, thú cưng', th: 't11', v: 194.1, s: [
      ['f3', 'Trả lời đúng khi làm bài hoặc chơi game thì được xu. Vào **Cửa Hàng**, chọn **Ổ Ấp** để mua trứng. Mỗi câu đúng được 1 Điểm Ấm, đủ 10 điểm là trứng nở.'],
      ['f4', 'Thú cưng ở trong **Phòng Thú Cưng**. Em cho ăn, xoa đầu và chơi với thú ở đó. Xu và thú cưng chỉ để vui, không tính vào điểm học.'],
      ['f2', 'Mỗi ngày có 3 **nhiệm vụ** nhỏ. Làm xong em nhớ bấm **NHẬN** để lấy quà. Vào học đủ 7 ngày liền được một vé Trứng Hiếm.']] },
    { t: 'Phần Grammar', th: 't12', v: 207, s: [
      ['h1', 'Mỗi chủ điểm ngữ pháp có 4 bước: {1} **Cốt truyện**: xem truyện. {2} **Học viện**: học bài. {3} **Luyện tập**: trả lời câu hỏi có tính giờ. {4} **Khu Vui Chơi**: chơi game. Làm xong phần Luyện tập, em bấm **GỬI ĐIỂM** để nộp cho thầy cô.']] },
    { t: 'Các nút ở đầu trang', em: '🔘', v: 214.3, l: [
      ['map', 'Bản đồ', 'Xem các bài đã xong và đánh Boss.'],
      ['sotu', 'Sổ từ', 'Ôn lại câu em từng làm sai. Số đỏ là số câu cần ôn hôm nay.'],
      ['xu', 'Xu', 'Số xu em đang có.'],
      ['oap', 'Ổ Ấp', 'Xem trứng thú cưng đang ấp.'],
      ['nv', 'Nhiệm vụ ngày', 'Ba nhiệm vụ nhỏ mỗi ngày để nhận quà.'],
      ['shop', 'Cửa Hàng', 'Mua trứng, đổi màu nhân vật, vào Phòng Thú Cưng.'],
      ['anh', 'Cài đặt ảnh', 'Đổi ảnh nền trong lúc học. Em không cần dùng nút này.'],
      ['loa', 'Âm thanh', 'Tắt hoặc bật tiếng.'],
      ['giong', 'Âm lượng giọng đọc', 'Tăng giảm riêng giọng đọc. Nghe nhỏ quá thì kéo lên trên 100%.']] },
    { t: 'Gặp trục trặc thì làm gì?', em: '🆘', q: [
      ['Không hiện danh sách lớp', 'Kiểm tra mạng rồi bấm **Thử lại**.'],
      ['Bấm nút mà không đi tiếp', 'Máy đang đọc. Em chờ nút sáng lên.'],
      ['Không nghe thấy gì', 'Xem nút âm thanh có bị tắt không, tăng âm lượng máy, rồi chạm vào màn hình một lần.'],
      ['Phần 4, phần 5 vẫn khóa', 'Bấm vào phần đó để xem còn thiếu việc nào, rồi bấm **ĐI TỚI**.'],
      ['Đã gửi mà chưa thấy “Đã nộp điểm”', 'Có thể mạng yếu. Em mở lại web trên đúng máy đó khi có mạng, máy tự gửi.'],
      ['Tên trong ô gửi điểm không phải em', 'Bấm **Không phải em?** trước khi gửi.'],
      ['Trang bị trắng hoặc đứng', 'Tải lại trang. Vẫn không được thì chụp màn hình gửi thầy cô.']] }
  ];
  /* Các phần của video: [giây, tên] */
  var PHAN = [[0, 'Mở đầu'], [7, 'Đăng nhập'], [35, 'Chọn bài'], [48.3, 'Năm phần của bài'], [58.6, 'Game Intro'], [78.9, 'Game Bài Học'],
    [115.6, 'Gửi điểm'], [133.4, 'Luyện tập'], [149.9, 'Đấu Trường'], [165.9, 'Khu Vui Chơi'], [177.7, 'Sổ từ, Bản đồ'], [194.1, 'Xu, thú cưng'],
    [207, 'Grammar'], [214.3, 'Nghe không rõ?'], [222, 'Bốn điều cần nhớ']];
  var TOCDO = [1, 1.25, 1.5, 2, 0.75], DAI = 239;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn, label) { var b = el('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  /* **đậm** và {1} -> phần tử, không dùng innerHTML */
  function chu(p, s) {
    s.split(/(\*\*.+?\*\*|\{\d\})/).forEach(function (x) {
      if (!x) return;
      if (x.slice(0, 2) === '**') p.appendChild(el('b', null, x.slice(2, -2)));
      else if (/^\{\d\}$/.test(x)) p.appendChild(el('span', 'hd-so', x.charAt(1)));
      else p.appendChild(document.createTextNode(x));
    });
    return p;
  }
  function gio(t) { t = Math.max(0, Math.floor(t || 0)); var s = t % 60; return Math.floor(t / 60) + ':' + (s < 10 ? '0' : '') + s; }
  function nho(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var hop = null, than = null, tabV, tabH, cu = null, phim = null, sau = 0;

  /* ---------- Khung lớn che trang ---------- */
  function dung() {
    hop = el('div', 'hd'); hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-modal', 'true'); hop.setAttribute('aria-label', 'Hướng dẫn sử dụng web');
    var dau = el('div', 'hd-dau'), hang = el('div', 'hd-hang');
    tabV = btn('hd-tab', '🎬 Video', function () { doi({ hd: 'video' }); });
    tabH = btn('hd-tab', '🖼️ Bằng hình', function () { doi({ hd: 'hinh' }); });
    add(hang, tabV, tabH, btn('hd-dong', '✕', dong, 'Đóng hướng dẫn'));
    than = el('div', 'hd-than');
    add(hop, add(dau, hang), than);
    hop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !(document.fullscreenElement || document.webkitFullscreenElement)) { dong(); return; }
      if (e.key !== 'Tab') return;                       // giữ phím Tab trong khung
      var a = [].filter.call(hop.querySelectorAll('button,input'), function (x) { return !x.disabled && x.offsetParent; });
      if (!a.length) return;
      if (e.shiftKey && document.activeElement === a[0]) { e.preventDefault(); a[a.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === a[a.length - 1]) { e.preventDefault(); a[0].focus(); }
    });
  }
  /* Nút Quay lại của điện thoại: đóng mục đang xem / đóng hướng dẫn, không thoát trang */
  function ghi(st, them) {
    try { if (them) { sau++; history.pushState(st, ''); } else history.replaceState(st, ''); } catch (e) { /* bỏ qua */ }
  }
  function mo(st) {
    cu = document.activeElement;
    if (!hop) dung();
    if (!hop.parentNode) document.body.appendChild(hop);
    document.documentElement.classList.add('hd-mo');
    sau = 0; st.d = 1; ghi(st, true); ve(st);
  }
  function doi(st) { ghi(st, false); ve(st); }
  function vao(i) { var st = { hd: 'hinh', m: i }; ghi(st, true); ve(st); }
  function an() {
    if (phim) phim.dung();
    if (!hop || !hop.parentNode) return;
    hop.parentNode.removeChild(hop);
    document.documentElement.classList.remove('hd-mo');
    if (cu && cu.focus && document.contains(cu)) cu.focus();
  }
  function dong() { var n = sau; sau = 0; an(); if (n) try { history.go(-n); } catch (e) { /* bỏ qua */ } }
  window.addEventListener('popstate', function () {
    var st = history.state;
    if (!hop || !hop.parentNode) return;
    if (st && st.hd && sau > 1) { sau--; ve(st); } else { sau = 0; an(); }
  });

  function ve(st) {
    var v = st.hd === 'video';
    tabV.setAttribute('aria-pressed', String(v)); tabH.setAttribute('aria-pressed', String(!v));
    if (phim && !v) phim.dung();
    than.innerHTML = '';
    if (v) { if (!phim) phim = taoPhim(); than.appendChild(phim.khung); if (st.t != null) phim.toi(st.t); phim.san(); }
    else if (st.m == null) danhSach();
    else muc(st.m, st.b || 0);
    hop.scrollTop = 0;
    (v ? tabV : tabH).focus();
  }

  /* ---------- 🖼️ Bằng hình ---------- */
  function danhSach() {
    than.appendChild(el('h2', 'hd-ti', 'Em cần xem phần nào?'));
    var g = el('div', 'hd-luoi');
    MUC.forEach(function (m, i) {
      var b = btn('hd-the', null, function () { vao(i); });
      if (m.th) { var im = el('img'); im.src = IMG + m.th + '.webp'; im.alt = ''; im.width = 480; im.height = 270; im.setAttribute('loading', 'lazy'); im.decoding = 'async'; b.appendChild(im); }
      else b.appendChild(el('span', 'hd-em', m.em));
      add(b, add(el('span', 'hd-ten'), el('b', null, i + 1), document.createTextNode(m.t)));
      g.appendChild(b);
    });
    than.appendChild(g);
  }
  function muc(i, b) {
    var m = MUC[i], n = m.s ? m.s.length : 1, dau = el('div', 'hd-mdau');
    add(dau, btn('hd-nut', '◀ Các mục', function () { if (sau > 1) history.back(); else doi({ hd: 'hinh' }); }));
    if (m.v != null) dau.appendChild(btn('hd-nut', '🎬 Xem đoạn video', function () { doi({ hd: 'video', t: m.v }); }));
    add(than, dau, el('h2', 'hd-ti', (i + 1) + '. ' + m.t));
    if (m.s) {
      var s = m.s[b], hinh = el('div', 'hd-hinh'), pic = el('picture'), so = el('source'), im = el('img');
      so.media = '(max-width:640px)'; so.srcset = IMG + s[0] + '-m.webp';
      im.alt = 'Hình minh họa: ' + m.t; im.decoding = 'async'; add(pic, so, im); im.src = IMG + s[0] + '.webp';
      im.addEventListener('error', function () { pic.textContent = '⚠️ Không tải được hình. Em kiểm tra mạng rồi mở lại mục này.'; });
      add(hinh, pic); than.appendChild(hinh);
      if (n > 1) than.appendChild(el('p', 'hd-buoc', 'Bước ' + (b + 1) + ' / ' + n));
      than.appendChild(chu(el('p', 'hd-loi'), s[1]));
    } else if (m.l) {
      var ul = el('ul', 'hd-ds');
      m.l.forEach(function (x) {
        var li = el('li'), o = el('span', 'hd-ic'), ic = el('img'); ic.src = IMG + 'nut-' + x[0] + '.webp'; ic.alt = ''; o.appendChild(ic);
        ul.appendChild(add(li, o, add(el('span'), el('b', null, x[1]), el('small', null, x[2]))));
      });
      than.appendChild(ul);
    } else {
      var dl = el('ul', 'hd-ds hd-hoi');
      m.q.forEach(function (x) { dl.appendChild(add(el('li'), add(el('span'), el('b', null, x[0]), chu(el('small'), x[1])))); });
      than.appendChild(dl);
    }
    function sang(i2, b2) { return function () { doi({ hd: 'hinh', m: i2, b: b2 }); }; }
    var di = el('div', 'hd-di'), tr, sa;
    if (b > 0) tr = btn('hd-nut', '◀ Trước', sang(i, b - 1));
    else if (i > 0) tr = btn('hd-nut', '◀ Mục trước', sang(i - 1, MUC[i - 1].s ? MUC[i - 1].s.length - 1 : 0));
    if (b < n - 1) sa = btn('hd-nut hd-chinh', 'Tiếp ▶', sang(i, b + 1));
    else if (i < MUC.length - 1) sa = btn('hd-nut hd-chinh', 'Mục ' + (i + 2) + ': ' + MUC[i + 1].t + ' ▶', sang(i + 1, 0));
    else sa = btn('hd-nut hd-chinh', '✓ Em hiểu rồi', dong);
    than.appendChild(add(di, tr, sa));
  }

  /* ---------- 🎬 Video ---------- */
  function docPhuDe(txt) {
    var r = [], T = function (s) { var a = s.split(':'); return +a[0] * 3600 + +a[1] * 60 + parseFloat(a[2]); };
    txt.replace(/\r/g, '').split('\n\n').forEach(function (k) {
      var m = /([\d:.]+) --> ([\d:.]+)[^\n]*\n([\s\S]+)/.exec(k);
      if (m) r.push([T(m[1]), T(m[2]), m[3].trim()]);
    });
    return r;
  }
  function taoPhim() {
    var k = el('div', 'hd-phim'), man = el('div', 'hd-man'), v = el('video'), pd = el('p', 'hd-pd'), cau = [], cc = nho('rq-hd-cc') !== '0', td = 0, keo = false, cho = null;
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'none'; v.poster = 'huong-dan/poster.webp'; v.src = 'huong-dan/video.mp4';
    var tr = el('track'); tr.kind = 'subtitles'; tr.label = 'Tiếng Việt'; tr.srclang = 'vi'; tr.src = 'huong-dan/phu-de.vtt'; v.appendChild(tr);
    var to = btn('hd-to', '▶', bam, 'Phát video'), bao = el('p', 'hd-bao'); bao.setAttribute('role', 'status'); bao.hidden = true;
    v.addEventListener('click', bam);
    add(man, v, to, bao);
    pd.setAttribute('aria-live', 'off');
    var thanh = el('input', 'hd-thanh'); thanh.type = 'range'; thanh.min = 0; thanh.max = DAI; thanh.step = 0.5; thanh.value = 0; thanh.setAttribute('aria-label', 'Tua video');
    var tg = el('span', 'hd-gio', '0:00 / ' + gio(DAI));
    var pl = btn('hd-dk hd-pl', '▶', bam, 'Phát'), lui = btn('hd-dk', '⏪ 10', function () { nhay(-10); }, 'Lùi 10 giây'), nhanh = btn('hd-dk', '10 ⏩', function () { nhay(10); }, 'Tới 10 giây');
    var tdo = btn('hd-dk', 'Tốc độ 1×', function () { td = (td + 1) % TOCDO.length; toc(); }), ncc = btn('hd-dk', '', function () { cc = !cc; nho('rq-hd-cc', cc ? '1' : '0'); veCC(); }), day = btn('hd-dk', '⛶ Phóng to', toan, 'Toàn màn hình');
    function toc() { v.playbackRate = v.defaultPlaybackRate = TOCDO[td]; tdo.textContent = 'Tốc độ ' + String(TOCDO[td]).replace('.', ',') + '×'; tdo.classList.toggle('hd-bat', td !== 0); }
    function veCC() { ncc.textContent = 'Phụ đề: ' + (cc ? 'BẬT' : 'TẮT'); ncc.setAttribute('aria-pressed', String(cc)); ncc.classList.toggle('hd-bat', cc); pd.hidden = !cc; if (!cc) k.classList.add('hd-kcc'); else k.classList.remove('hd-kcc'); chuDe(); }
    var hien = null;
    function chuDe() {
      var t = v.currentTime, s = '';
      for (var i = 0; i < cau.length; i++) if (t >= cau[i][0] - 0.02 && t < cau[i][1]) s = cau[i][2];
      if (s !== hien) { hien = s; pd.textContent = s; }
    }
    function ve2() {
      var t = keo ? +thanh.value : v.currentTime, d = v.duration || DAI;
      if (!keo) thanh.value = t;
      thanh.style.setProperty('--p', (t / d * 100).toFixed(2) + '%'); thanh.setAttribute('aria-valuetext', gio(t));
      tg.textContent = gio(t) + ' / ' + gio(d);
      chuDe();
      var c = 0; PHAN.forEach(function (p, i) { if (t >= p[0] - 0.05) c = i; });
      [].forEach.call(ds.children, function (b, i) { if ((i === c) !== (b.getAttribute('aria-pressed') === 'true')) b.setAttribute('aria-pressed', String(i === c)); });
    }
    function trang() {
      var p = !v.paused && !v.ended; pl.textContent = p ? '⏸' : (v.ended ? '↺' : '▶'); pl.setAttribute('aria-label', p ? 'Dừng' : 'Phát');
      to.hidden = p; to.textContent = v.ended ? '↺' : '▶'; if (p) thongBao('');
    }
    function thongBao(s) { bao.textContent = s; bao.hidden = !s; }
    function phat() { if (v.error) { var t = v.currentTime; v.load(); cho = t; apCho(); } var p = v.play(); if (p && p.catch) p.catch(function () { trang(); }); if (v.readyState < 3) thongBao('Đang tải video…'); }
    function bam() { if (v.paused || v.ended) phat(); else v.pause(); }
    /* Tua khi video chưa tải: nhớ lại, có thông tin video mới nhảy tới */
    function apCho() { if (cho != null && v.readyState >= 1) { var t = cho; cho = null; v.currentTime = Math.min(t, (v.duration || DAI) - 0.2); ve2(); } }
    function toi(t) { t = Math.max(0, Math.min(DAI - 0.5, t)); cho = t; if (v.readyState >= 1) apCho(); else { v.preload = 'metadata'; if (v.networkState !== 2) v.load(); thanh.value = t; } }
    function nhay(d) { toi((cho != null ? cho : v.currentTime) + d); }
    function toan() {
      var f = document.fullscreenElement || document.webkitFullscreenElement;
      if (f) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      var r = k.requestFullscreen || k.webkitRequestFullscreen;
      if (r) { var p = r.call(k); if (p && p.then) p.then(function () { try { var o = screen.orientation.lock('landscape'); if (o && o.catch) o.catch(function () {}); } catch (e) { /* bỏ qua */ } }, function () {}); }
      else if (v.webkitEnterFullscreen) { if (v.readyState >= 1) v.webkitEnterFullscreen(); else phat(); }
    }
    function doiToan() { var f = (document.fullscreenElement || document.webkitFullscreenElement) === k; k.classList.toggle('hd-full', f); day.textContent = f ? '⛶ Thu nhỏ' : '⛶ Phóng to'; }
    document.addEventListener('fullscreenchange', doiToan); document.addEventListener('webkitfullscreenchange', doiToan);
    /* iPhone mở trình phát riêng của máy: dùng phụ đề của video */
    v.addEventListener('webkitbeginfullscreen', function () { if (tr.track) tr.track.mode = cc ? 'showing' : 'hidden'; });
    v.addEventListener('webkitendfullscreen', function () { if (tr.track) tr.track.mode = 'disabled'; });
    ['play', 'pause', 'ended'].forEach(function (n) { v.addEventListener(n, trang); });
    v.addEventListener('timeupdate', ve2); v.addEventListener('seeked', ve2);
    v.addEventListener('loadedmetadata', function () { thanh.max = v.duration; toc(); apCho(); ve2(); });
    v.addEventListener('waiting', function () { thongBao('Đang tải video…'); });
    v.addEventListener('playing', function () { thongBao(''); });
    v.addEventListener('error', function () { trang(); thongBao('Không tải được video. Em kiểm tra mạng rồi bấm ▶ lại.'); });
    thanh.addEventListener('input', function () { keo = true; ve2(); });
    thanh.addEventListener('change', function () { keo = false; toi(+thanh.value); });
    var ds = el('div', 'hd-phan');
    PHAN.forEach(function (p) { ds.appendChild(btn('hd-pb', gio(p[0]) + ' ' + p[1], function () { toi(p[0]); phat(); k.scrollIntoView && hop.scrollTo(0, 0); })); });
    var hang = add(el('div', 'hd-dkh'), lui, pl, nhanh, tg, tdo, ncc, day);
    add(k, man, pd, thanh, hang);
    veCC(); trang();
    var khung = add(el('div'), k, el('h2', 'hd-ti', 'Chọn phần em muốn xem'), ds);
    return { khung: khung, toi: toi, dung: function () { if (!v.paused) v.pause(); }, san: function () {
      ve2();
      if (!cau.length) fetch('huong-dan/phu-de.vtt').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (s) { cau = docPhuDe(s); chuDe(); }).catch(function () { /* thiếu phụ đề vẫn xem được */ });
    } };
  }

  /* ---------- Cho js/login.js gọi ---------- */
  window.rqHuongDan = {
    mo: mo,
    /* hai ô lớn trong khung chọn lớp */
    o: function () {
      var w = el('div', 'hd-moi'), h = el('div', 'hd-hai');
      function o(ic, t, d, st) { var b = btn('hd-o', null, function () { mo({ hd: st }); }); return add(b, el('span', 'hd-oic', ic), add(el('span'), el('b', null, t), el('small', null, d))); }
      add(h, o('🎬', 'Xem video hướng dẫn', '4 phút, có phụ đề', 'video'), o('🖼️', 'Hướng dẫn bằng hình', 'Chọn đúng phần em cần', 'hinh'));
      return add(w, el('p', 'login-sub', 'Lần đầu vào web? Em xem cách học ở đây:'), h);
    },
    /* nút nhỏ khi đã đăng nhập / xem thử */
    nut: function () { return btn('chip', '❓ Hướng dẫn', function () { mo({ hd: 'hinh' }); }); }
  };
  try { if (history.state && history.state.hd) history.replaceState(null, ''); } catch (e) { /* bỏ qua */ }
  var h0 = location.hash;
  if (h0 === '#huong-dan' || h0 === '#video-huong-dan') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ } mo({ hd: h0 === '#huong-dan' ? 'hinh' : 'video' }); }
})();
