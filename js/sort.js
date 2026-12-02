/* Xếp thẻ vào 2 cột sau khi đọc (ví dụ: THEN / NOW, Duong / Akiko).
   Dữ liệu trong lesson.json: "sort": { title, title_vi, columns: [{id, label, label_vi}], cards: [{en, col}] }.
   Chạm thẻ rồi chạm cột (điện thoại); máy tính kéo thả được. Lần "Kiểm tra" đầu tiên tính sao.
   Mở thẳng: lesson.html?id=bai-03#xep-the */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RQ = window.RQ || {};
  var store = RQ.store || { get: function () { return null; }, set: function () {} };
  var lesson = null, data = null, key = '', st = null, order = [], picked = null, drag = null;

  function sfx(n) { var RS = window.RetroSound; if (RS && !RS.muted) { try { RS.unlock(); RS.play(n); } catch (e) {} } }
  function load() {
    var s = null;
    try { s = JSON.parse(store.get(key) || 'null'); } catch (e) { s = null; }
    s = s && typeof s === 'object' ? s : {};
    return { place: s.place || {}, checked: !!s.checked, first: s.first == null ? null : s.first, result: s.result || null, order: s.order || null };
  }
  function save() { try { store.set(key, JSON.stringify(st)); } catch (e) {} }

  function shuffle(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function cardEl(i) {
    var c = data.cards[i], b = document.createElement('button');
    b.type = 'button';
    b.className = 'scard';
    b.dataset.i = i;
    b.textContent = c.en;
    var res = st.result && st.result[i];
    if (res === true) b.classList.add('ok');
    if (res === false) b.classList.add('bad');
    if (picked === i) b.classList.add('picked');
    b.addEventListener('click', function (e) {
      if (b._dragged) { b._dragged = false; return; }
      e.stopPropagation();
      // Đang cầm một thẻ mà chạm vào thẻ nằm trong cột: đặt thẻ đang cầm vào cột đó.
      if (picked != null && picked !== i && st.place[i] != null) { place(picked, st.place[i]); return; }
      if (st.result && st.result[i] === true) return;     // thẻ đúng thì giữ nguyên
      if (st.place[i] != null && picked == null) { unplace(i); return; }
      picked = picked === i ? null : i;
      sfx('blip');
      render();
    });
    b.addEventListener('pointerdown', function (e) { startDrag(e, i, b); });
    return b;
  }
  function unplace(i) { delete st.place[i]; if (st.result) delete st.result[i]; picked = null; save(); sfx('blip'); render(); }
  function place(i, col) {
    st.place[i] = col; if (st.result) delete st.result[i];
    picked = null; save(); sfx('pop'); render();
  }

  /* ---------- Kéo thả (chuột hoặc ngón tay) ---------- */
  function startDrag(e, i, el) {
    if (e.button && e.button !== 0) return;
    if (st.result && st.result[i] === true) return;
    drag = { i: i, el: el, x0: e.clientX, y0: e.clientY, ghost: null, id: e.pointerId };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp, { once: true });
    document.addEventListener('pointercancel', onUp, { once: true });
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.ghost && Math.abs(dx) + Math.abs(dy) < 8) return;
    if (!drag.ghost) {
      var g = drag.el.cloneNode(true);
      g.className = 'scard ghost';
      var r = drag.el.getBoundingClientRect();
      g.style.width = r.width + 'px';
      document.body.appendChild(g);
      drag.ghost = g; drag.w = r.width; drag.h = r.height;
      drag.el.classList.add('dragging');
    }
    e.preventDefault();
    drag.ghost.style.left = (e.clientX - drag.w / 2) + 'px';
    drag.ghost.style.top = (e.clientY - drag.h / 2) + 'px';
    var over = colAt(e.clientX, e.clientY);
    Array.prototype.forEach.call(document.querySelectorAll('.scol'), function (c) { c.classList.toggle('over', c === over); });
  }
  function colAt(x, y) {
    var hit = null;
    Array.prototype.forEach.call(document.querySelectorAll('.scol'), function (c) {
      var r = c.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) hit = c;
    });
    return hit;
  }
  function onUp(e) {
    document.removeEventListener('pointermove', onMove);
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.ghost) return;
    d.el._dragged = true;
    setTimeout(function () { d.el._dragged = false; }, 0);
    d.ghost.remove();
    Array.prototype.forEach.call(document.querySelectorAll('.scol'), function (c) { c.classList.remove('over'); });
    var over = colAt(e.clientX, e.clientY);
    if (over) place(d.i, over.dataset.col); else if (st.place[d.i] != null && $('srtPool').contains(document.elementFromPoint(e.clientX, e.clientY))) unplace(d.i); else render();
  }

  /* ---------- Vẽ ---------- */
  function render() {
    var pool = $('srtPool'), cols = $('srtCols');
    pool.innerHTML = ''; cols.innerHTML = '';
    var left = 0;
    order.forEach(function (i) { if (st.place[i] == null) { pool.appendChild(cardEl(i)); left++; } });
    if (!left) { var p = document.createElement('p'); p.className = 'pool-empty'; p.textContent = 'Đã đặt hết thẻ. Bấm Kiểm tra!'; pool.appendChild(p); }
    data.columns.forEach(function (c) {
      var col = document.createElement('div');
      col.className = 'scol' + (picked != null ? ' can-drop' : '');
      col.dataset.col = c.id;
      col.setAttribute('role', 'button');
      col.tabIndex = 0;
      col.setAttribute('aria-label', 'Cột ' + c.label + (c.label_vi ? ' (' + c.label_vi + ')' : '') + (picked != null ? ': chạm để đặt thẻ' : ''));
      var h = document.createElement('div');
      h.className = 'scol-head';
      h.innerHTML = '<b></b><span></span>';
      h.querySelector('b').textContent = c.label;
      h.querySelector('span').textContent = c.label_vi || '';
      col.appendChild(h);
      var list = document.createElement('div');
      list.className = 'scol-list';
      order.forEach(function (i) { if (st.place[i] === c.id) list.appendChild(cardEl(i)); });
      col.appendChild(list);
      var drop = function () { if (picked != null) place(picked, c.id); };
      col.addEventListener('click', drop);
      col.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(); } });
      cols.appendChild(col);
    });
    var all = Object.keys(st.place).length === data.cards.length;
    var done = st.result && data.cards.every(function (_, i) { return st.result[i] === true; });
    var hasWrong = !!st.result && data.cards.some(function (_, i) { return st.result[i] === false; });
    $('srtCheck').disabled = !all || !!done;
    $('srtCheck').hidden = !!done || hasWrong;
    $('srtRetry').hidden = !hasWrong;
    $('srtDone').hidden = !st.checked;            // đã kiểm tra một lần là xem được kết quả
  }

  function check() {
    var right = 0;
    st.result = {};
    data.cards.forEach(function (c, i) { var ok = st.place[i] === c.col; st.result[i] = ok; if (ok) right++; });
    if (!st.checked) {
      st.checked = true; st.first = right;
      if (window.Stars) window.Stars.set(lesson.id, 'sort', { right: right, total: data.cards.length });
    }
    save();
    var r = $('srtResult');
    r.hidden = false;
    if (right === data.cards.length) {
      r.textContent = '✓ Xếp đúng hết ' + right + '/' + data.cards.length + ' thẻ!' + (st.first === right ? ' Ngay lần đầu, giỏi quá!' : '');
      sfx('success');
    } else {
      r.textContent = 'Đúng ' + right + '/' + data.cards.length + ' thẻ. Thẻ đỏ đang ở sai cột: chạm thẻ đó để đưa về rồi xếp lại.';
      sfx('wrong');
    }
    render();
  }
  function retryWrong() {
    data.cards.forEach(function (_, i) { if (st.result && st.result[i] === false) { delete st.place[i]; delete st.result[i]; } });
    $('srtResult').hidden = true;
    save(); render();
  }

  function show() {
    if (!data) { if (window.Stars) window.Stars.showDone(lesson); return; }
    if (window.Reading) window.Reading.showOnly('sortView');
    try { history.replaceState(null, '', '#xep-the'); } catch (e) {}
    $('srtQ').textContent = data.title || 'Sort the cards';
    $('srtQvi').textContent = data.title_vi ? ' ' + data.title_vi : '';
    $('srtResult').hidden = !st.result;
    if (st.result) {
      var right = data.cards.filter(function (c, i) { return st.result[i] === true; }).length;
      $('srtResult').textContent = right === data.cards.length ? '✓ Xếp đúng hết ' + right + '/' + data.cards.length + ' thẻ!' : 'Đúng ' + right + '/' + data.cards.length + ' thẻ.';
    }
    render();
  }

  function init(d) {
    lesson = d;
    data = d.sort && d.sort.cards && d.sort.columns ? d.sort : null;
    if (!data) return;
    key = 'rq-sort-' + (RQ.lessonId || d.id);
    st = load();
    if (!st.order || st.order.length !== data.cards.length) { st.order = shuffle(data.cards.length); save(); }
    order = st.order;
  }

  $('srtCheck').addEventListener('click', check);
  $('srtRetry').addEventListener('click', retryWrong);
  $('srtDone').addEventListener('click', function () { if (window.Stars) window.Stars.showDone(lesson); });
  $('srtBack').addEventListener('click', function () { if (window.Reading) window.Reading.showRead('paneQuestions'); });
  $('srtPool').addEventListener('click', function () { if (picked != null && st.place[picked] != null) unplace(picked); });
  $('dnRead').addEventListener('click', function () { if (window.Book) window.Book.show(); });

  window.Sort = { show: show };
  document.addEventListener('lesson:loaded', function (e) { init(e.detail); });
})();
