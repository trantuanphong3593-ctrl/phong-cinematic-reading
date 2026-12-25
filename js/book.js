/* Đọc dạng sách: đọc bài theo từng câu trước khi làm câu hỏi.
   Bìa có mục lục; máy tính hiện 2 trang (2 đoạn), điện thoại hiện 1 trang (1 đoạn).
   Thêm (29/11): tranh pixel động cho từng đoạn ("scene" trong lesson.json), câu hỏi chốt cuối đoạn ("check"),
   săn từ khoá (từ trong "vocab"), đọc theo giọng chữ sáng dần (mp3 "audio" của từng câu, thiếu thì giọng máy).
   Mở thẳng: lesson.html?id=bai-01#doc-sach */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RQ = window.RQ || {};
  var RA = window.RetroArt || null, RS = window.RetroSound || null, PA = window.PixelArt || null;
  var store = RQ.store || { get: function () { return null; }, set: function () {} };
  var wide = window.matchMedia('(min-width: 801px)');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SIZES = [17, 20, 23];
  var lesson = null, chapters = [], key = '', pos = null, pending = false, repeating = false, repeatTimer = null;
  var paraPlaying = false, karaokeRAF = null, karaokeTimer = null, hunting = false, toastTimer = null;
  var kwList = [];   // từ khoá có mặt trong bài: [{ word, re, v }]

  function sfx(n) { if (RS && !RS.muted) { try { RS.unlock(); RS.play(n); } catch (e) {} } }
  function lid() { return RQ.lessonId || lesson.id; }

  function load() {
    var s = null;
    try { s = JSON.parse(store.get(key) || 'null'); } catch (e) { s = null; }
    s = s && typeof s === 'object' ? s : {};
    return { ch: s.ch | 0, s: s.s | 0, size: s.size === undefined ? 0 : s.size | 0, gloss: s.gloss !== false,
             onCover: s.started ? false : true, started: !!s.started,
             checks: s.checks || {}, first: s.first || {}, found: s.found || [] };
  }
  function save() { try { store.set(key, JSON.stringify(pos)); } catch (e) {} }

  /* ---------- Dựng câu có chú nghĩa ---------- */
  // Tìm vị trí từng cụm chú nghĩa trong câu (lần xuất hiện đầu, không chồng lên nhau).
  function sentenceNode(sent) {
    var text = sent.en, marks = [];
    (sent.glosses || []).forEach(function (g) {
      var i = text.indexOf(g.phrase);
      if (i < 0) return;
      var clash = marks.some(function (m) { return i < m.end && i + g.phrase.length > m.start; });
      if (!clash) marks.push({ start: i, end: i + g.phrase.length, vi: g.vi });
    });
    marks.sort(function (a, b) { return a.start - b.start; });
    var frag = document.createDocumentFragment(), at = 0;
    marks.forEach(function (m) {
      if (m.start > at) frag.appendChild(document.createTextNode(text.slice(at, m.start)));
      var g = document.createElement('span');
      g.className = 'gl';
      var ph = document.createElement('span');
      ph.className = 'ph';
      ph.textContent = text.slice(m.start, m.end);
      var vi = document.createElement('span');
      vi.className = 'gv';
      vi.textContent = m.vi;
      g.append(ph, vi);
      frag.appendChild(g);
      at = m.end;
    });
    if (at < text.length) frag.appendChild(document.createTextNode(text.slice(at)));
    return frag;
  }

  // Lấy các nút chữ (bỏ phần nghĩa tiếng Việt .gv).
  function textNodes(root) {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.parentNode.closest && n.parentNode.closest('.gv') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  }
  // Bọc từ khoá (span.kw) rồi bọc từng chữ (span.w) để săn từ và tô chữ theo giọng đọc.
  function decorate(sp) {
    textNodes(sp).forEach(function wrapKw(node) {
      var text = node.nodeValue, best = null;
      kwList.forEach(function (k) {
        var re = new RegExp(k.re.source, 'i'), m = re.exec(text);
        if (m && (!best || m.index < best.i)) best = { i: m.index, len: m[0].length, k: k };
      });
      if (!best) return;
      var mid = node.splitText(best.i), after = mid.splitText(best.len);
      var kw = document.createElement('span');
      kw.className = 'kw' + (pos.found.indexOf(best.k.word) >= 0 ? ' found' : '');
      kw.dataset.word = best.k.word;
      mid.parentNode.replaceChild(kw, mid);
      kw.appendChild(mid);
      wrapKw(after);
    });
    textNodes(sp).forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/);
      if (parts.length === 1 && !parts[0].trim()) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var w = document.createElement('span');
        w.className = 'w';
        w.textContent = p;
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- Câu hỏi chốt: khoá đoạn sau cho tới khi trả lời đúng ---------- */
  function passed(ci) { var c = chapters[ci]; return !c || !c.check || !!pos.checks[c.id]; }
  function firstOpen() { for (var i = 0; i < chapters.length; i++) if (!passed(i)) return i; return chapters.length; }
  function locked(ci) { return ci > firstOpen(); }

  /* ---------- Bìa và mục lục ---------- */
  function renderCover() {
    var book = $('book');
    book.className = 'book cover-mode';
    book.innerHTML = '';
    var cover = document.createElement('div');
    cover.className = 'page cover';
    var h = document.createElement('h2');
    h.textContent = lesson.passage.title;
    var sub = document.createElement('p');
    sub.className = 'cover-sub';
    sub.textContent = lesson.unit ? lesson.unit + (lesson.grade ? ' · Lớp ' + lesson.grade : '') : '';
    var tocTitle = document.createElement('h3');
    tocTitle.textContent = 'Mục lục';
    var ol = document.createElement('ol');
    ol.className = 'toc';
    chapters.forEach(function (c, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'toc-item';
      var first = c.sentences[0].en.split(' ').slice(0, 6).join(' ') + '…';
      b.innerHTML = '<span class="toc-id"></span><span class="toc-first"></span><span class="toc-n"></span>';
      b.querySelector('.toc-id').textContent = 'Đoạn ' + c.id;
      b.querySelector('.toc-first').textContent = first;
      var lk = locked(i);
      b.querySelector('.toc-n').textContent = lk ? '🔒' : (c.check && pos.checks[c.id] ? '✓ ' : '') + c.sentences.length + ' câu';
      if (lk) { b.disabled = true; b.setAttribute('aria-label', 'Đoạn ' + c.id + ' đang khoá: trả lời câu hỏi chốt của đoạn trước'); }
      b.addEventListener('click', function () { go(i, 0); });
      li.appendChild(b);
      ol.appendChild(li);
    });
    var start = document.createElement('button');
    start.type = 'button';
    start.className = 'btn big';
    start.textContent = pos.started ? 'Đọc tiếp (Đoạn ' + chapters[pos.ch].id + ', câu ' + (pos.s + 1) + ')' : 'Bắt đầu đọc';
    start.addEventListener('click', function () { go(pos.ch, pos.s); });
    var tip = document.createElement('p');
    tip.className = 'cover-tip';
    var hasCheck = chapters.some(function (c) { return c.check; });
    tip.textContent = (hasCheck ? 'Cuối mỗi đoạn có một câu hỏi chốt: trả lời đúng để mở đoạn tiếp theo. ' : '') +
      (kwList.length ? 'Bấm 🎯 Săn từ để tìm ' + kwList.length + ' từ khoá đã học trong bài.' : '');
    cover.append(h, sub, tocTitle, ol, start);
    if (tip.textContent) cover.appendChild(tip);
    book.appendChild(cover);
    $('bkPos').textContent = '';
    $('bkPrev').disabled = true;
    $('bkNext').disabled = true;
    stopAll();
  }

  /* ---------- Trang sách ---------- */
  function spreadFor(ch) {
    if (!wide.matches) return [ch];
    var first = ch - (ch % 2);
    return chapters[first + 1] ? [first, first + 1] : [first];
  }

  // Tranh pixel nhỏ có nhân vật nói (bong bóng) ở đầu mỗi trang.
  function vignette(c) {
    if (!c.scene || !RA || !RA.has(c.scene.bg)) return null;
    var box = document.createElement('div');
    box.className = 'vign';
    var cv = document.createElement('canvas');
    cv.width = RA.W; cv.height = RA.H;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Tranh minh hoạ đoạn ' + c.id);
    cv._scene = { type: 'say', bg: c.scene.bg, char: c.scene.char };
    cv._st = { still: reduceMotion };
    var bub = document.createElement('div');
    bub.className = 'bubble';
    bub.innerHTML = '<b class="say"></b><span class="say-vi"></span>';
    bub.querySelector('.say').textContent = c.scene.say || '';
    bub.querySelector('.say-vi').textContent = c.scene.say_vi || '';
    if (!c.scene.say) bub.hidden = true;
    box.append(cv, bub);
    paintVign(cv);
    return box;
  }
  function paintVign(cv) {
    try {
      var k = RA.scale ? RA.scale(cv._scene) : 1, g = cv.getContext('2d');       // cảnh dùng ảnh: vẽ gấp đôi cho nét
      if (cv.width !== RA.W * k) { cv.width = RA.W * k; cv.height = RA.H * k; }
      g.setTransform(k, 0, 0, k, 0, 0);
      RA.render(g, cv._scene, performance.now() / 1000, cv._st);
    } catch (e) {}
  }
  var vigRAF = null, vigLast = 0;
  function vigTick(ts) {
    vigRAF = null;
    if ($('bookView').hidden) return;
    var list = $('book').querySelectorAll('.vign canvas');
    if (!list.length) return;
    if (ts - vigLast > 66) { vigLast = ts; Array.prototype.forEach.call(list, paintVign); }   // ~15 khung/giây
    vigRAF = requestAnimationFrame(vigTick);
  }
  function startVign() { if (!reduceMotion && !vigRAF) vigRAF = requestAnimationFrame(vigTick); }

  function renderSpread() {
    var book = $('book');
    book.className = 'book size-' + pos.size + (pos.gloss ? '' : ' no-gloss') + (hunting ? ' hunt' : '');
    book.innerHTML = '';
    spreadFor(pos.ch).forEach(function (ci) {
      var c = chapters[ci];
      var page = document.createElement('div');
      page.className = 'page';
      page.dataset.ch = ci;
      var head = document.createElement('div');
      head.className = 'page-head';
      var t = document.createElement('span');
      t.className = 'page-title';
      t.textContent = 'Đoạn ' + c.id;
      var meter = document.createElement('span');
      meter.className = 'chap-meter';
      meter.setAttribute('role', 'progressbar');
      meter.setAttribute('aria-label', 'Tiến độ đoạn ' + c.id);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', String(c.sentences.length));
      meter.innerHTML = '<i></i>';
      head.append(t, meter);
      page.appendChild(head);
      var vg = vignette(c);
      if (vg) page.appendChild(vg);
      var body = document.createElement('p');
      body.className = 'page-body';
      c.sentences.forEach(function (sent, si) {
        var sp = document.createElement('span');
        sp.className = 'sent';
        sp.dataset.ch = ci;
        sp.dataset.s = si;
        sp.tabIndex = 0;
        sp.setAttribute('role', 'button');
        sp.appendChild(sentenceNode(sent));
        decorate(sp);
        sp.addEventListener('click', function () { go(ci, si); });
        sp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(ci, si); } });
        body.appendChild(sp);
        body.appendChild(document.createTextNode(' '));
      });
      page.appendChild(body);
      var note = document.createElement('p');
      note.className = 'lock-note';
      note.textContent = '🔒 Trả lời đúng câu hỏi chốt của đoạn trước để mở đoạn ' + c.id + '.';
      page.appendChild(note);
      book.appendChild(page);
    });
    mark();
    startVign();
  }

  // Tô câu đang đọc, cập nhật thanh tiến độ, khoá đoạn và nút.
  function mark() {
    var book = $('book');
    Array.prototype.forEach.call(book.querySelectorAll('.sent'), function (sp) {
      var cur = +sp.dataset.ch === pos.ch && +sp.dataset.s === pos.s;
      sp.classList.toggle('cur', cur);
      if (cur) sp.setAttribute('aria-current', 'true'); else sp.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(book.querySelectorAll('.page'), function (p) {
      var ci = +p.dataset.ch, n = chapters[ci].sentences.length;
      var read = ci < pos.ch ? n : ci > pos.ch ? 0 : pos.s + 1;
      p.querySelector('.chap-meter i').style.width = (read / n * 100) + '%';
      p.querySelector('.chap-meter').setAttribute('aria-valuenow', String(read));
      p.classList.toggle('locked', locked(ci));
    });
    var c = chapters[pos.ch];
    $('bkPos').textContent = 'Đoạn ' + c.id + ' · câu ' + (pos.s + 1) + '/' + c.sentences.length;
    $('bkPrev').disabled = pos.ch === 0 && pos.s === 0;
    var atEnd = pos.s === c.sentences.length - 1;
    var needCheck = atEnd && !passed(pos.ch);
    var last = pos.ch === chapters.length - 1 && atEnd;
    $('bkNext').disabled = last && !needCheck;
    $('bkNext').textContent = needCheck ? 'Câu hỏi chốt ▶' : 'Tiếp ▶';
    $('bkToQuestions').classList.toggle('glow', last && !needCheck);
    var cur = book.querySelector('.sent.cur');
    if (cur && cur.scrollIntoView && !book.querySelector('.check-card')) cur.scrollIntoView({ block: 'nearest' });
  }

  function go(ch, s, keep) {
    if (locked(ch)) { toast('🔒 Trả lời câu hỏi chốt của đoạn ' + chapters[firstOpen()].id + ' trước nhé.'); sfx('wrong'); return; }
    var onSpread = spreadFor(pos.ch).indexOf(ch) >= 0 && !$('book').classList.contains('cover-mode');
    pos.ch = ch; pos.s = s; pos.started = true;
    save();
    if (onSpread) mark(); else renderSpread();
    if (keep) return;
    docHet(ch, s);
    paraPlaying = false;
    if (repeating) speakLoop(); else stopSpeak();
  }

  // Thời gian đọc thầm tối thiểu của câu mới mở (chỉ lần đầu trong đoạn chưa qua câu hỏi chốt)
  var daDoc = {};
  function docHet(ch, s) { var k = ch + '-' + s; if (!window.Nghe || daDoc[k] || passed(ch)) return; daDoc[k] = 1; window.Nghe.nghi(window.Nghe.est(chapters[ch].sentences[s].en)); }
  function step(d) {
    var ch = pos.ch, s = pos.s + d;
    if (d > 0 && s >= chapters[ch].sentences.length && !passed(ch)) { showCheck(ch); return; }
    if (s >= chapters[ch].sentences.length) { if (ch + 1 >= chapters.length) return; ch++; s = 0; }
    if (s < 0) { if (ch === 0) return; ch--; s = chapters[ch].sentences.length - 1; }
    go(ch, s);
  }

  function currentText() { return chapters[pos.ch].sentences[pos.s].en; }

  /* ---------- Câu hỏi chốt cuối đoạn ---------- */
  function shuffled(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function showCheck(ci) {
    stopAll();
    var c = chapters[ci], q = c.check;
    if (spreadFor(pos.ch).indexOf(ci) < 0 || $('book').classList.contains('cover-mode')) { pos.ch = ci; pos.s = c.sentences.length - 1; renderSpread(); }
    var old = $('book').querySelector('.check-card');
    if (old) old.remove();
    var page = $('book').querySelector('.page[data-ch="' + ci + '"]');
    var card = document.createElement('div');
    card.className = 'check-card';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', 'Câu hỏi chốt đoạn ' + c.id);
    var head = document.createElement('div');
    head.className = 'ck-head';
    if (PA && c.scene && c.scene.char) {
      var av = PA.char(c.scene.char, 0);
      if (av) { av.className = 'ck-av'; av.setAttribute('aria-hidden', 'true'); head.appendChild(av); }
    }
    var tx = document.createElement('div');
    tx.innerHTML = '<span class="ck-tag"></span><p class="ck-q"></p>';
    tx.querySelector('.ck-tag').textContent = 'Câu hỏi chốt · Đoạn ' + c.id;
    tx.querySelector('.ck-q').textContent = q.q;
    head.appendChild(tx);
    var opts = document.createElement('div');
    opts.className = 'ck-opts';
    var fb = document.createElement('p');
    fb.className = 'ck-fb';
    fb.setAttribute('aria-live', 'polite');
    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn ck-next';
    nextBtn.hidden = true;
    var isLast = ci === chapters.length - 1;
    nextBtn.textContent = isLast ? '2. Game Bài Học ▶' : 'Sang đoạn ' + chapters[ci + 1].id + ' ▶';
    nextBtn.addEventListener('click', function () {
      card.remove();
      if (isLast) $('bkToQuestions').click(); else go(ci + 1, 0);
    });
    shuffled(q.options.length).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ck-opt';
      b.textContent = q.options[k];
      b.addEventListener('click', function () {
        if (k === q.answer) {
          if (pos.first[c.id] !== false) pos.first[c.id] = true;
          pos.checks[c.id] = 1;
          save(); updateStars();
          Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; });
          b.classList.add('right');
          card.classList.add('done');
          fb.textContent = '✓ Đúng rồi! ' + (q.explain_vi || '');
          sfx('success');
          clearHint();
          nextBtn.hidden = false; nextBtn.focus();
          mark();
        } else {
          pos.first[c.id] = false; save();
          b.classList.add('wrong'); b.disabled = true;
          card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
          fb.textContent = '✗ Chưa đúng. Đọc lại câu được tô vàng rồi chọn lại nhé.';
          sfx('wrong');
          hintSentence(ci, q.s);
        }
      });
      opts.appendChild(b);
    });
    card.append(head, opts, fb, nextBtn);
    (page || $('book')).appendChild(card);
    if (card.scrollIntoView) card.scrollIntoView({ block: 'nearest' });
    var firstBtn = opts.querySelector('button');
    if (firstBtn) firstBtn.focus({ preventScroll: true });
    sfx('select');
  }
  function hintSentence(ci, si) {
    clearHint();
    var sp = $('book').querySelector('.sent[data-ch="' + ci + '"][data-s="' + (si | 0) + '"]');
    if (sp) sp.classList.add('hint-sent');
  }
  function clearHint() { Array.prototype.forEach.call($('book').querySelectorAll('.hint-sent'), function (x) { x.classList.remove('hint-sent'); }); }

  /* ---------- Săn từ khoá ---------- */
  function setHunt(on) {
    hunting = on;
    $('book').classList.toggle('hunt', on);
    $('bkHunt').setAttribute('aria-pressed', String(on));
    if (on) { stopAll(); toast('🎯 Chạm vào các từ khoá đã học (có ' + kwList.length + ' từ trong bài). Bấm lại 🎯 để thôi săn.'); }
  }
  function huntLabel() {
    var b = $('bkHunt');
    if (!kwList.length) { b.hidden = true; return; }
    b.hidden = false;
    b.textContent = '🎯 Săn từ ' + pos.found.length + '/' + kwList.length;
  }
  function onHuntClick(e) {
    if (!hunting) return;
    var sent = e.target.closest && e.target.closest('.sent');
    if (!sent || !$('book').contains(sent)) return;
    e.stopPropagation(); e.preventDefault();
    var kw = e.target.closest('.kw');
    if (kw) {
      var word = kw.dataset.word, k = kwList.filter(function (x) { return x.word === word; })[0];
      if (pos.found.indexOf(word) >= 0) { toast('Đã nhặt "' + word + '" rồi. Tìm từ khác nhé!'); return; }
      pos.found.push(word); save(); updateStars();
      Array.prototype.forEach.call($('book').querySelectorAll('.kw'), function (x) { if (x.dataset.word === word) x.classList.add('found'); });
      floatPlus(kw);
      huntLabel();
      var v = k && k.v;
      if (pos.found.length >= kwList.length) {
        sfx('success');
        toast('🏅 Đủ ' + kwList.length + '/' + kwList.length + ' từ khoá! Bạn nhận huy hiệu "Thợ săn từ".');
      } else {
        sfx('pop');
        toast('+1 ' + word + (v ? ' (' + v.pos + ') — ' + v.vi : '') + '   ·   ' + pos.found.length + '/' + kwList.length);
      }
      return;
    }
    var w = e.target.closest('.w');
    if (w) {
      w.classList.remove('nope'); void w.offsetWidth; w.classList.add('nope');
      toast('"' + w.textContent.replace(/[.,:;!?"()]/g, '') + '" chưa phải từ khoá. Thử từ khác!');
      sfx('blip');
    }
  }
  function floatPlus(el) {
    var r = el.getBoundingClientRect(), f = document.createElement('span');
    f.className = 'plus-one';
    f.textContent = '+1';
    f.style.left = (r.left + r.width / 2) + 'px';
    f.style.top = (r.top) + 'px';
    document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 900);
  }
  function toast(msg) {
    var t = $('bkToast');
    t.textContent = msg;
    t.hidden = false;
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3600);
  }

  function updateStars() {
    if (!window.Stars) return;
    var withCheck = chapters.filter(function (c) { return c.check; });
    if (withCheck.length) window.Stars.set(lid(), 'checks', {
      first: withCheck.filter(function (c) { return pos.first[c.id] === true; }).length,
      passed: withCheck.filter(function (c) { return pos.checks[c.id]; }).length, total: withCheck.length });
    if (kwList.length) window.Stars.set(lid(), 'hunt', { n: pos.found.length, total: kwList.length });
  }

  /* ---------- Nghe: chữ sáng dần theo giọng đọc ---------- */
  function sentEl(ch, s) { return $('book').querySelector('.sent[data-ch="' + ch + '"][data-s="' + s + '"]'); }
  function clearLit() {
    cancelAnimationFrame(karaokeRAF); clearInterval(karaokeTimer);
    Array.prototype.forEach.call($('book').querySelectorAll('.w.lit, .sent.reading'), function (x) { x.classList.remove('lit', 'reading'); });
  }
  // Đọc câu (ch, s); mỗi chữ sáng lên theo thời gian của mp3 hoặc theo vị trí chữ giọng máy đang đọc.
  function sayKaraoke(ch, s, onend, nolock) {
    clearLit();
    var sent = chapters[ch].sentences[s], el = sentEl(ch, s);
    var words = el ? Array.prototype.slice.call(el.querySelectorAll('.w')) : [];
    var lens = words.map(function (w) { return w.textContent.length + 1; }), total = lens.reduce(function (a, b) { return a + b; }, 0) || 1;
    var cum = [], acc = 0;
    lens.forEach(function (l) { cum.push(acc); acc += l; });
    if (el) el.classList.add('reading');
    function lightTo(frac) { var c = frac * total; words.forEach(function (w, i) { w.classList.toggle('lit', cum[i] <= c); }); }
    var gotAudio = false, gotBoundary = false;
    var ok = RQ.speak && RQ.speak(sent.en, {
      audio: sent.audio, nolock: nolock,
      onaudio: function (a) {
        gotAudio = true;
        (function tick() {
          if (a.duration) lightTo(Math.min(1, (a.currentTime + 0.12) / a.duration));
          if (!a.paused && !a.ended) karaokeRAF = requestAnimationFrame(tick);
        })();
        a.addEventListener('playing', function () { karaokeRAF = requestAnimationFrame(function t2() { if (a.duration) lightTo(Math.min(1, (a.currentTime + 0.12) / a.duration)); if (!a.paused && !a.ended) karaokeRAF = requestAnimationFrame(t2); }); });
      },
      onboundary: function (e) { gotBoundary = true; clearInterval(karaokeTimer); lightTo(Math.min(1, ((e.charIndex || 0) + 1) / sent.en.length)); },
      onstart: function () {
        if (gotAudio) return;
        var t0 = Date.now(), dur = Math.max(1200, words.length * 380);   // ước lượng khi máy không báo vị trí chữ
        karaokeTimer = setInterval(function () { if (!gotBoundary) lightTo(Math.min(1, (Date.now() - t0) / dur)); }, 80);
      },
      onend: function () { lightTo(1); clearInterval(karaokeTimer); setTimeout(function () { if (!paraPlaying && !repeating) clearLit(); }, 500); if (onend) onend(); }
    });
    if (!ok) { clearLit(); toast('Đang tắt tiếng: bật 🔊 ở phần truyện để nghe.'); }
    return ok;
  }
  function stopSpeak() { clearLit(); if (RQ.stopSpeech) RQ.stopSpeech(); }
  function speakLoop(again) {
    clearTimeout(repeatTimer);
    var spoken = sayKaraoke(pos.ch, pos.s, function () { if (repeating) repeatTimer = setTimeout(function () { speakLoop(true); }, 700); }, again === true);   // lặp lại: chỉ lượt đầu phải nghe hết
    if (!spoken) stopRepeat();
  }
  function stopRepeat() {
    repeating = false;
    clearTimeout(repeatTimer);
    $('bkRepeat').setAttribute('aria-pressed', 'false');
  }
  // Đọc liền cả đoạn từ câu đang chọn; hết đoạn thì dừng (và mở câu hỏi chốt nếu có).
  var paraTok = 0;
  function playPara() {
    stopRepeat();
    paraPlaying = true;
    var luot = ++paraTok;   // bấm dừng rồi bật lại thật nhanh: vòng đọc cũ phải thôi, không chạy hai vòng một lúc
    $('bkPara').setAttribute('aria-pressed', 'true');
    (function next() {
      if (!paraPlaying || luot !== paraTok) return;
      var ok = sayKaraoke(pos.ch, pos.s, function () {
        if (!paraPlaying || luot !== paraTok) return;
        var c = chapters[pos.ch];
        if (pos.s + 1 < c.sentences.length) { go(pos.ch, pos.s + 1, true); setTimeout(next, 350); }
        else { stopPara(); clearLit(); if (!passed(pos.ch)) showCheck(pos.ch); }
      });
      if (!ok) stopPara();
    })();
  }
  function stopPara() { paraPlaying = false; $('bkPara').setAttribute('aria-pressed', 'false'); }
  function stopAll() { stopRepeat(); stopPara(); stopSpeak(); }

  function applyTools() {
    $('bkGloss').textContent = pos.gloss ? 'Ẩn nghĩa' : 'Hiện nghĩa';
    $('bkGloss').setAttribute('aria-pressed', String(pos.gloss));
    $('bkSmaller').disabled = pos.size <= 0;
    $('bkBigger').disabled = pos.size >= SIZES.length - 1;
    huntLabel();
    var book = $('book');
    if (!book.classList.contains('cover-mode')) {
      book.classList.toggle('no-gloss', !pos.gloss);
      SIZES.forEach(function (_, i) { book.classList.toggle('size-' + i, i === pos.size); });
    }
  }

  /* ---------- Mở / đóng ---------- */
  function show() {
    if (!lesson) { pending = true; return; }
    if (window.Reading) window.Reading.showOnly('bookView');
    try { history.replaceState(null, '', '#doc-sach'); } catch (e) {}
    if (pos.started) renderSpread(); else renderCover();
    applyTools();
  }

  function init(data) {
    if (!data.passage) return;
    lesson = data;
    chapters = data.passage.paragraphs;
    key = 'rq-book-' + (RQ.lessonId || data.id);
    pos = load();
    if (pos.ch >= chapters.length) pos.ch = 0;
    if (pos.s >= chapters[pos.ch].sentences.length) pos.s = 0;
    if (pos.size >= SIZES.length) pos.size = 0;
    if (locked(pos.ch)) { pos.ch = firstOpen(); pos.s = 0; }
    var full = chapters.map(function (c) { return c.sentences.map(function (s) { return s.en; }).join(' '); }).join(' ');
    var pat = window.Vocab && window.Vocab.pattern;
    kwList = pat ? (data.vocab || []).map(function (v) { return { word: v.word, re: pat(v), v: v }; })
      .filter(function (k) { return new RegExp(k.re.source, 'i').test(full); }) : [];
    pos.found = pos.found.filter(function (w) { return kwList.some(function (k) { return k.word === w; }); });
    if (pending || location.hash === '#doc-sach') { pending = false; show(); }
  }

  $('bkToc').addEventListener('click', function () { setHunt(false); renderCover(); });
  $('bkPrev').addEventListener('click', function () { step(-1); });
  $('bkNext').addEventListener('click', function () { step(1); });
  $('bkListen').addEventListener('click', function () {
    if ($('book').classList.contains('cover-mode')) go(pos.ch, pos.s);
    stopRepeat(); stopPara();
    sayKaraoke(pos.ch, pos.s);
  });
  $('bkRepeat').addEventListener('click', function () {
    if (repeating) { stopRepeat(); stopSpeak(); return; }
    if ($('book').classList.contains('cover-mode')) go(pos.ch, pos.s);
    stopPara();
    repeating = true;
    $('bkRepeat').setAttribute('aria-pressed', 'true');
    speakLoop();
  });
  $('bkPara').addEventListener('click', function () {
    if (paraPlaying) { stopPara(); stopSpeak(); return; }
    if ($('book').classList.contains('cover-mode')) go(pos.ch, pos.s);
    setHunt(false);
    playPara();
  });
  $('bkHunt').addEventListener('click', function () {
    if ($('book').classList.contains('cover-mode')) go(pos.ch, pos.s);
    setHunt(!hunting);
  });
  $('book').addEventListener('click', onHuntClick, true);
  $('bkSmaller').addEventListener('click', function () { pos.size = Math.max(0, pos.size - 1); save(); applyTools(); });
  $('bkBigger').addEventListener('click', function () { pos.size = Math.min(SIZES.length - 1, pos.size + 1); save(); applyTools(); });
  $('bkGloss').addEventListener('click', function () { pos.gloss = !pos.gloss; save(); applyTools(); });
  $('bkToVocab').addEventListener('click', function () { stopAll(); setHunt(false); if (window.Reading) window.Reading.showVocab(); });
  if ($('bkToPractice')) $('bkToPractice').addEventListener('click', function (e) { e.preventDefault(); stopAll(); location.href = 'game/lop9-hoc.html?id=' + lid() + '#luyen-tap'; });
  $('bkToQuestions').addEventListener('click', function () { stopAll(); setHunt(false); if (window.Reading) window.Reading.showRead('paneQuestions'); });
  document.addEventListener('keydown', function (e) {
    if ($('bookView').hidden || $('book').classList.contains('cover-mode')) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && window.Nghe && window.Nghe.busy()) { window.Nghe.nhac('🔊 Đọc hết câu này rồi sang câu sau nhé!'); return; }
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  wide.addEventListener ? wide.addEventListener('change', function () { if (!$('bookView').hidden && !$('book').classList.contains('cover-mode')) renderSpread(); }) : null;

  window.Book = { show: show };
  document.addEventListener('lesson:loaded', function (e) { init(e.detail); });
})();
