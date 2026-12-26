/* =====================================================================
   SAO VÀ HUY HIỆU RETRO cho phần đọc (chỉ lưu trên máy, không đăng nhập).
   Lưu ở localStorage "rq-stars-<id>". Các phần khác gọi:
     Stars.set(id, 'hunt', { n: 5, total: 8 })   // săn từ
     Stars.set(id, 'checks', { first: 3, passed: 4, total: 4 })  // câu hỏi chốt (first = đúng ngay lần đầu)
     Stars.set(id, 'quiz', { right: 7, total: 8 })   // câu hỏi đọc hiểu
     Stars.set(id, 'evidence', { right: 6, total: 8 })   // chạm câu làm bằng chứng
     Stars.set(id, 'sort', { right: 8, total: 8 })   // xếp thẻ (lần kiểm tra đầu)
     Stars.set(id, 'story', 1)   // xem hết truyện
   Stars.summary(id) -> { stars: 0..3, badges: [...], parts: {...} }
   Stars.icon(badgeId) -> canvas huy hiệu pixel 16x16
   ===================================================================== */
(function () {
  'use strict';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function load(id) {
    var s = null;
    try { s = JSON.parse(get('rq-stars-' + id) || 'null'); } catch (e) { s = null; }
    return s && typeof s === 'object' ? s : {};
  }
  function frac(p, a, b) { return p && p[b] ? Math.min(1, (p[a] || 0) / p[b]) : 0; }
  // Giữ kết quả tốt nhất (làm lại không làm mất sao đã có).
  function better(old, v, k) {
    if (typeof v !== 'object' || !old || typeof old !== 'object') return v;
    var keys = { hunt: 'n', checks: 'first', quiz: 'right', evidence: 'right', sort: 'right' };
    var f = keys[k];
    if (!f) return v;
    return (v[f] || 0) >= (old[f] || 0) ? v : old;
  }
  /* Bài 1–3 (23/12/2026): xem hết truyện = bước 1 của phần khóa tab 4 + 5 và sao trên 🗺️ bản đồ, tính theo TỪNG HỌC SINH.
     Cùng dữ liệu với src/gate/Gate.jsx: rq-gate-v1 = { "<bài>": { "<lớp|stt>": { intro, game, practice, ok } } }.
     Gửi lên Google Sheet khi học sinh mở phần 2 (game/lop9-hoc.html tự gửi các bước còn thiếu). */
  function gateStory(id) {
    if (!/^bai-0[1-3]$/.test(id)) return;
    try {
      var w = JSON.parse(get('rq-who') || 'null') || {}, all = JSON.parse(get('rq-gate-v1') || 'null') || {}, les = all[id] || {};
      var me = !w.lop || !(w.stt || w.ten) ? 'khach' : (w.khac || !w.stt) ? w.lop + '|' + String(w.ten).trim().toLowerCase() : w.lop + '|' + w.stt;
      var r = les[me] || {};
      if (!Object.keys(les).length) {   // tiến độ cũ của máy → tính cho người dùng đầu tiên (như Gate.jsx)
        var pr = JSON.parse(get('rq-practice-' + id) || 'null') || {};
        if (load(id).quiz) r.game = 1;
        if (pr.meaning != null || pr.listen != null || pr.cloze != null) r.practice = 1;
      }
      r.intro = 1; if (r.game && r.practice) r.ok = 1;
      les[me] = r; all[id] = les; put('rq-gate-v1', JSON.stringify(all));
    } catch (e) { /* bỏ qua */ }
  }
  // Học sinh đang dùng đã xem hết truyện chưa (cho nút "Bỏ qua")
  function daXem(id) {
    try {
      if (get('rq-gv') === '1' || /[?&]gv=1/.test(location.search)) return true;
      var w = JSON.parse(get('rq-who') || 'null') || {}, les = (JSON.parse(get('rq-gate-v1') || 'null') || {})[id] || {};
      var me = !w.lop || !(w.stt || w.ten) ? 'khach' : (w.khac || !w.stt) ? w.lop + '|' + String(w.ten).trim().toLowerCase() : w.lop + '|' + w.stt;
      if (!Object.keys(les).length) return !!load(id).story;   // tiến độ cũ của máy, chưa chia theo học sinh
      return !!(les[me] || {}).intro;
    } catch (e) { return false; }
  }
  function set(id, k, v) {
    if (!id) return;
    var s = load(id);
    s[k] = better(s[k], v, k);
    if (k === 'story') gateStory(id);   // trước khi ghi rq-stars: để phân biệt tiến độ cũ
    put('rq-stars-' + id, JSON.stringify(s));
    document.dispatchEvent(new CustomEvent('stars:changed', { detail: { id: id, key: k } }));
  }

  var BADGES = [
    { id: 'story',     name: 'Người xem truyện',   desc: 'Xem hết truyện',                 test: function (s) { return !!s.story; } },
    { id: 'hunter',    name: 'Thợ săn từ',         desc: 'Nhặt đủ từ khoá trong bài',      test: function (s) { return frac(s.hunt, 'n', 'total') >= 1; } },
    { id: 'focus',     name: 'Đọc chắc từng đoạn', desc: 'Đúng hết câu hỏi chốt ngay lần đầu', test: function (s) { return frac(s.checks, 'first', 'total') >= 1; } },
    { id: 'reader',    name: 'Đọc hiểu giỏi',      desc: 'Đúng hết câu hỏi đọc hiểu',      test: function (s) { return frac(s.quiz, 'right', 'total') >= 1; } },
    { id: 'detective', name: 'Thám tử bằng chứng', desc: 'Chạm đúng câu bằng chứng cho mọi câu hỏi', test: function (s) { return frac(s.evidence, 'right', 'total') >= 1; } },
    { id: 'sorter',    name: 'Bậc thầy xếp thẻ',   desc: 'Xếp đúng hết thẻ ngay lần đầu',  test: function (s) { return frac(s.sort, 'right', 'total') >= 1; } }
  ];

  function summary(id) {
    var s = load(id);
    var parts = {
      hunt: frac(s.hunt, 'n', 'total'), checks: frac(s.checks, 'first', 'total'),
      quiz: frac(s.quiz, 'right', 'total'), evidence: frac(s.evidence, 'right', 'total'), sort: frac(s.sort, 'right', 'total')
    };
    // Điểm chung: câu hỏi đọc hiểu nặng gấp đôi; chỉ tính sao khi đã nộp phần câu hỏi.
    var score = (parts.hunt + parts.checks + 2 * parts.quiz + parts.evidence + parts.sort) / 6;
    var stars = !s.quiz ? 0 : score >= 0.85 ? 3 : score >= 0.6 ? 2 : 1;
    if (typeof s.game === 'number') stars = s.game;   // bài dạng game (Phở Master): game tự tính sao
    return { stars: stars, score: score, parts: parts, raw: s,
             badges: BADGES.map(function (b) { return { id: b.id, name: b.name, desc: b.desc, got: b.test(s) }; }) };
  }

  /* ---------- Huy hiệu pixel 16x16 (vẽ bằng mã) ---------- */
  var ICONS = {
    story:     ['................', '.....######.....', '....#oooooo#....', '...#oo####oo#...', '...#o#....#o#...', '...#o#.##.#o#...', '...#o#.##.#o#...', '...#o#....#o#...', '...#oo####oo#...', '....#oooooo#....', '.....######.....', '.......##.......', '......####......', '.....#yyyy#.....', '.....######.....', '................'],
    hunter:    ['................', '....######......', '...#wwwwww#.....', '..#ww####ww#....', '..#w#....#w#....', '..#w#.yy.#w#....', '..#w#.yy.#w#....', '..#ww####ww#....', '...#wwwwww##....', '....######.##...', '...........##...', '............##..', '.............##.', '..............#.', '................', '................'],
    focus:     ['................', '.......##.......', '......#yy#......', '......#yy#......', '.....#yyyy#.....', '#####yyyyyy#####', '#yyyyyyyyyyyyyy#', '.#yyyyyyyyyyyy#.', '..#yyyyyyyyyy#..', '...#yyyyyyyy#...', '...#yyy##yyy#...', '..#yyy#..#yyy#..', '..#yy#....#yy#..', '.#yy#......#yy#.', '.###........###.', '................'],
    reader:    ['................', '.##############.', '.#wwwwww#wwwwww#', '.#w....w#w....w#', '.#wwwwww#wwwwww#', '.#w....w#w....w#', '.#wwwwww#wwwwww#', '.#w....w#w....w#', '.#wwwwww#wwwwww#', '.#w....w#w....w#', '.#wwwwww#wwwwww#', '.##############.', '.......##.......', '......#gg#......', '......####......', '................'],
    detective: ['................', '..############..', '..#pppppppppp#..', '..#p######pp#...', '..#p#wwww#p#....', '..#p#w##w#p#....', '..#p#wwww#p#....', '..#p######p#....', '..#pppppppp#....', '..##########....', '....#.....#.....', '...##.....##....', '..##.......##...', '..#.........#...', '................', '................'],
    sorter:    ['................', '.######..######.', '.#rrrr#..#bbbb#.', '.#r##r#..#b##b#.', '.#rrrr#..#bbbb#.', '.#r##r#..#b##b#.', '.#rrrr#..#bbbb#.', '.######..######.', '................', '.######..######.', '.#rrrr#..#bbbb#.', '.#r##r#..#b##b#.', '.#rrrr#..#bbbb#.', '.######..######.', '................', '................']
  };
  var COL = { '#': '#1b1533', o: '#f39a3c', y: '#ffd36e', w: '#eceaf3', g: '#43b36b', p: '#7a5ab0', r: '#d9473b', b: '#4384e3' };
  function icon(id, gray) {
    var rows = ICONS[id] || ICONS.focus, c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    var g = c.getContext('2d');
    rows.forEach(function (row, y) {
      for (var x = 0; x < 16; x++) {
        var ch = row[x];
        if (ch === '.' || !ch) continue;
        var col = COL[ch];
        if (gray && ch !== '#') col = '#5a5478';
        g.fillStyle = col; g.fillRect(x, y, 1, 1);
      }
    });
    return c;
  }

  /* ---------- Màn tổng kết (#doneView) ---------- */
  function showDone(lesson) {
    var v = document.getElementById('doneView');
    if (!v || !lesson) return;
    if (window.Reading) window.Reading.showOnly('doneView');
    try { history.replaceState(null, '', '#ket-qua'); } catch (e) {}
    var sm = summary(lesson.id);
    var stars = document.getElementById('dnStars');
    stars.innerHTML = '';
    for (var i = 0; i < 3; i++) {
      var st = document.createElement('span');
      st.className = 'big-star' + (i < sm.stars ? ' on' : '');
      st.style.animationDelay = (i * 0.25) + 's';
      st.textContent = '★';
      stars.appendChild(st);
    }
    stars.setAttribute('aria-label', sm.stars + ' trên 3 sao');
    document.getElementById('dnTitle').textContent = lesson.title;
    var msg = sm.stars === 3 ? 'Xuất sắc! Bạn đã chinh phục bài đọc này.' : sm.stars === 2 ? 'Tốt lắm! Làm lại phần còn sai để lấy đủ 3 sao.' :
      sm.stars === 1 ? 'Bạn đã hoàn thành. Thử lại để lấy thêm sao nhé!' : 'Hãy nộp phần câu hỏi để nhận sao.';
    document.getElementById('dnMsg').textContent = msg;
    var rows = [
      ['Săn từ khoá', sm.raw.hunt, 'n'], ['Câu hỏi chốt (đúng ngay lần đầu)', sm.raw.checks, 'first'],
      ['Câu hỏi đọc hiểu', sm.raw.quiz, 'right'], ['Chạm câu bằng chứng', sm.raw.evidence, 'right'], ['Xếp thẻ', sm.raw.sort, 'right']
    ];
    var tb = document.getElementById('dnParts');
    tb.innerHTML = '';
    rows.forEach(function (r) {
      var li = document.createElement('li');
      var a = document.createElement('span'), b = document.createElement('b');
      a.textContent = r[0];
      b.textContent = r[1] ? (r[1][r[2]] || 0) + '/' + r[1].total : 'chưa làm';
      if (!r[1]) li.className = 'todo';
      li.append(a, b);
      tb.appendChild(li);
    });
    var bd = document.getElementById('dnBadges');
    bd.innerHTML = '';
    sm.badges.forEach(function (b) {
      var li = document.createElement('li');
      li.className = 'badge' + (b.got ? ' got' : '');
      var cv = icon(b.id, !b.got);
      cv.className = 'badge-icon';
      var t = document.createElement('div');
      t.innerHTML = '<b></b><span></span>';
      t.querySelector('b').textContent = b.name;
      t.querySelector('span').textContent = b.got ? b.desc : 'Chưa có: ' + b.desc.toLowerCase();
      li.append(cv, t);
      bd.appendChild(li);
    });
    if (window.RetroSound && !window.RetroSound.muted && sm.stars) { window.RetroSound.unlock(); window.RetroSound.play('success'); }
  }

  window.Stars = { daXem: daXem, get: load, set: set, summary: summary, icon: icon, badges: BADGES, showDone: showDone };
})();
