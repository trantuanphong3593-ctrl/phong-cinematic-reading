/* Từ vựng (thẻ lật) + bài đọc và câu hỏi, dựng từ lesson.json.
   Kiểu câu hỏi: tf (True/False), tfng (True/False/Not Given), mcq, gap.
   Mở thẳng: lesson.html?id=bai-01#tu-vung hoặc #bai-doc */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RQ = window.RQ || {};
  var store = RQ.store || { get: function () { return null; }, set: function () {} };
  var lesson = null, key = '', state = null, submitting = false;
  var scrollPos = { panePassage: 0, paneQuestions: 0 };
  var LETTERS = ['A', 'B', 'C', 'D', 'E'];
  var narrow = window.matchMedia('(max-width: 800px)');

  /* ---------- Lưu tạm ---------- */
  function load() {
    var s = null;
    try { s = JSON.parse(store.get(key) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    return { answers: s.answers || {}, submitted: !!s.submitted, tab: s.tab || 'panePassage',
             scroll: s.scroll || {}, ev: s.ev || {}, t0: s.t0 || 0, secs: s.secs || 0, sid: s.sid || '' };
  }
  function save() {
    state.scroll = scrollPos;
    try { store.set(key, JSON.stringify(state)); } catch (e) { /* bỏ qua */ }
  }

  function norm(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' ').toLowerCase(); }

  function speak(t) { if (RQ.speak) RQ.speak(t); }

  /* ---------- Điều hướng giữa các phần ---------- */
  function showOnly(id) {
    if (RQ.hideStory) RQ.hideStory();
    if (id !== 'readView' && evActive != null) endEvidence(false);
    ['vocabView', 'bookView', 'readView', 'sortView', 'doneView'].forEach(function (v) { if ($(v)) $(v).hidden = v !== id; });
    window.scrollTo(0, 0);
  }

  function showVocab() { showOnly('vocabView'); if (window.Vocab) window.Vocab.menu(); try { history.replaceState(null, '', '#tu-vung'); } catch (e) {} }
  // tab: 'paneQuestions' để mở thẳng phần câu hỏi (dùng khi vừa đọc xong ở chế độ sách).
  function showRead(tab) {
    // 12/2026: phần câu hỏi của bài 1–3 chuyển sang "2. Game Bài Học" giống các bài 4–30 (game/lop9-hoc.html).
    if (/^bai-0[1-3]$/.test(lesson && lesson.id || '')) { location.href = 'game/lop9-hoc.html?id=' + lesson.id + '#bai-hoc'; return; }
    showOnly('readView');
    // Thời gian làm bài: tính từ lần đầu mở phần Bài đọc/Câu hỏi của lượt này đến lúc nộp.
    if (!state.submitted && !state.t0) { state.t0 = Date.now(); save(); }
    try { history.replaceState(null, '', '#bai-doc'); } catch (e) {}
    selectTab(typeof tab === 'string' ? tab : state.tab, true);
  }

  /* ---------- 2. Bài đọc ---------- */
  // Từ vựng của bài trong bài đọc: chữ đậm + gạch chân (span.kwr) để học sinh dễ theo dõi.
  function markWords(sp, text) {
    var marks = [];
    if (window.Vocab && window.Vocab.pattern && lesson.vocab) {
      lesson.vocab.forEach(function (v) {
        var re; try { re = new RegExp(window.Vocab.pattern(v).source, 'gi'); } catch (e) { return; }
        var m; while ((m = re.exec(text))) {
          var st = m.index, en = st + m[0].length;
          if (!marks.some(function (x) { return st < x.end && en > x.start; })) marks.push({ start: st, end: en, word: v.word });
          if (!m[0].length) re.lastIndex++;
        }
      });
    }
    marks.sort(function (a, b) { return a.start - b.start; });
    var at = 0;
    marks.forEach(function (m) {
      if (m.start > at) sp.appendChild(document.createTextNode(text.slice(at, m.start)));
      var k = document.createElement('span');
      k.className = 'kwr'; k.dataset.word = m.word; k.textContent = text.slice(m.start, m.end);
      sp.appendChild(k); at = m.end;
    });
    if (at < text.length) sp.appendChild(document.createTextNode(text.slice(at)));
  }

  function renderPassage() {
    var pane = $('panePassage');
    pane.innerHTML = '';
    var h = document.createElement('h2');
    h.textContent = lesson.passage.title;
    pane.appendChild(h);
    lesson.passage.paragraphs.forEach(function (p) {
      var para = document.createElement('p');
      para.className = 'para';
      para.id = 'para-' + p.id;
      var tag = document.createElement('b');
      tag.className = 'pid';
      tag.textContent = p.id;
      para.appendChild(tag);
      p.sentences.forEach(function (s, si) {
        para.appendChild(document.createTextNode(' '));
        var sp = document.createElement('span');
        sp.className = 'esent';
        sp.dataset.p = p.id;
        sp.dataset.s = si;
        markWords(sp, s.en);
        para.appendChild(sp);
      });
      pane.appendChild(para);
    });
    var bar = document.createElement('div');
    bar.className = 'ev-bar';
    bar.id = 'evBar';
    bar.hidden = true;
    bar.innerHTML = '<span id="evMsg"></span> <button class="btn ghost small" id="evCancel" type="button">Huỷ</button>';
    pane.insertBefore(bar, pane.children[1] || null);
    $('evCancel').addEventListener('click', function () { endEvidence(true); });
    pane.addEventListener('click', onPassageTap);
    markEvidence();
  }

  /* ---------- 2b. Chạm câu làm bằng chứng ---------- */
  var evActive = null, evTries = 0;
  function sfx(n) { var RS = window.RetroSound; if (RS && !RS.muted) { try { RS.unlock(); RS.play(n); } catch (e) {} } }
  function evOk(q, pid, si) { return (q.ev || []).some(function (e) { return e[0] === pid && +e[1] === +si; }); }
  function startEvidence(i) {
    var q = lesson.questions[i];
    evActive = i; evTries = 0;
    document.body.classList.add('ev-mode');
    $('evBar').hidden = false;
    $('evMsg').textContent = '📍 Câu ' + (i + 1) + ': chạm vào CÂU trong bài chứng minh đáp án.';
    if (narrow.matches) selectTab('panePassage');
    $('evBar').scrollIntoView && $('evBar').scrollIntoView({ block: 'nearest' });
  }
  function endEvidence(back) {
    var i = evActive;
    evActive = null;
    document.body.classList.remove('ev-mode');
    if ($('evBar')) $('evBar').hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('.para.ev-hint'), function (x) { x.classList.remove('ev-hint'); });
    if (back && narrow.matches) selectTab('paneQuestions');
    if (back && i != null && $('q-' + i)) $('q-' + i).scrollIntoView({ block: 'center' });
  }
  function onPassageTap(e) {
    if (evActive == null) return;
    var sp = e.target.closest && e.target.closest('.esent');
    if (!sp) return;
    var i = evActive, q = lesson.questions[i];
    if (evOk(q, sp.dataset.p, sp.dataset.s)) {
      var first = !state.ev[i] || state.ev[i].first !== false;
      state.ev[i] = { ok: true, first: first && evTries === 0, p: sp.dataset.p, s: +sp.dataset.s };
      save(); sfx('success');
      sp.classList.remove('ev-bad'); sp.classList.add('ev-flash');
      setTimeout(function () { sp.classList.remove('ev-flash'); }, 900);
      markEvidence(); updateEvStars();
      $('evMsg').textContent = '✓ Đúng câu bằng chứng!';
      setTimeout(function () { endEvidence(true); }, 700);
    } else {
      evTries++;
      state.ev[i] = { ok: false, first: false }; save();
      sfx('wrong');
      sp.classList.remove('ev-bad'); void sp.offsetWidth; sp.classList.add('ev-bad');
      $('evMsg').textContent = '✗ Câu này chưa chứng minh được đáp án. Thử câu khác!' + (evTries >= 2 && q.evidence ? ' Gợi ý: xem đoạn ' + q.evidence + '.' : '');
      if (evTries >= 2 && q.evidence && $('para-' + q.evidence)) $('para-' + q.evidence).classList.add('ev-hint');
    }
  }
  // Tô các câu đã tìm đúng và cập nhật nút ở từng câu hỏi.
  function markEvidence() {
    Array.prototype.forEach.call(document.querySelectorAll('.esent.ev-ok'), function (x) { x.classList.remove('ev-ok'); });
    lesson.questions.forEach(function (q, i) {
      var r = state.ev[i];
      if (r && r.ok) {
        var sp = document.querySelector('.esent[data-p="' + r.p + '"][data-s="' + r.s + '"]');
        if (sp) sp.classList.add('ev-ok');
      }
      var b = $('evb-' + i);
      if (b) {
        b.classList.toggle('done', !!(r && r.ok));
        b.textContent = r && r.ok ? '📍 Bằng chứng: đoạn ' + r.p + ', câu ' + (r.s + 1) + ' ✓' : '📍 Chạm câu bằng chứng';
        b.disabled = !(r && r.ok) && isBlank(q, state.answers[i]);
        b.title = b.disabled ? 'Trả lời câu hỏi trước, rồi tìm câu bằng chứng' : '';
      }
    });
  }
  function updateEvStars() {
    if (!window.Stars) return;
    var withEv = lesson.questions.filter(function (q) { return q.ev; });
    if (!withEv.length) return;
    var right = lesson.questions.filter(function (q, i) { return q.ev && state.ev[i] && state.ev[i].ok && state.ev[i].first; }).length;
    window.Stars.set(lesson.id, 'evidence', { right: right, total: withEv.length });
  }

  /* ---------- 3. Câu hỏi ---------- */
  function optionsFor(q) {
    if (q.type === 'tf') return ['True', 'False'];
    if (q.type === 'tfng') return ['True', 'False', 'Not Given'];
    return q.options;
  }
  function isCorrect(q, a) {
    if (a === undefined || a === null || a === '') return false;
    if (q.type === 'gap') {
      var list = Array.isArray(q.answer) ? q.answer : [q.answer];
      return list.some(function (x) { return norm(x) === norm(a); });
    }
    if (q.type === 'mcq') return Number(a) === q.answer;
    return a === q.answer;
  }
  function isBlank(q, a) { return q.type === 'gap' ? norm(a) === '' : a === undefined || a === null || a === ''; }
  function answerText(q) {
    if (q.type === 'gap') return (Array.isArray(q.answer) ? q.answer : [q.answer]).join(' / ');
    if (q.type === 'mcq') return LETTERS[q.answer] + '. ' + q.options[q.answer];
    return q.answer;
  }

  function num(i) {
    var n = document.createElement('b');
    n.className = 'qn';
    n.textContent = (i + 1) + '. ';
    return n;
  }

  function renderQuestions() {
    var ol = $('qs');
    ol.innerHTML = '';
    lesson.questions.forEach(function (q, i) {
      var li = document.createElement('li');
      li.className = 'q';
      li.id = 'q-' + i;
      var saved = state.answers[i];

      if (q.type === 'gap') {
        var label = document.createElement('label');
        label.className = 'q-text';
        var parts = q.q.split('______');
        label.appendChild(num(i));
        label.appendChild(document.createTextNode(parts[0]));
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.autocomplete = 'off';
        inp.autocapitalize = 'off';
        inp.spellcheck = false;
        inp.className = 'gap';
        inp.setAttribute('aria-label', 'Câu ' + (i + 1) + ': điền một từ');
        if (saved) inp.value = saved;
        inp.addEventListener('input', function () { state.answers[i] = inp.value; save(); updateCount(); });
        label.appendChild(inp);
        label.appendChild(document.createTextNode(parts.slice(1).join('______')));
        li.appendChild(label);
      } else {
        var fs = document.createElement('fieldset');
        var lg = document.createElement('legend');
        lg.className = 'q-text';
        lg.appendChild(num(i));
        lg.appendChild(document.createTextNode(q.q));
        fs.appendChild(lg);
        optionsFor(q).forEach(function (opt, k) {
          var val = q.type === 'mcq' ? String(k) : opt;
          var lab = document.createElement('label');
          lab.className = 'opt';
          lab.dataset.val = val;
          var r = document.createElement('input');
          r.type = 'radio';
          r.name = 'q' + i;
          r.value = val;
          if (saved !== undefined && String(saved) === val) r.checked = true;
          r.addEventListener('change', function () {
            state.answers[i] = q.type === 'mcq' ? k : opt; save(); updateCount();
          });
          var t = document.createElement('span');
          t.textContent = (q.type === 'mcq' ? LETTERS[k] + '. ' : '') + opt;
          lab.append(r, t);
          fs.appendChild(lab);
        });
        li.appendChild(fs);
      }

      if (q.ev) {
        var eb = document.createElement('button');
        eb.type = 'button';
        eb.className = 'ev-btn';
        eb.id = 'evb-' + i;
        eb.addEventListener('click', function () { if (!(state.ev[i] && state.ev[i].ok)) startEvidence(i); else { if (narrow.matches) selectTab('panePassage'); var sp = document.querySelector('.esent.ev-ok[data-p="' + state.ev[i].p + '"][data-s="' + state.ev[i].s + '"]'); if (sp) sp.scrollIntoView({ block: 'center' }); } });
        li.appendChild(eb);
      }
      var fb = document.createElement('div');
      fb.className = 'feedback';
      fb.hidden = true;
      li.appendChild(fb);
      ol.appendChild(li);
    });
    updateCount();
    markEvidence();
  }

  function countAnswered() {
    return lesson.questions.filter(function (q, i) { return !isBlank(q, state.answers[i]); }).length;
  }
  function updateCount() { $('answered').textContent = '(' + countAnswered() + '/' + lesson.questions.length + ')'; if ($('evb-0') || document.querySelector('.ev-btn')) markEvidence(); }

  /* ---------- 4. Nộp bài ---------- */
  function trySubmit() {
    if (state.submitted || submitting) return;
    var blanks = lesson.questions.length - countAnswered();
    if (blanks > 0) {
      $('confirmText').textContent = 'Bạn còn ' + blanks + ' câu bỏ trống. Câu bỏ trống sẽ tính là sai.';
      $('confirm').hidden = false;
      $('btnKeep').focus();
      return;
    }
    submit();
  }

  function submit() {
    if (state.submitted || submitting) return;
    submitting = true;
    $('confirm').hidden = true;
    state.submitted = true;
    state.secs = state.t0 ? Math.min(10800, Math.max(0, Math.round((Date.now() - state.t0) / 1000))) : 0;
    state.sid = window.Api ? window.Api.newId() : '';
    save();
    showResults();
    submitting = false;
  }

  function showResults() {
    var right = 0;
    lesson.questions.forEach(function (q, i) {
      var a = state.answers[i];
      var ok = isCorrect(q, a);
      if (ok) right++;
      var li = $('q-' + i);
      li.classList.toggle('right', ok);
      li.classList.toggle('wrong', !ok);
      Array.prototype.forEach.call(li.querySelectorAll('input'), function (x) { x.disabled = true; });
      var correctVal = q.type === 'mcq' ? String(q.answer) : q.answer;
      Array.prototype.forEach.call(li.querySelectorAll('.opt'), function (lab) {
        lab.classList.toggle('is-answer', lab.dataset.val === correctVal);
        lab.classList.toggle('is-picked-wrong', !ok && a !== undefined && String(a) === lab.dataset.val);
      });
      var fb = li.querySelector('.feedback');
      fb.hidden = false;
      fb.innerHTML = '<p class="verdict"></p><p class="ans"></p><p class="why"></p>';
      fb.querySelector('.verdict').textContent = ok ? '✓ Đúng' : (isBlank(q, a) ? '✗ Bỏ trống' : '✗ Chưa đúng');
      fb.querySelector('.ans').textContent = 'Đáp án: ' + answerText(q);
      fb.querySelector('.why').textContent = q.explain_vi || '';
      if (q.evidence) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ghost small';
        b.textContent = 'Xem đoạn ' + q.evidence;
        b.addEventListener('click', function () { showEvidence(q.evidence); });
        fb.appendChild(b);
      }
    });
    var r = $('result');
    r.hidden = false;
    r.textContent = 'Bạn đúng ' + right + '/' + lesson.questions.length + ' câu.';
    $('btnSubmit').hidden = true;
    $('btnRetry').hidden = false;
    if (window.Stars) window.Stars.set(lesson.id, 'quiz', { right: right, total: lesson.questions.length });
    var nb = $('btnToSort');
    nb.hidden = false;
    nb.textContent = lesson.sort ? 'Xếp thẻ ▶' : 'Xem kết quả ▶';
    var missing = lesson.questions.filter(function (q, i) { return q.ev && !(state.ev[i] && state.ev[i].ok); }).length;
    if (missing) r.textContent += ' Còn ' + missing + ' câu chưa tìm câu bằng chứng 📍.';
    // Ô gửi điểm cho giáo viên (chỉ hiện khi site.json có apiUrl).
    if (window.Api && state.sid) window.Api.attach({
      lessonId: lesson.id, score: Math.round(right / lesson.questions.length * 1000) / 100,
      secs: state.secs, sid: state.sid,
      onNewId: function (id) { state.sid = id; save(); }
    });
  }

  function showEvidence(pid) {
    Array.prototype.forEach.call(document.querySelectorAll('.para'), function (p) { p.classList.remove('evidence'); });
    var p = $('para-' + pid);
    if (!p) return;
    p.classList.add('evidence');
    if (narrow.matches) selectTab('panePassage');
    var pane = $('panePassage');
    pane.scrollTop = Math.max(0, p.offsetTop - 12);
    scrollPos.panePassage = pane.scrollTop;
  }

  function retry() {
    state = { answers: {}, submitted: false, tab: 'paneQuestions', scroll: {}, ev: {}, t0: Date.now(), secs: 0, sid: '' };
    if (window.Api) window.Api.detach();
    endEvidence(false);
    $('btnToSort').hidden = true;
    save();
    Array.prototype.forEach.call(document.querySelectorAll('.para'), function (p) { p.classList.remove('evidence'); });
    $('result').hidden = true;
    $('btnSubmit').hidden = false;
    $('btnRetry').hidden = true;
    renderQuestions();
    markEvidence();
    $('paneQuestions').scrollTop = 0;
  }

  /* ---------- Tab trên điện thoại, giữ vị trí đang đọc ---------- */
  function selectTab(id, initial) {
    if (!initial) {
      // Chỉ lưu khung đang hiện: khung bị ẩn luôn báo scrollTop = 0.
      ['panePassage', 'paneQuestions'].forEach(function (p) {
        if ($(p).offsetParent !== null) scrollPos[p] = $(p).scrollTop;
      });
    }
    state.tab = id;
    ['panePassage', 'paneQuestions'].forEach(function (p) {
      var on = p === id;
      $(p).classList.toggle('active', on);
      var tab = p === 'panePassage' ? $('tabPassage') : $('tabQuestions');
      tab.setAttribute('aria-selected', String(on));
    });
    $('panePassage').scrollTop = scrollPos.panePassage || 0;
    $('paneQuestions').scrollTop = scrollPos.paneQuestions || 0;
    save();
  }

  var scrollSaveTimer = null;
  function onScroll(e) {
    if (e.target.offsetParent === null) return;
    scrollPos[e.target.id] = e.target.scrollTop;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(save, 300);
  }

  /* ---------- Khởi động ---------- */
  function init(data) {
    if (!data.passage || !data.questions) return; // trang thử không có bài đọc
    lesson = data;
    key = 'rq-read-' + (RQ.lessonId || data.id);
    state = load();
    scrollPos.panePassage = state.scroll.panePassage || 0;
    scrollPos.paneQuestions = state.scroll.paneQuestions || 0;
    renderPassage();
    renderQuestions();
    if (state.submitted) showResults();
    if (location.hash === '#tu-vung') showVocab();
    else if (location.hash === '#bai-doc') showRead();
    else if (location.hash === '#doc-sach' && window.Book) window.Book.show();
    else if (location.hash === '#xep-the' && window.Sort) setTimeout(function () { window.Sort.show(); }, 0);
    else if (location.hash === '#ket-qua' && window.Stars) window.Stars.showDone(lesson);
  }

  $('btnToRead').addEventListener('click', function () { if (window.Book) window.Book.show(); else showRead(); });
  $('btnToVocab').addEventListener('click', function () { if (window.Book) window.Book.show(); else showVocab(); });
  $('btnBackStory').addEventListener('click', function () {
    $('vocabView').hidden = true;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (RQ.showStory) RQ.showStory();
  });
  $('tabPassage').addEventListener('click', function () { selectTab('panePassage'); });
  $('tabQuestions').addEventListener('click', function () { selectTab('paneQuestions'); });
  $('btnSubmit').addEventListener('click', trySubmit);
  $('btnSubmitAnyway').addEventListener('click', submit);
  $('btnKeep').addEventListener('click', function () {
    $('confirm').hidden = true;
    var first = lesson.questions.findIndex(function (q, i) { return isBlank(q, state.answers[i]); });
    if (first >= 0) $('q-' + first).scrollIntoView({ block: 'center' });
  });
  $('btnRetry').addEventListener('click', retry);
  $('btnToSort').addEventListener('click', function () {
    endEvidence(false);
    if (lesson.sort && window.Sort) window.Sort.show(); else if (window.Stars) window.Stars.showDone(lesson);
  });
  $('panePassage').addEventListener('scroll', onScroll, { passive: true });
  $('paneQuestions').addEventListener('scroll', onScroll, { passive: true });

  window.Reading = { showVocab: showVocab, showRead: showRead, showOnly: showOnly };
  document.addEventListener('lesson:loaded', function (e) { init(e.detail); });
})();
