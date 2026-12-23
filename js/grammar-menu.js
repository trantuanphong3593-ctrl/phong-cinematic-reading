/* ✏️ TAB GRAMMAR ở trang danh sách (23/12/2026): đọc grammar/index.json, xếp chủ điểm theo khối lớp 6–9.
   Theo cùng nút lọc khối của menu.js (sự kiện menu:grade); học sinh đã đăng nhập chỉ thấy khối của mình.
   Thêm chủ điểm mới: thêm 1 mục vào grammar/index.json ("grades": khối nào học, kèm nhãn).
   Sao: rq-grammar-v1 = { "<chủ điểm>": { "<lớp|stt>": { story, st: [...], quiz } } } (game tự ghi trên máy). Mở thẳng tab này: index.html#grammar */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, box = $('grammar'), tabs = $('subjectTabs');
  if (!box || !tabs) return;
  var topics = null, grade = 'all', on = location.hash === '#grammar';
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }
  function me() { var w = rd('rq-who') || {}; return !w.lop || !(w.stt || w.ten) ? 'khach' : (w.khac || !w.stt) ? w.lop + '|' + String(w.ten).trim().toLowerCase() : w.lop + '|' + w.stt; }
  function stars(id) { var p = ((rd('rq-grammar-v1') || {})[id] || {})[me()] || {}; return (p.story ? 1 : 0) + ((p.st || []).length >= 4 ? 1 : 0) + (p.played ? 1 : 0); }

  function card(t, g) {
    var li = el('li'), a = el('a', 'lesson-card'), n = stars(t.id);
    a.href = /^game\/[\w-]+\.html$/.test(t.href) ? t.href : '#grammar';
    var cv = el('div', 'lesson-cover'), im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.width = 160; im.height = 90;
    im.onerror = function () { cv.className += ' no-cover'; cv.innerHTML = ''; cv.appendChild(el('span', 'lesson-cover-num', t.title)); }; im.src = t.cover; cv.appendChild(im);
    if (n >= 3) cv.appendChild(el('span', 'done-badge', '✓ Đã hoàn thành'));
    var b = el('div', 'card-body'), m = el('p', 'card-meta', 'Grammar · Lớp ' + g);
    if (n) { var s = el('span', 'lesson-stars', ' ' + '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n)); s.setAttribute('aria-label', n + ' trên 3 sao'); m.appendChild(s); }
    var tg = el('p', 'tags'); tg.appendChild(el('span', 'tag level', t.grades[g])); (t.parts || []).forEach(function (x) { tg.appendChild(el('span', 'tag', x)); });
    b.appendChild(m); b.appendChild(el('h2', '', t.title + ' · ' + t.title_vi)); b.appendChild(el('p', 'hook', t.hook_vi)); b.appendChild(tg); b.appendChild(el('span', 'go', n ? 'Học tiếp ▶' : 'Vào học ▶'));
    a.appendChild(cv); a.appendChild(b); li.appendChild(a); return li;
  }
  function render() {
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-subject') === 'grammar') === on)); });
    document.body.classList.toggle('show-grammar', on); box.hidden = !on; if (!on) return;
    box.innerHTML = '';
    if (!topics) { box.appendChild(el('p', 'menu-count', 'Đang tải…')); return; }
    ['6', '7', '8', '9'].filter(function (g) { return grade === 'all' || grade === g; }).forEach(function (g) {
      var list = topics.filter(function (t) { return t.grades && t.grades[g]; }), sec = el('section', 'gr-block'); sec.setAttribute('data-gr', g);
      var h = el('h2', 'gr-head'); h.appendChild(el('b', '', 'LỚP ' + g)); h.appendChild(el('span', '', list.length ? list.length + ' chủ điểm' : 'Thầy sẽ thêm sớm')); sec.appendChild(h);
      if (list.length) { var ul = el('ul', 'lesson-grid'); list.forEach(function (t) { ul.appendChild(card(t, g)); }); sec.appendChild(ul); }
      box.appendChild(sec);
    });
  }
  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; on = b.getAttribute('data-subject') === 'grammar';
    try { history.replaceState(null, '', location.pathname + location.search + (on ? '#grammar' : '')); } catch (x) { /* bỏ qua */ } render();
  });
  document.addEventListener('menu:grade', function (e) { grade = e.detail; render(); });
  window.addEventListener('pageshow', render);
  fetch('grammar/index.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { topics = d.topics || []; render(); }).catch(function () { topics = []; if (on) { render(); box.insertBefore(el('p', 'empty', 'Không tải được phần Grammar. Kiểm tra mạng rồi tải lại trang.'), box.firstChild); } });
  render();
})();
