/* =====================================================================
   ĐĂNG NHẬP Ở MENU: học sinh chọn lớp rồi bấm vào tên mình.
   - Danh sách lớp lấy ở site.json -> "classes".
   - Họ tên KHÔNG nằm trong mã web: lấy từ Google Sheet của thầy qua máy chủ Apps Script
     (GET apiUrl?lop=9/5 -> { ok, students: [{ stt, ten }] }), chỉ khi học sinh chọn lớp.
   - Lưu trên máy: localStorage "rq-who" = { lop, stt, ten }. Ô gửi điểm ở mọi bài tự dùng thông tin này.
   - "Lớp khác" (site.json -> "otherClasses": ["6","7","8","9"]): học sinh không có trong danh sách
     bấm "Lớp 7 khác" rồi gõ họ và tên. Lưu rq-who = { lop: "7", ten, khac: true } (không có STT);
     ô gửi điểm gửi họ tên thay cho STT (máy chủ ghi vào cột "Họ tên (lớp khác)").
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

  var apiUrl = '', classes = [], others = [], box = $('login'), main = document.querySelector('.menu-main'), filter = $('filter');

  function who() { var w = get(WHO); return w && w.ten && w.lop && (w.stt || w.khac) ? w : null; }
  /* TV đời cũ không hiểu \p{L}: dựng bằng RegExp, lỗi thì dùng bảng chữ Latin + tiếng Việt */
  var NAME_RE = (function () { try { return new RegExp("^\\p{L}[\\p{L}\\p{M} .'-]{1,59}$", 'u'); }
    catch (e) { return /^[A-Za-z\u00C0-\u024F\u1E00-\u1EFF][A-Za-z\u00C0-\u024F\u1E00-\u1EFF\u0300-\u036F .'-]{1,59}$/; } })();
  /* Họ tên gõ tay: gọn khoảng trắng, viết hoa chữ đầu mỗi tiếng; trả '' nếu không hợp lệ (máy chủ kiểm lại) */
  function cleanName(s) {
    var t = String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().split(' ').map(function (x) {
      return x.charAt(0).toLocaleUpperCase('vi') + x.slice(1).toLocaleLowerCase('vi'); }).join(' ');
    return NAME_RE.test(t) && t.split(' ').length >= 2 ? t : '';
  }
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
    p.append('👋 Xin chào ', el('b', null, w.ten), w.khac ? ' · Lớp ' + w.lop + ' khác' : ' · Lớp ' + w.lop + ' · STT ' + w.stt);
    var out = el('button', 'chip', 'Đổi người');
    out.type = 'button';
    out.addEventListener('click', function () { try { localStorage.removeItem(WHO); } catch (e) { /* bỏ qua */ } chooseClass(); });
    box.append(p, out);
    huongDan('nut');
    box.hidden = false;
    showLessons(true);
    // Học sinh chỉ thấy bài đúng khối của lớp mình: chọn sẵn khối, ẩn nút đổi khối.
    var g = gradeOf(w.lop);
    if (g !== 'all') { pickGrade(g); filter.hidden = true; box.appendChild(el('p', 'login-only', '📚 Các bài dành cho lớp ' + g)); }
  }

  /* Hướng dẫn học sinh (js/huong-dan.js): 'o' = hai ô lớn khi chọn lớp, 'nut' = nút nhỏ khi đã vào */
  function huongDan(kieu) { if (window.rqHuongDan) box.appendChild(window.rqHuongDan[kieu]()); }
  /* Thầy cô / khách: xem mọi bài, chỉ còn nút hướng dẫn */
  function guest() { box.innerHTML = ''; box.className = 'login login-hello'; huongDan('nut'); box.hidden = !box.firstChild; showLessons(true); }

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
    if (others.length) {
      box.appendChild(el('p', 'login-sub', 'Không có tên trong các lớp trên? Chọn khối của em rồi nhập họ tên:'));
      var row2 = el('div', 'login-classes login-others');
      others.forEach(function (g) {
        var b = el('button', 'login-class login-other', 'Lớp ' + g + ' khác');
        b.type = 'button'; b.dataset.khac = g;
        b.addEventListener('click', function () { typeName(g); });
        row2.appendChild(b);
      });
      box.appendChild(row2);
    }
    huongDan('o');
    var g = el('button', 'login-guest', 'Thầy cô / khách: xem bài (không gửi điểm)');
    g.type = 'button';
    g.addEventListener('click', function () { sset(GUEST, '1'); guest(); });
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

  /* Lớp khác: gõ họ và tên */
  function typeName(g, value) {
    box.innerHTML = '';
    box.append(el('h2', 'login-title', 'Lớp ' + g + ' khác: nhập họ và tên của em'));
    var f = el('form', 'login-form');
    f.noValidate = true; f.setAttribute('autocomplete', 'off');
    var inp = el('input', 'login-input');
    inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'Ví dụ: Nguyễn Văn An'; inp.value = value || '';
    inp.setAttribute('aria-label', 'Họ và tên'); inp.setAttribute('autocapitalize', 'words'); inp.spellcheck = false;
    var go = el('button', 'login-class login-yes', 'Vào học ▶'); go.type = 'submit';
    var err = el('p', 'login-status'); err.setAttribute('role', 'status');
    f.append(inp, go);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = cleanName(inp.value);
      if (!t) { err.textContent = 'Em ghi đủ họ và tên (ít nhất 2 chữ), chỉ dùng chữ cái.'; inp.focus(); return; }
      confirmOther(g, t);
    });
    var back = el('button', 'chip', '◀ Chọn lớp khác'); back.type = 'button';
    back.addEventListener('click', chooseClass);
    box.append(f, err, back);
    inp.focus();
  }
  function confirmOther(g, ten) {
    box.innerHTML = '';
    var q = el('h2', 'login-title');
    q.append('Em là ', el('b', null, ten), '?');
    var info = el('p', 'login-status', 'Lớp ' + g + ' khác · điểm sẽ ghi theo họ tên này');
    var yes = el('button', 'login-class login-yes', '✓ Đúng, em đây'); yes.type = 'button';
    yes.addEventListener('click', function () { put(WHO, { lop: g, ten: ten, khac: true }); hello(who()); });
    var no = el('button', 'chip', 'Sửa lại tên'); no.type = 'button';
    no.addEventListener('click', function () { typeName(g, ten); });
    var row = el('div', 'login-classes'); row.append(yes, no);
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
    others = Array.isArray(s && s.otherClasses) ? s.otherClasses.filter(function (c) { return typeof c === 'string' && /^\d$/.test(c); }) : [];
    if (!apiUrl || !classes.length) return;              // bản chạy thử: không đăng nhập
    var w = who();
    if (w) hello(w);
    else if (sget(GUEST)) guest();
    else chooseClass();
  }).catch(function () { /* không đọc được site.json: menu chạy như cũ */ });
})();
