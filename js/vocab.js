/* Từ vựng: học theo nhóm (theo đoạn của bài đọc), Ôn cả bài, Flashcard.
   Dùng "vocab" và "drills" trong lesson.json. Nhóm của một từ = đoạn đầu tiên trong bài đọc có từ đó.
   Mở thẳng: lesson.html?id=bai-01#tu-vung */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RQ = window.RQ || {};
  var store = RQ.store || { get: function () { return null; }, set: function () {} };
  var lesson = null, groups = [], key = '', saved = { done: [] };
  var main = $('vbMain');

  /* ---------- Tiện ích ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function btn(text, cls, onClick) {
    var b = el('button', cls || 'btn', text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function speak(t) { if (RQ.speak) RQ.speak(t); }
  function word(w) { return lesson.vocab.filter(function (v) { return v.word === w; })[0]; }
  function meaning(w) { var v = word(w); return v ? v.vi : ''; }
  function load() {
    try { var s = JSON.parse(store.get(key) || 'null'); if (s && Array.isArray(s.done)) return s; } catch (e) {}
    return { done: [] };
  }
  function save() { try { store.set(key, JSON.stringify(saved)); } catch (e) {} }
  function screen(title) {
    main.innerHTML = '';
    var h = el('h2', 'vb-title', title);
    main.appendChild(h);
    window.scrollTo(0, 0);
    return main;
  }

  /* ---------- Chia nhóm theo đoạn ---------- */
  // Mẫu tìm từ khoá trong bài, khớp cả dạng biến đổi: attend → attended, team leader → team leaders,
  // memorise → memorising, facility → facilities, depend on → depended on (cụm động từ: đổi đuôi từ đầu).
  function inflect(w) {
    var e = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (/[^aeiou]y$/.test(w)) return e.slice(0, -1) + '(y|ies|ied|ying)';
    if (/e$/.test(w)) return e.slice(0, -1) + '(e|es|ed|ing)';
    return e + '(s|es|d|ed|ing)?';
  }
  function wordPattern(v) {
    var parts = v.word.toLowerCase().split(/\s+/);
    var k = /^v/.test(v.pos || '') && parts.length > 1 ? 0 : parts.length - 1;
    var src = parts.map(function (w, i) { return i === k ? inflect(w) : w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join(k === 0 ? '\\s+(?:\\w+\\s+)?' : '\\s+');   // cụm động từ: cho chen một từ (depended mostly on)
    return new RegExp('\\b' + src + '\\b');
  }
  function buildGroups() {
    var paras = lesson.passage ? lesson.passage.paragraphs : [];
    var byId = {};
    groups = paras.map(function (p) {
      var text = p.sentences.map(function (s) { return s.en; }).join(' ').toLowerCase();
      return { id: p.id, text: text, words: [], drills: [] };
    });
    lesson.vocab.forEach(function (v) {
      var re = wordPattern(v);
      var g = groups.filter(function (g) { return re.test(g.text); })[0];
      if (!g) { g = byId._other || (byId._other = { id: 'Khác', words: [], drills: [] }); if (groups.indexOf(g) < 0) groups.push(g); }
      g.words.push(v.word);
      byId[v.word] = g;
    });
    (lesson.drills || []).forEach(function (d, i) {
      var g = byId[d.options[d.answer]];
      if (g) g.drills.push(i);
    });
    groups = groups.filter(function (g) { return g.words.length; });
  }

  /* ---------- Danh sách ---------- */
  function renderMenu() {
    screen('Từ vựng');
    var doneCount = groups.filter(function (g) { return saved.done.indexOf(g.id) >= 0; }).length;
    var stat = el('p', 'vb-stat', 'Đã xong ' + doneCount + '/' + groups.length + ' nhóm');
    main.appendChild(stat);
    var list = el('div', 'vb-list');
    groups.forEach(function (g) {
      var isDone = saved.done.indexOf(g.id) >= 0;
      var b = btn('', 'vb-item' + (isDone ? ' done' : ''), function () { startGroup(g); });
      b.append(el('span', 'vb-name', 'Nhóm ' + g.id), el('span', 'vb-words', g.words.join(', ')),
        el('span', 'vb-meta', (isDone ? '✓ Đã xong · ' : '') + g.drills.length + ' câu'));
      list.appendChild(b);
    });
    var all = btn('', 'vb-item special', function () { startDrills(shuffle((lesson.drills || []).map(function (_, i) { return i; })), 'Ôn cả bài', null); });
    all.append(el('span', 'vb-name', 'Ôn cả bài'), el('span', 'vb-words', 'Tất cả từ, thứ tự trộn'), el('span', 'vb-meta', (lesson.drills || []).length + ' câu'));
    var fc = btn('', 'vb-item special', renderFlashSetup);
    fc.append(el('span', 'vb-name', 'Flashcard'), el('span', 'vb-words', 'Lật thẻ, tự đánh dấu đã thuộc'), el('span', 'vb-meta', lesson.vocab.length + ' thẻ'));
    list.append(all, fc);
    main.appendChild(list);
  }

  /* ---------- Nhóm: giới thiệu từng từ rồi làm bài ---------- */
  function startGroup(g) {
    var i = 0;
    function show() {
      var v = word(g.words[i]);
      screen('Nhóm ' + g.id + ' · từ ' + (i + 1) + '/' + g.words.length);
      var card = el('div', 'intro-card');
      var top = el('div', 'intro-top');
      top.append(el('span', 'intro-word', v.word), btn('🔊', 'listen inline', function () { speak(v.word); }));
      card.append(top, el('p', 'intro-pos', '(' + v.pos + ') ' + (v.ipa || '')), el('p', 'intro-vi', v.vi));
      if (v.example) {
        var ex = el('p', 'intro-ex', v.example);
        card.append(ex, btn('🔊 Nghe câu ví dụ', 'btn ghost small', function () { speak(v.example); }));
      }
      main.appendChild(card);
      var nav = el('div', 'vb-nav');
      nav.append(btn('◀ Danh sách', 'btn ghost', renderMenu));
      if (i < g.words.length - 1) nav.append(btn('Từ tiếp ▶', 'btn', function () { i++; show(); }));
      else nav.append(btn('Làm bài ▶', 'btn', function () { startDrills(shuffle(g.drills), 'Nhóm ' + g.id, g); }));
      main.appendChild(nav);
      speak(v.word);
    }
    show();
  }

  /* ---------- Bài điền câu: chọn 1 trong 2, sai thì gặp lại cuối lượt ---------- */
  function startDrills(order, title, group) {
    if (!order.length) { if (group) finishGroup(group, 0, 0); else renderMenu(); return; }
    var queue = order.slice(), firstTry = {}, finished = 0, total = order.length;
    function next() {
      if (!queue.length) return end();
      var di = queue.shift(), d = lesson.drills[di], locked = false;
      screen(title + ' · đã xong ' + finished + '/' + total);
      var parts = d.sentence.split('______');
      var s = el('p', 'drill-sentence');
      s.appendChild(document.createTextNode(parts[0]));
      var blank = el('span', 'blank', '______');
      s.append(blank, document.createTextNode(parts.slice(1).join('______')));
      var opts = el('div', 'drill-opts');
      var fb = el('p', 'drill-fb');
      fb.hidden = true;
      fb.setAttribute('aria-live', 'polite');
      var go = btn('Câu tiếp ▶', 'btn', next);
      go.hidden = true;
      var right = d.options[d.answer];
      shuffle(d.options.map(function (_, k) { return k; })).forEach(function (k) {
        var b = btn(d.options[k], 'btn ghost opt-btn', function () {
          if (locked) return;
          locked = true;
          var ok = k === d.answer;
          if (firstTry[di] === undefined) firstTry[di] = ok;
          Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; if (x.textContent === right) x.classList.add('ok'); });
          blank.textContent = right;
          blank.classList.add('filled');
          fb.hidden = false;
          if (ok) {
            finished++;
            fb.className = 'drill-fb good';
            fb.textContent = '✓ Đúng! ' + right + ': ' + meaning(right) + '.';
            speak(d.sentence.replace('______', right));
          } else {
            b.classList.add('no');
            fb.className = 'drill-fb bad';
            fb.textContent = '✗ Chưa đúng. ' + right + ': ' + meaning(right) + '; còn ' + d.options[k] + ': ' +
              meaning(d.options[k]) + '. Câu này sẽ quay lại cuối lượt.';
            queue.push(di);
          }
          go.hidden = false;
          go.focus({ preventScroll: true });
        });
        opts.appendChild(b);
      });
      main.append(s, opts, fb, go);
      opts.firstChild.focus({ preventScroll: true });
    }
    function end() {
      var first = Object.keys(firstTry).filter(function (k) { return firstTry[k]; }).length;
      if (group) return finishGroup(group, first, total);
      screen(title);
      main.append(el('p', 'drill-score', 'Xong ' + total + '/' + total + ' câu. Đúng ngay lần đầu: ' + first + '/' + total + '.'));
      var nav = el('div', 'vb-nav');
      nav.append(btn('Làm lại', 'btn ghost', function () { startDrills(shuffle(order), title, group); }), btn('◀ Danh sách', 'btn', renderMenu));
      main.appendChild(nav);
    }
    next();
  }

  function finishGroup(g, first, total) {
    if (saved.done.indexOf(g.id) < 0) saved.done.push(g.id);
    save();
    screen('Nhóm ' + g.id + ' xong!');
    if (total) main.append(el('p', 'drill-score', 'Đúng ngay lần đầu: ' + first + '/' + total + '.'));
    var doneCount = groups.filter(function (x) { return saved.done.indexOf(x.id) >= 0; }).length;
    main.append(el('p', 'vb-stat', 'Đã xong ' + doneCount + '/' + groups.length + ' nhóm'));
    var nav = el('div', 'vb-nav');
    var idx = groups.indexOf(g);
    nav.append(btn('◀ Danh sách', 'btn ghost', renderMenu));
    if (groups[idx + 1]) nav.append(btn('Nhóm ' + groups[idx + 1].id + ' ▶', 'btn', function () { startGroup(groups[idx + 1]); }));
    main.appendChild(nav);
  }

  /* ---------- Flashcard ---------- */
  function renderFlashSetup() {
    screen('Flashcard');
    var n = lesson.vocab.length;
    var counts = [5, 10].filter(function (c) { return c < n; });
    var choice = { count: n, order: 'shuffle' };
    function seg(label, items, current, onPick) {
      var wrap = el('div', 'seg');
      wrap.setAttribute('role', 'radiogroup');
      wrap.setAttribute('aria-label', label);
      wrap.appendChild(el('span', 'seg-label', label));
      items.forEach(function (it) {
        var b = btn(it.text, 'seg-btn', function () {
          Array.prototype.forEach.call(wrap.querySelectorAll('.seg-btn'), function (x) { x.setAttribute('aria-checked', 'false'); });
          b.setAttribute('aria-checked', 'true');
          onPick(it.value);
        });
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(it.value === current));
        wrap.appendChild(b);
      });
      return wrap;
    }
    main.append(
      seg('Số thẻ', counts.map(function (c) { return { text: String(c), value: c }; }).concat([{ text: 'Tất cả (' + n + ')', value: n }]),
        choice.count, function (v) { choice.count = v; }),
      seg('Thứ tự', [{ text: 'Trộn', value: 'shuffle' }, { text: 'Giữ thứ tự', value: 'keep' }], choice.order, function (v) { choice.order = v; }));
    var nav = el('div', 'vb-nav');
    nav.append(btn('◀ Danh sách', 'btn ghost', renderMenu), btn('Bắt đầu ▶', 'btn', function () {
      var words = lesson.vocab.map(function (v) { return v.word; });
      if (choice.order === 'shuffle') words = shuffle(words);
      runFlash(words.slice(0, choice.count));
    }));
    main.appendChild(nav);
  }

  function runFlash(words) {
    var i = 0, known = [], unknown = [];
    function show() {
      var v = word(words[i]);
      screen('Flashcard · thẻ ' + (i + 1) + '/' + words.length);
      var wrap = el('div', 'card-wrap fc');
      var card = el('button', 'card');
      card.type = 'button';
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', v.word + ', chạm để lật');
      var front = el('span', 'face front');
      front.append(el('span', 'word', v.word), el('span', 'pos', '(' + v.pos + ')'), el('span', 'ipa', v.ipa || ''), el('span', 'tap', 'Chạm để lật'));
      var back = el('span', 'face back');
      back.append(el('span', 'mean', v.vi), el('span', 'ex', v.example || ''));
      card.append(front, back);
      card.addEventListener('click', function () {
        var on = card.classList.toggle('flipped');
        card.setAttribute('aria-pressed', String(on));
        card.setAttribute('aria-label', on ? v.word + ': ' + v.vi : v.word + ', chạm để lật');
      });
      var listen = btn('🔊', 'listen', function () { speak(card.classList.contains('flipped') && v.example ? v.example : v.word); });
      listen.setAttribute('aria-label', 'Nghe ' + v.word);
      wrap.append(card, listen);
      main.appendChild(wrap);

      var marks = el('div', 'vb-nav');
      marks.append(btn('Chưa thuộc', 'btn ghost', function () { unknown.push(v.word); step(); }),
        btn('Đã thuộc ✓', 'btn', function () { known.push(v.word); step(); }));
      main.appendChild(marks);

      // Ô đặt câu: chỉ lưu trên máy này, không gửi đi, không chấm.
      var sk = 'rq-sent-' + (RQ.lessonId || lesson.id) + '-' + v.word;
      var lab = el('label', 'sent-box');
      lab.appendChild(el('span', 'sent-label', 'Đặt câu với "' + v.word + '"'));
      var ta = document.createElement('textarea');
      ta.rows = 2;
      ta.maxLength = 300;
      ta.placeholder = 'Viết một câu tiếng Anh của bạn...';
      try { ta.value = store.get(sk) || ''; } catch (e) {}
      ta.addEventListener('input', function () { store.set(sk, ta.value); });
      lab.appendChild(ta);
      lab.appendChild(el('span', 'sent-note', 'Chỉ lưu trên máy này. Câu không được gửi đi và không được chấm.'));
      main.appendChild(lab);
    }
    function step() { i++; if (i < words.length) show(); else end(); }
    function end() {
      screen('Flashcard xong');
      main.append(el('p', 'drill-score', 'Đã thuộc ' + known.length + '/' + words.length + ' thẻ.'));
      if (unknown.length) main.append(el('p', 'vb-stat', 'Chưa thuộc: ' + unknown.join(', ')));
      var nav = el('div', 'vb-nav');
      if (unknown.length) nav.append(btn('Ôn lại ' + unknown.length + ' thẻ chưa thuộc', 'btn', function () { runFlash(unknown.slice()); }));
      nav.append(btn('Chọn lại', 'btn ghost', renderFlashSetup), btn('◀ Danh sách', 'btn ghost', renderMenu));
      main.appendChild(nav);
    }
    show();
  }

  /* ---------- Khởi động ---------- */
  document.addEventListener('lesson:loaded', function (e) {
    var data = e.detail;
    if (!data.vocab || !data.vocab.length) return;
    lesson = data;
    key = 'rq-vocab-' + (RQ.lessonId || data.id);
    saved = load();
    buildGroups();
    renderMenu();
  });
  window.Vocab = { menu: function () { if (lesson) renderMenu(); }, pattern: wordPattern };
})();
