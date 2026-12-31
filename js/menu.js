/* Menu chọn bài: đọc site.json (tên web) và lessons/index.json (danh sách bài).
   Mỗi thẻ: ảnh bìa (tải chậm, có hình dự phòng), số bài, tên, câu gợi tò mò, trình độ, dấu đã hoàn thành.
   "Đã hoàn thành" = đã nộp phần câu hỏi của bài đó trên máy này (localStorage rq-read-<id>). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var lessons = [], grade = 'all';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function progress(id) {
    var s = null;
    try { s = JSON.parse(get('rq-read-' + id) || 'null'); } catch (e) { s = null; }
    return { done: !!(s && s.submitted) };
  }

  // Hình dự phòng khi ảnh bìa lỗi hoặc chưa có: ô sọc có số bài.
  function fallback(box, n) {
    box.classList.add('no-cover');
    box.innerHTML = '';
    var span = document.createElement('span');
    span.className = 'lesson-cover-num';
    span.textContent = 'Bài ' + n;
    box.appendChild(span);
  }

  function card(l) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.className = 'lesson-card';
    // Bài có màn Intro (lessons/index.json: "intro") thì mở Intro trước; Intro có nút vào bài.
    a.href = (l.intro && /^[\w-]+(\/[\w-]+)?\.html$/.test(l.intro)) ? l.intro : 'lesson.html?id=' + encodeURIComponent(l.id);
    var p = progress(l.id);

    var cover = document.createElement('div');
    cover.className = 'lesson-cover';
    if (l.cover) {
      var img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      img.width = 160; img.height = 90;
      img.onerror = function () { fallback(cover, l.number); };
      img.src = 'lessons/' + encodeURIComponent(l.id) + '/' + l.cover;
      cover.appendChild(img);
    } else fallback(cover, l.number);
    if (p.done) {
      var badge = document.createElement('span');
      badge.className = 'done-badge';
      badge.textContent = '✓ Đã hoàn thành';
      cover.appendChild(badge);
    }

    var body = document.createElement('div');
    body.className = 'card-body';
    var meta = document.createElement('p');
    meta.className = 'card-meta';
    meta.textContent = 'Bài ' + l.number + ' · Lớp ' + khoi(l).join(', ');
    var sm = window.Stars ? window.Stars.summary(l.id) : null;
    if (sm && sm.stars) {
      var stx = document.createElement('span');
      stx.className = 'lesson-stars';
      stx.textContent = ' ' + '★★★'.slice(0, sm.stars) + '☆☆☆'.slice(0, 3 - sm.stars);
      stx.setAttribute('aria-label', sm.stars + ' trên 3 sao');
      meta.appendChild(stx);
    }
    var h = document.createElement('h2');
    h.textContent = l.title;
    var hook = document.createElement('p');
    hook.className = 'hook';
    hook.textContent = l.hook_vi || '';
    var tags = document.createElement('p');
    tags.className = 'tags';
    var lv = document.createElement('span'); lv.className = 'tag level'; lv.textContent = 'Trình độ ' + l.level;
    tags.appendChild(lv);
    if (l.unit) { var u = document.createElement('span'); u.className = 'tag'; u.textContent = l.unit; tags.appendChild(u); }
    var go = document.createElement('span');
    go.className = 'go';
    go.textContent = p.done ? 'Học lại ▶' : 'Chơi rồi đọc ▶';
    body.append(meta, h, hook, tags, go);

    a.setAttribute('aria-label', 'Bài ' + l.number + ': ' + l.title + (p.done ? ', đã hoàn thành' : ''));
    a.append(cover, body);
    li.appendChild(a);
    return li;
  }

  // Bài dùng cho nhiều khối: index.json có thêm "grades": [8, 9]
  function khoi(l) { return (l.grades || [l.grade]).map(String); }
  function render() {
    var list = lessons.filter(function (l) { return grade === 'all' || khoi(l).indexOf(grade) >= 0; });
    var map = $('mapLink'); if (map) map.href = 'game/ban-do.html' + (grade === 'all' ? '' : '?lop=' + grade);   // 🗺️ mở đúng khối đang xem
    document.dispatchEvent(new CustomEvent('menu:grade', { detail: grade }));   // tab ✏️ Grammar lọc theo cùng khối
    var grid = $('grid');
    grid.innerHTML = '';
    list.forEach(function (l) { grid.appendChild(card(l)); });
    var done = list.filter(function (l) { return progress(l.id).done; }).length;
    $('count').textContent = list.length ? list.length + ' bài · đã hoàn thành ' + done : '';
    $('empty').hidden = list.length > 0;
    $('empty').textContent = grade === 'all' ? 'Chưa có bài nào.' : 'Chưa có bài cho lớp ' + grade + '. Thầy sẽ thêm sớm!';
    Array.prototype.forEach.call(document.querySelectorAll('#filter .chip'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.grade === grade));
    });
  }

  $('filter').addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    grade = b.dataset.grade;
    set('rq-menu-grade', grade);
    render();
  });

  // Nhân vật Nam vẽ bằng tranh pixel đã duyệt, đặt cạnh tên web.
  if (window.PixelArt) $('brandArt').getContext('2d').drawImage(window.PixelArt.sprite('nam-confident'), 0, 0);

  grade = get('rq-menu-grade') || 'all';
  if (['all', '6', '7', '8', '9'].indexOf(grade) < 0) grade = 'all';

  fetch('site.json').then(function (r) { return r.json(); }).then(function (s) {
    $('siteName').textContent = s.name;
    document.title = s.name;
    $('tagline').textContent = s.tagline_vi || '';
  }).catch(function () { $('siteName').textContent = 'Luyện đọc tiếng Anh'; });

  fetch('lessons/index.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    lessons = (d.lessons || []).slice().sort(function (a, b) { return a.grade - b.grade || a.number - b.number; });
    render();
  }).catch(function () {
    $('empty').hidden = false;
    $('empty').textContent = 'Không tải được danh sách bài. Kiểm tra mạng rồi tải lại trang.';
  });

  // Quay lại từ bài học: cập nhật dấu hoàn thành.
  window.addEventListener('pageshow', function (e) { if (e.persisted && lessons.length) render(); });
})();
