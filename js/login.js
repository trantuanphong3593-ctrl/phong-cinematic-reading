/* =====================================================================
   ĐĂNG NHẬP Ở MENU: học sinh chọn lớp rồi bấm vào tên mình.
   - Danh sách lớp lấy ở site.json -> "classes".
   - Họ tên KHÔNG nằm trong mã web: lấy từ Google Sheet của thầy qua máy chủ Apps Script
     (GET apiUrl?lop=9/5 -> { ok, students: [{ stt, ten }] }), chỉ khi học sinh chọn lớp.
   - Lưu trên máy: localStorage "rq-who" = { lop, stt, ten }. Ô gửi điểm ở mọi bài tự dùng thông tin này.
   - Đã đăng nhập: chỉ hiện bài đúng khối của lớp (ẩn nút chọn khối). Thầy cô / khách xem được mọi khối.
     Máy chủ cũng chặn điểm nộp sai khối (thuộc tính BAI_KHOI của Apps Script).
   - Chưa có apiUrl (bản chạy thử trên claude.ai) thì không hiện phần đăng nhập, menu chạy như cũ.
   ===================================================================== */
(function () {
  'use strict';
  var WHO = 'rq-who', GUEST = 'rq-guest';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var apiUrl = '', classes = [], box = $('login'), main = document.querySelector('.menu-main'), filter = $('filter');

  function who() { var w = get(WHO); return w && w.ten && w.lop && w.stt ? w : null; }
  function gradeOf(lop) { var m = /^(\d)/.exec(lop || ''); return m ? m[1] : 'all'; }
  function showLessons(on) { main.hidden = !on; filter.hidden = !on; }
  function pickGrade(g) { // lọc bài theo khối của lớp vừa đăng nhập
    var b = document.querySelector('#filter .chip[data-grade="' + g + '"]');
    if (b) b.click();
  }

  /* Đã đăng nhập: lời chào + nút đổi người */
  function hello(w) {
    box.innerHTML = '';
    box.className = 'login login-hello';
    var p = el('p', 'login-hi');
    p.append('👋 Xin chào ', el('b', null, w.ten), ' · Lớp ' + w.lop + ' · STT ' + w.stt);
    var out = el('button', 'chip', 'Đổi người');
    out.type = 'button';
    out.addEventListener('click', function () { try { localStorage.removeItem(WHO); } catch (e) { /* bỏ qua */ } chooseClass(); });
    box.append(p, out);
    box.hidden = false;
    showLessons(true);
    // Học sinh chỉ thấy bài đúng khối của lớp mình: chọn sẵn khối, ẩn nút đổi khối.
    var g = gradeOf(w.lop);
    if (g !== 'all') { pickGrade(g); filter.hidden = true; box.appendChild(el('p', 'login-only', '📚 Các bài dành cho lớp ' + g)); }
  }

  /* Bước 1: chọn lớp */
  function chooseClass() {
    showLessons(false);
    box.innerHTML = '';
    box.className = 'login';
    box.append(el('h2', 'login-title', 'Em học lớp nào?'));
    var row = el('div', 'login-classes');
    classes.forEach(function (c) {
      var b = el('button', 'login-class', c);
      b.type = 'button'; b.dataset.lop = c;
      b.addEventListener('click', function () { chooseName(c); });
      row.appendChild(b);
    });
    box.appendChild(row);
    var g = el('button', 'login-guest', 'Thầy cô / khách: xem bài (không gửi điểm)');
    g.type = 'button';
    g.addEventListener('click', function () { sset(GUEST, '1'); box.hidden = true; showLessons(true); });
    box.appendChild(g);
    box.hidden = false;
  }

  /* Bước 2: bấm vào tên mình */
  function chooseName(lop) {
    box.innerHTML = '';
    box.append(el('h2', 'login-title', 'Lớp ' + lop + ': bấm vào tên của em'));
    var st = el('p', 'login-status', 'Đang tải danh sách lớp...');
    st.setAttribute('role', 'status');
    box.appendChild(st);
    var back = el('button', 'chip', '◀ Chọn lớp khác');
    back.type = 'button';
    back.addEventListener('click', chooseClass);
    roster(lop).then(function (list) {
      st.remove();
      if (!list.length) { box.append(el('p', 'login-status', 'Lớp này chưa có danh sách. Em báo thầy/cô nhé.'), back); return; }
      var grid = el('div', 'login-names');
      list.forEach(function (s) {
        var b = el('button', 'login-name');
        b.type = 'button'; b.dataset.stt = s.stt;
        b.append(el('span', 'login-stt', String(s.stt)), document.createTextNode(s.ten));
        b.addEventListener('click', function () { confirmName(lop, s); });
        grid.appendChild(b);
      });
      box.append(grid, back);
    }).catch(function () {
      st.textContent = 'Không tải được danh sách (kiểm tra mạng rồi thử lại).';
      var again = el('button', 'chip', 'Thử lại');
      again.type = 'button';
      again.addEventListener('click', function () { chooseName(lop); });
      box.append(again, back);
    });
  }

  /* Bước 3: xác nhận, tránh bấm nhầm tên bạn */
  function confirmName(lop, s) {
    box.innerHTML = '';
    var q = el('h2', 'login-title');
    q.append('Em là ', el('b', null, s.ten), '?');
    var info = el('p', 'login-status', 'Lớp ' + lop + ' · Số thứ tự ' + s.stt);
    var yes = el('button', 'login-class login-yes', '✓ Đúng, em đây');
    yes.type = 'button';
    yes.addEventListener('click', function () {
      put(WHO, { lop: lop, stt: String(s.stt), ten: s.ten });
      hello(who());
    });
    var no = el('button', 'chip', 'Không, chọn lại');
    no.type = 'button';
    no.addEventListener('click', function () { chooseName(lop); });
    var row = el('div', 'login-classes');
    row.append(yes, no);
    box.append(q, info, row);
  }

  /* Lấy danh sách một lớp từ máy chủ (nhớ tạm trong phiên để không tải lại) */
  function roster(lop) {
    var key = 'rq-roster-' + lop, c = sget(key);
    if (c) { try { return Promise.resolve(JSON.parse(c)); } catch (e) { /* tải lại */ } }
    return fetch(apiUrl + '?lop=' + encodeURIComponent(lop), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d || d.ok !== true || !Array.isArray(d.students)) throw new Error('bad');
        var list = d.students.filter(function (s) { return s && /^\d{1,2}$/.test(String(s.stt)) && typeof s.ten === 'string' && s.ten.trim(); })
          .map(function (s) { return { stt: +s.stt, ten: s.ten.trim().slice(0, 60) }; })
          .sort(function (a, b) { return a.stt - b.stt; });
        sset(key, JSON.stringify(list));
        return list;
      });
  }

  if (!box || !main) return;
  fetch('site.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (s) {
    var u = String((s && s.apiUrl) || '').trim();
    apiUrl = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : '';
    classes = Array.isArray(s && s.classes) ? s.classes.filter(function (c) { return typeof c === 'string' && /^[0-9A-Za-z\/._]{1,12}$/.test(c); }) : [];
    if (!apiUrl || !classes.length) return;              // bản chạy thử: không đăng nhập
    var w = who();
    if (w) hello(w);
    else if (sget(GUEST)) showLessons(true);
    else chooseClass();
  }).catch(function () { /* không đọc được site.json: menu chạy như cũ */ });
})();
