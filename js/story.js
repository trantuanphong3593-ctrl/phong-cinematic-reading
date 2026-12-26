/* Bộ máy kể chuyện: đọc mảng "story" trong lessons/<id>/lesson.json.
   Kiểu cảnh: say (kể), hold (giữ nút để đầy thanh), find (chạm đúng nhân vật), end (kết).
   Chạy thử ít cảnh: lesson.html?id=bai-01&max=5 */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var lessonId = (params.get('id') || 'bai-01').replace(/[^a-z0-9_-]/gi, '');
  var maxScenes = parseInt(params.get('max'), 10) || 0;

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), art = $('art'), bg = $('bg'), chr = $('char'), ph = $('ph');
  var enEl = $('en'), viEl = $('vi'), interact = $('interact');
  var btnNext = $('btnNext'), btnReplay = $('btnReplay');

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
  };

  var lesson = null, scenes = [], idx = 0, revealTimer = null, hintTimer = null, holdRAF = null, dragCleanup = null, frameTimer = null;
  var PA = window.PixelArt || null;
  var RA = window.RetroArt || null, RS = window.RetroSound || null;   // tranh 320x180 động + âm thanh retro
  var retro = { on: false, raf: null, last: 0, scene: null, st: {} };
  function sfx(name) { if (RS && !muted) { RS.unlock(); RS.play(name); } }
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pix = $('pix');
  var muted = store.get('rq-muted') === '1';
  var enOnly = store.get('rq-en-only') === '1';
  var hasSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  /* ---------- Tiện ích ---------- */
  function plain(text) { return text.replace(/\*\*/g, ''); }

  var curAudio = null, N = window.Nghe || null;   // nghe hết rồi mới qua (js/nghe.js)

  // opts: { rate: tốc độ, onend: hàm gọi khi đọc xong, audio: "audio/x.mp3" (tuỳ chọn) }
  // Có file mp3 thì phát mp3; không có hoặc lỗi thì dùng giọng đọc của trình duyệt.
  function speak(text, opts) {
    opts = opts || {};
    if (muted) { if (N && !opts.nolock && !stage.hidden) N.im(opts.audio ? 'lessons/' + lessonId + '/' + opts.audio : null, plain(text)); return false; }
    if (opts.audio) {
      stopSpeech();
      var a = new Audio('lessons/' + lessonId + '/' + opts.audio);
      var fellBack = false;
      var fallback = function () {
        if (fellBack || curAudio !== a) return;
        fellBack = true; curAudio = null; ttsSpeak(text, opts);
      };
      curAudio = a;
      if (opts.onend) a.onended = opts.onend;
      if (opts.onaudio) opts.onaudio(a);            // phần đọc sách dùng để tô chữ theo giọng
      a.onerror = fallback;
      if (N && !opts.nolock) setTimeout(function () { if (curAudio === a) N.start(a); }, 0);   // khoá nút tới khi đọc hết
      try { var pr = a.play(); if (pr && pr.catch) pr.catch(fallback); } catch (e) { fallback(); }
      return true;
    }
    return ttsSpeak(text, opts);
  }

  function ttsSpeak(text, opts) {
    opts = opts || {};
    if (!hasSpeech || muted) return false;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(plain(text));
      u.lang = 'en-US';
      u.rate = opts.rate || 0.9;
      if (opts.onend) u.onend = opts.onend;
      if (opts.onboundary) u.onboundary = opts.onboundary;
      if (opts.onstart) u.onstart = opts.onstart;
      var voices = speechSynthesis.getVoices();
      var v = voices.filter(function (x) { return /^en(-|_)/i.test(x.lang); })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; /* máy không hỗ trợ: vẫn học được */ }
  }

  function stopSpeech() {
    if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
    if (hasSpeech) try { speechSynthesis.cancel(); } catch (e) {}
  }
  // Đọc một câu dạng { en, audio }.
  function sayLine(p) { if (p) speak(p.en, { audio: p.audio }); }

  // Hiện chữ tiếng Anh từng từ; **từ** được tô màu từ vựng.
  function reveal(text) {
    clearInterval(revealTimer);
    enEl.innerHTML = ''; enEl.classList.remove('typed');
    var parts = text.split(/(\*\*[^*]+\*\*)/);
    var spans = [];
    parts.forEach(function (p) {
      if (!p) return;
      var isVocab = /^\*\*/.test(p);
      var words = p.replace(/\*\*/g, '').split(/(\s+)/);
      words.forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { enEl.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('span');
        s.className = 'w';
        if (isVocab) { var b = document.createElement('b'); b.textContent = w; s.appendChild(b); }
        else s.textContent = w;
        enEl.appendChild(s);
        spans.push(s);
      });
    });
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { spans.forEach(function (s) { s.classList.add('on'); }); enEl.classList.add('typed'); return; }
    var i = 0;
    revealTimer = setInterval(function () {
      if (i >= spans.length) { clearInterval(revealTimer); enEl.classList.add('typed'); return; }
      spans[i++].classList.add('on');
    }, 110);
  }

  function finishReveal() {
    clearInterval(revealTimer);
    Array.prototype.forEach.call(enEl.querySelectorAll('.w'), function (s) { s.classList.add('on'); });
    enEl.classList.add('typed');
  }

  // Vẽ cảnh bằng tranh pixel (js/pixel-art.js). Trả về false nếu bài không có tranh cho cảnh này.
  function now() { return performance.now() / 1000; }
  function retroPaint() {
    if (!retro.on) return;
    var k = RA.scale ? RA.scale(retro.scene) : 1;
    if (pix.width !== RA.W * k) { pix.width = RA.W * k; pix.height = RA.H * k; }
    var g = pix.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    RA.render(g, retro.scene, now(), retro.st);
  }
  function retroLoop(ts) {
    if (!retro.on) return;
    if (ts - retro.last > 32) { retro.last = ts; retroPaint(); }   // ~30 khung/giây là đủ cho pixel
    retro.raf = requestAnimationFrame(retroLoop);
  }
  function stopRetro() { retro.on = false; cancelAnimationFrame(retro.raf); }
  // Cảnh retro 320x180: nền động, nhân vật thở/nói, nhạc theo nền. Trả về false nếu chưa có tranh retro.
  function drawRetroScene(s) {
    stopRetro();
    if (!RA || !PA || !s.bg || !RA.has(s.bg)) return false;
    retro.scene = s; retro.st = { done: false, talking: true, still: reduceMotion, find: {} };
    pix.width = RA.W; pix.height = RA.H;
    retro.on = true; retroPaint();
    if (!reduceMotion) retro.raf = requestAnimationFrame(retroLoop);
    art.classList.add('retro');
    var d = pix.getContext('2d').getImageData(0, 0, 1, 1).data;
    art.style.setProperty('--pixbg', 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')');
    pix.hidden = false; bg.hidden = true; chr.hidden = true; ph.hidden = true;
    if (RS) RS.music(muted ? null : RA.music(s.bg));
    return true;
  }
  function drawPixelScene(s) {
    clearInterval(frameTimer);
    if (drawRetroScene(s)) return true;
    art.classList.remove('retro');
    if (!PA || !s.bg || !PA.bg(s.bg)) return false;
    var frame = 0;
    function paint() {
      var c = PA.scene(s.bg, s.char, frame);
      pix.width = c.width; pix.height = c.height;
      pix.getContext('2d').drawImage(c, 0, 0);
    }
    paint();
    // Nền ngoài khung tranh lấy màu góc trên trái của tranh cho liền mạch.
    var d = pix.getContext('2d').getImageData(0, 0, 1, 1).data;
    art.style.setProperty('--pixbg', 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')');
    var id = String(s.char || '').replace(/\.png$/, '');
    if (!reduceMotion && PA.chars[id] && PA.chars[id].frames) {
      frameTimer = setInterval(function () { frame = 1 - frame; paint(); }, 260);
    }
    pix.hidden = false; bg.hidden = true; chr.hidden = true; ph.hidden = true;
    return true;
  }

  // Lớp phủ giữ tranh cũ; xoá dần từng ô vuông ngẫu nhiên để lộ tranh mới ("tan pixel").
  var pixOld = document.createElement('canvas');
  pixOld.className = 'pix pix-old'; pixOld.hidden = true; pixOld.setAttribute('aria-hidden', 'true');
  pix.parentNode.insertBefore(pixOld, pix.nextSibling);
  var dissolveRAF = null;

  function dissolve() {
    cancelAnimationFrame(dissolveRAF);
    var w = pixOld.width, h = pixOld.height, B = 10;
    var cols = Math.ceil(w / B), rows = Math.ceil(h / B), cells = [];
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) cells.push([x, y]);
    for (var i = cells.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    var g = pixOld.getContext('2d'), start = performance.now(), dur = 520, k = 0;
    pixOld.hidden = false;
    function step(now) {
      var want = Math.min(cells.length, Math.ceil((now - start) / dur * cells.length));
      for (; k < want; k++) g.clearRect(cells[k][0] * B, cells[k][1] * B, B, B);
      if (k < cells.length) dissolveRAF = requestAnimationFrame(step);
      else pixOld.hidden = true;
    }
    dissolveRAF = requestAnimationFrame(step);
  }

  function setArt(s) {
    var hadPix = !pix.hidden && pix.width > 0;
    if (hadPix && !reduceMotion) {
      pixOld.width = pix.width; pixOld.height = pix.height;
      pixOld.getContext('2d').drawImage(pix, 0, 0);
    }
    if (drawPixelScene(s)) {
      if (hadPix && !reduceMotion) dissolve();
      else { art.classList.remove('fade'); void art.offsetWidth; art.classList.add('fade'); }
      return;
    }
    cancelAnimationFrame(dissolveRAF); pixOld.hidden = true;
    art.classList.remove('fade'); void art.offsetWidth; art.classList.add('fade');
    pix.hidden = true; art.style.removeProperty('--pixbg');
    var shown = false;
    function showPlaceholder() {
      bg.hidden = true; chr.hidden = true; ph.hidden = false;
      $('phFile').textContent = [s.bg, s.char].filter(Boolean).join(' + ');
      $('phDesc').textContent = s.art || '';
      ph.style.setProperty('--ph', ['#2c2650', '#263a50', '#3a2650', '#26504a'][idx % 4]);
    }
    if (!s.bg) { showPlaceholder(); return; }
    bg.hidden = false; ph.hidden = true;
    bg.onerror = function () { if (!shown) { shown = true; showPlaceholder(); } };
    bg.src = 'lessons/' + lessonId + '/' + s.bg;
    if (s.char) {
      chr.hidden = false; chr.classList.add('bob');
      chr.onerror = function () { chr.hidden = true; };
      chr.src = 'lessons/' + lessonId + '/' + s.char;
    } else { chr.hidden = true; }
  }

  // Lớp nhãn nằm đúng khít vùng tranh (tranh có thể bị viền khi co theo khung).
  var labelLayer = document.createElement('div');
  labelLayer.className = 'label-layer';
  art.appendChild(labelLayer);

  function fitLabelLayer() {
    if (pix.hidden || !pix.width) { labelLayer.style.display = 'none'; return; }
    var ar = art.getBoundingClientRect(), pr = pix.getBoundingClientRect();
    var iw = pix.width, ih = pix.height, scale = Math.min(pr.width / iw, pr.height / ih);
    var w = iw * scale, h = ih * scale;
    labelLayer.style.display = '';
    labelLayer.style.left = (pr.left - ar.left + (pr.width - w) / 2) + 'px';
    labelLayer.style.top = (pr.top - ar.top + (pr.height - h) / 2) + 'px';
    labelLayer.style.width = w + 'px';
    labelLayer.style.height = h + 'px';
  }
  window.addEventListener('resize', fitLabelLayer);

  // Giữ nhãn trong vùng tranh: dịch ngang (--dx), mũi tên vẫn chỉ vào vật.
  function clampLabel(b) {
    if (!/from-(top|bottom)/.test(b.className)) return;
    // Nhãn phía trên mà chạm thanh nút trên cùng thì lật xuống dưới vật.
    if (b.dataset.from === 'top') {
      b.classList.remove('from-bottom'); b.classList.add('from-top');
      var tb = document.querySelector('.topbar'), tr = tb ? tb.getBoundingClientRect() : null;
      var br = b.getBoundingClientRect();
      if (tr && br.top < tr.bottom + 2 && br.right > tr.left && br.left < tr.right) { b.classList.remove('from-top'); b.classList.add('from-bottom'); }
    }
    b.style.setProperty('--dx', '0px');
    var lr = labelLayer.getBoundingClientRect(), r = b.getBoundingClientRect(), dx = 0, pad = 4;
    if (r.left < lr.left + pad) dx = lr.left + pad - r.left;
    else if (r.right > lr.right - pad) dx = lr.right - pad - r.right;
    var maxShift = r.width / 2 - 14;            // để mũi tên không rời khỏi nhãn
    dx = Math.max(-maxShift, Math.min(maxShift, dx));
    b.style.setProperty('--dx', dx + 'px');
  }
  function clampAllLabels() { Array.prototype.forEach.call(labelLayer.children, clampLabel); }
  window.addEventListener('resize', function () { requestAnimationFrame(clampAllLabels); });

  function vocabOf(word) {
    var list = (lesson && lesson.vocab) || [];
    for (var i = 0; i < list.length; i++) if (list[i].word === word) return list[i];
    return null;
  }

  // Cảnh có "labels": [{ "word": "audience", "x": 50, "y": 70, "from": "top" }] (x, y tính % theo tranh).
  function renderLabels(s) {
    labelLayer.innerHTML = '';
    if (!s.labels || !s.labels.length) return;
    fitLabelLayer();
    s.labels.forEach(function (l, n) {
      var v = vocabOf(l.word);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene-label from-' + (l.from || 'top');
      b.dataset.from = l.from || 'top';
      b.style.left = l.x + '%'; b.style.top = l.y + '%';
      b.style.animationDelay = (0.6 + n * 0.3) + 's';
      var w = document.createElement('span'); w.className = 'sl-word'; w.textContent = (l.text || l.word).toUpperCase();
      b.appendChild(w);
      if (v) {
        var m = document.createElement('span'); m.className = 'sl-mean';
        m.textContent = v.pos + '. ' + v.ipa + ' – ' + v.vi;
        b.appendChild(m);
        b.setAttribute('aria-label', l.word + ': ' + v.vi);
      }
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = b.classList.toggle('open');
        b.setAttribute('aria-expanded', String(open));
        speak(l.word, { rate: 0.8 });
        clampLabel(b);
      });
      labelLayer.appendChild(b);
      clampLabel(b);
    });
  }

  // Hộp câu lệnh: tiếng Anh luôn hiện, nghĩa tiếng Việt hiện khi bấm "Nghĩa".
  function taskBox(p) {
    var d = document.createElement('div');
    d.className = 'task';
    d.innerHTML = '<div class="t-en"></div><div class="t-vi"></div><button type="button" class="vi-toggle" aria-pressed="false">Nghĩa</button>';
    d.querySelector('.t-en').textContent = p.en;
    d.querySelector('.t-vi').textContent = p.vi;
    var t = d.querySelector('.vi-toggle'); t.setAttribute('data-nghe-ok', '');
    t.addEventListener('click', function () {
      var on = d.classList.toggle('show-vi');
      t.setAttribute('aria-pressed', String(on));
      t.textContent = on ? 'Ẩn nghĩa' : 'Nghĩa';
    });
    return d;
  }
  function setTask(box, p) {
    box.querySelector('.t-en').textContent = p.en;
    box.querySelector('.t-vi').textContent = p.vi;
  }

  function startHint(el) {
    clearTimeout(hintTimer);
    el.classList.remove('hint');
    hintTimer = setTimeout(function () { el.classList.add('hint'); }, 5000);
  }

  function skipLink(onSkip) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'skip-task'; b.textContent = 'Bỏ qua thao tác';
    b.addEventListener('click', onSkip);
    return b;
  }

  function clearScene() {
    clearInterval(revealTimer); clearTimeout(hintTimer); cancelAnimationFrame(holdRAF); clearInterval(frameTimer);
    stopRetro(); clearTimeout(retro.talkTimer);
    if (dragCleanup) { dragCleanup(); dragCleanup = null; }
    interact.innerHTML = '';
    labelLayer.innerHTML = '';
    interact.parentNode.classList.remove('busy', 'find-retro');
  }

  /* ---------- Cảnh tương tác ---------- */
  function sceneHold(s) {
    btnNext.hidden = true;
    var p = s.prompts;
    var box = taskBox(p.start);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'hold-btn'; btn.textContent = s.button || 'Giữ';
    var bar = document.createElement('div'); bar.className = 'bar'; bar.innerHTML = '<i></i>';
    var fill = bar.firstChild;
    var need = (s.seconds || 3) * 1000, got = 0, holding = false, last = 0, done = false;

    function tick(t) {
      if (!holding || done) return;
      got += t - last; last = t;
      fill.style.width = Math.min(100, got / need * 100) + '%';
      if (got >= need) return finish();
      holdRAF = requestAnimationFrame(tick);
    }
    function down(e) {
      if (done) return;
      if (e && e.pointerId !== undefined && btn.setPointerCapture) try { btn.setPointerCapture(e.pointerId); } catch (x) {}
      holding = true; btn.classList.add('active'); btn.classList.remove('hint'); clearTimeout(hintTimer);
      setTask(box, p.holding); sfx('select'); retro.st.moving = true;
      last = performance.now(); holdRAF = requestAnimationFrame(tick);
    }
    function up() {
      if (!holding || done) return;
      holding = false; btn.classList.remove('active'); cancelAnimationFrame(holdRAF);
      setTask(box, p.paused); startHint(btn); retro.st.moving = false;
    }
    function finish() {
      done = true; holding = false; btn.classList.remove('active');
      fill.style.width = '100%'; btn.disabled = true;
      retro.st.done = true; retro.st.moving = false; retroPaint(); sfx('success');
      setTask(box, p.done); sayLine(p.done);
      skip.hidden = true; btnNext.hidden = false; btnNext.focus();
    }
    btn.addEventListener('pointerdown', function (e) { e.preventDefault(); down(e); });
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } });
    btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') up(); });

    var skip = skipLink(finish);
    interact.append(box, btn, bar, skip);
    startHint(btn);
  }

  // Cảnh tìm bạn kiểu retro: các bạn đứng ngay trong tranh, vùng chạm trong suốt phủ lên từng bạn.
  function sceneFindRetro(s, spots) {
    btnNext.hidden = true;
    interact.parentNode.classList.add('find-retro');
    var box = taskBox(s.prompt), done = false, btns = [];
    var F = retro.st.find;
    fitLabelLayer();
    function finish(k) {
      done = true; F.rightK = k; F.hover = null; retroPaint(); sfx('success');
      if (btns[k]) btns[k].classList.add('right');
      btns.forEach(function (b) { b.disabled = true; });
      setTask(box, s.done); sayLine(s.done);
      skip.hidden = true; btnNext.hidden = false; btnNext.focus();
    }
    s.targets.forEach(function (t, k) {
      var sp = spots[k], b = document.createElement('button');
      b.type = 'button'; b.className = 'kid kid-hit';
      b.setAttribute('aria-label', t.label);
      b.style.left = (sp.x / RA.W * 100) + '%'; b.style.top = (sp.y / RA.H * 100) + '%';
      b.style.width = (sp.w / RA.W * 100) + '%'; b.style.height = (sp.h / RA.H * 100) + '%';
      b.innerHTML = '<span class="lbl"></span>';
      b.querySelector('.lbl').textContent = t.label;
      b.addEventListener('pointerenter', function () { F.hover = k; });
      b.addEventListener('pointerleave', function () { if (F.hover === k) F.hover = null; });
      b.addEventListener('focus', function () { F.hover = k; retroPaint(); });
      b.addEventListener('click', function () {
        if (done) return;
        if (t.correct) return finish(k);
        F.wrongK = k; F.wrongT = now(); retroPaint(); sfx('wrong');
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        setTask(box, s.wrong);
        startHint(box);
      });
      btns.push(b); labelLayer.appendChild(b);
    });
    var skip = skipLink(function () { finish(s.targets.findIndex(function (t) { return t.correct; })); });
    interact.append(box, skip);
    startHint(box);
  }

  function sceneFind(s) {
    var spots = retro.on && RA.findSpots(s);
    if (spots) return sceneFindRetro(s, spots);
    btnNext.hidden = true;
    var box = taskBox(s.prompt);
    var row = document.createElement('div'); row.className = 'row';
    var done = false;
    function finish(target) {
      done = true;
      if (target) target.classList.add('right');
      setTask(box, s.done); sayLine(s.done);
      skip.hidden = true; btnNext.hidden = false; btnNext.focus();
    }
    s.targets.forEach(function (t) {
      var k = document.createElement('button');
      k.type = 'button'; k.className = 'kid';
      k.setAttribute('aria-label', t.label);
      if (PA && t.sprite && PA.sprites[t.sprite]) {
        // Nhân vật pixel thật cho cảnh tìm bạn
        var cv = PA.sprite(t.sprite);
        cv.className = 'kid-sprite';
        k.appendChild(cv);
        var lb = document.createElement('span'); lb.className = 'lbl'; k.appendChild(lb);
      } else {
        k.innerHTML = '<span class="head"><span class="acc"></span></span><span class="body"></span><span class="lbl"></span>';
        k.querySelector('.acc').style.background = t.colors[0];
        k.querySelector('.body').style.background = t.colors[1];
      }
      k.querySelector('.lbl').textContent = t.label;
      k.addEventListener('click', function () {
        if (done) return;
        if (t.correct) return finish(k);
        k.classList.remove('wrong'); void k.offsetWidth; k.classList.add('wrong');
        setTask(box, s.wrong);
        startHint(box);
      });
      row.appendChild(k);
    });
    var skip = skipLink(function () {
      finish(row.children[s.targets.findIndex(function (t) { return t.correct; })]);
    });
    interact.append(box, row, skip);
    startHint(box);
  }


  /* ---------- Kéo thả: dùng chung cho pour và dip ---------- */
  // Tạo sân chơi: vật (item) bên trái, vùng đích (target) bên phải, lớp SVG để vẽ gợi ý.
  function makeArena(s) {
    var a = document.createElement('div');
    a.className = 'arena';
    function piece(cls, file, label) {
      var el = document.createElement('div');
      el.className = cls;
      var cap = document.createElement('span');
      cap.className = 'piece-label';
      cap.textContent = label || file || '';
      if (file) {
        var img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.onerror = function () { img.remove(); el.classList.add('no-img'); };
        img.src = 'lessons/' + lessonId + '/' + file;
        el.appendChild(img);
      } else el.classList.add('no-img');
      el.appendChild(cap);
      return el;
    }
    var target = piece('target', s.target, s.targetLabel);
    var item = piece('item', s.item, s.itemLabel);
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', 'Kéo ' + (s.itemLabel || 'vật') + ' tới ' + (s.targetLabel || 'vùng đích'));
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'hint-svg');
    svg.setAttribute('aria-hidden', 'true');
    a.append(target, item, svg);
    return { el: a, item: item, target: target, svg: svg };
  }

  // Theo dõi kéo bằng Pointer Events (chuột, cảm ứng, bút). Không cho trang cuộn khi đang kéo.
  function makeDraggable(ar, onState) {
    var item = ar.item, dx = 0, dy = 0, ax = 0, ay = 0, startX = 0, startY = 0, baseX = 0, baseY = 0;
    var st = { dragging: false, locked: false };
    function place() { ax = dx; ay = dy; item.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    function clamp() {
      var A = ar.el.getBoundingClientRect(), r = item.getBoundingClientRect();
      var left = r.left - ax, top = r.top - ay; // vị trí gốc (trừ phần đã dịch đang hiển thị)
      dx = Math.min(Math.max(dx, A.left - left), A.right - (left + r.width));
      dy = Math.min(Math.max(dy, A.top - top), A.bottom - (top + r.height));
    }
    function down(e) {
      if (st.locked) return;
      e.preventDefault();
      try { item.setPointerCapture(e.pointerId); } catch (x) {}
      st.dragging = true;
      startX = e.clientX; startY = e.clientY; baseX = dx; baseY = dy;
      item.classList.add('dragging');
      onState('down');
    }
    function move(e) {
      if (!st.dragging) return;
      e.preventDefault();
      dx = baseX + e.clientX - startX; dy = baseY + e.clientY - startY;
      clamp(); place();
      onState('move');
    }
    function up() {
      if (!st.dragging) return;
      st.dragging = false;
      item.classList.remove('dragging');
      onState('up');
    }
    function block(e) { if (st.dragging) e.preventDefault(); }
    item.addEventListener('pointerdown', down);
    item.addEventListener('pointermove', move);
    item.addEventListener('pointerup', up);
    item.addEventListener('pointercancel', up);
    item.addEventListener('lostpointercapture', up);
    document.addEventListener('touchmove', block, { passive: false });
    dragCleanup = function () { document.removeEventListener('touchmove', block); };
    st.inside = function () {
      var t = ar.target.getBoundingClientRect(), r = item.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return cx > t.left && cx < t.right && cy > t.top && cy < t.bottom;
    };
    st.touching = function () {
      var t = ar.target.getBoundingClientRect(), r = item.getBoundingClientRect();
      return !(r.right < t.left || r.left > t.right || r.bottom < t.top || r.top > t.bottom);
    };
    return st;
  }

  // Gợi ý: đường chấm + mũi tên từ vật tới đích (hoặc mũi tên đi lên khi cần nhấc ra).
  function drawHint(ar, mode) {
    var A = ar.el.getBoundingClientRect(), r = ar.item.getBoundingClientRect(), t = ar.target.getBoundingClientRect();
    var x1 = r.left + r.width / 2 - A.left, y1 = r.top + r.height / 2 - A.top, x2, y2;
    if (mode === 'up') { x2 = x1; y2 = Math.max(8, r.top - A.top - 40); }
    else { x2 = t.left + t.width / 2 - A.left; y2 = t.top + t.height / 2 - A.top; }
    ar.svg.setAttribute('viewBox', '0 0 ' + A.width + ' ' + A.height);
    ar.svg.innerHTML = '<defs><marker id="hint-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
      '<path d="M0 0L10 5L0 10z" fill="#ffd36e"/></marker></defs>' +
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#ffd36e" stroke-width="3" stroke-dasharray="6 7" marker-end="url(#hint-arrow)"/>';
    ar.el.classList.add('hinting');
  }
  function clearHint(ar) { ar.svg.innerHTML = ''; ar.el.classList.remove('hinting'); }
  function armHint(ar, mode) {
    clearTimeout(hintTimer);
    clearHint(ar);
    hintTimer = setTimeout(function () { drawHint(ar, typeof mode === 'function' ? mode() : mode); }, 5000);
  }

  function doneTask(box, p, skip) {
    setTask(box, p); sayLine(p);
    skip.hidden = true; btnNext.hidden = false; btnNext.focus();
  }

  /* ---------- pour: kéo vào đích rồi giữ ---------- */
  function scenePour(s) {
    btnNext.hidden = true;
    var say = s.say, box = taskBox(say.start), ar = makeArena(s);
    var bar = document.createElement('div'); bar.className = 'bar'; bar.innerHTML = '<i></i>';
    var fill = bar.firstChild;
    var need = (s.seconds || 3) * 1000, got = 0, last = 0, done = false, mode = 'start';
    var drag = makeDraggable(ar, function (ev) {
      if (done) return;
      clearTimeout(hintTimer); clearHint(ar);
      if (ev === 'down') { last = performance.now(); cancelAnimationFrame(holdRAF); holdRAF = requestAnimationFrame(tick); }
      if (ev === 'up') {
        cancelAnimationFrame(holdRAF);
        ar.target.classList.remove('active');
        if (got > 0) setMode('paused');
        armHint(ar, 'target');
      }
    });
    function setMode(m) { if (m !== mode && say[m]) { mode = m; setTask(box, say[m]); } }
    function tick(t) {
      if (done || !drag.dragging) return;
      var dt = t - last; last = t;
      if (drag.inside()) {
        got += dt;
        ar.target.classList.add('active');
        setMode('holding');
      } else {
        ar.target.classList.remove('active');
        setMode(got > 0 ? 'paused' : 'start');
      }
      fill.style.width = Math.min(100, got / need * 100) + '%';
      if (got >= need) return finish();
      holdRAF = requestAnimationFrame(tick);
    }
    function finish() {
      if (done) return;
      done = true; drag.locked = true; cancelAnimationFrame(holdRAF); clearTimeout(hintTimer); clearHint(ar);
      fill.style.width = '100%'; ar.target.classList.remove('active'); ar.target.classList.add('full');
      doneTask(box, say.done, skip);
    }
    var skip = skipLink(finish);
    interact.append(box, ar.el, bar, skip);
    armHint(ar, 'target');
  }

  /* ---------- dip: đưa vào, giữ ngắn, nhấc ra hẳn = 1 lượt ---------- */
  function sceneDip(s) {
    btnNext.hidden = true;
    var say = s.say, box = taskBox(say.start), ar = makeArena(s);
    var times = s.times || 3, holdNeed = (s.hold || 0.6) * 1000, count = 0, inT = 0, last = 0;
    var phase = 'out', done = false; // out -> in -> dipped -> (nhấc ra) -> out
    var counter = document.createElement('div');
    counter.className = 'counter';
    counter.setAttribute('aria-label', 'Số lượt');
    for (var i = 0; i < times; i++) counter.appendChild(document.createElement('i'));
    var drag = makeDraggable(ar, function (ev) {
      if (done) return;
      clearTimeout(hintTimer); clearHint(ar);
      if (ev === 'down') { last = performance.now(); cancelAnimationFrame(holdRAF); holdRAF = requestAnimationFrame(tick); }
      if (ev === 'up') {
        cancelAnimationFrame(holdRAF);
        if (phase === 'in') { phase = 'out'; inT = 0; }
        armHint(ar, function () { return phase === 'dipped' ? 'up' : 'target'; });
      }
    });
    function tick(t) {
      if (done || !drag.dragging) return;
      var dt = t - last; last = t;
      if (phase === 'out' && drag.inside()) { phase = 'in'; inT = 0; setTask(box, say.inside); ar.target.classList.add('active'); }
      if (phase === 'in') {
        if (!drag.inside()) { phase = 'out'; ar.target.classList.remove('active'); setTask(box, count ? say.again : say.start); }
        else {
          inT += dt;
          if (inT >= holdNeed) {
            phase = 'dipped';
            ar.item.style.setProperty('--lvl', String((count + 1) / times));
            setTask(box, say.lift);
          }
        }
      }
      if (phase === 'dipped' && !drag.touching()) {
        count++;
        phase = 'out';
        ar.target.classList.remove('active');
        counter.children[count - 1].classList.add('on');
        if (count >= times) return finish();
        setTask(box, say.again);
      }
      holdRAF = requestAnimationFrame(tick);
    }
    function finish() {
      if (done) return;
      done = true; drag.locked = true; cancelAnimationFrame(holdRAF); clearTimeout(hintTimer); clearHint(ar);
      Array.prototype.forEach.call(counter.children, function (c) { c.classList.add('on'); });
      ar.item.style.setProperty('--lvl', '1');
      doneTask(box, say.done, skip);
    }
    var skip = skipLink(finish);
    interact.append(box, ar.el, counter, skip);
    armHint(ar, 'target');
  }

  /* ---------- button: một nút hành động là một phần câu chuyện ---------- */
  function sceneButton(s) {
    btnNext.hidden = true;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn big story-btn';
    b.textContent = s.label;
    var vi = document.createElement('p');
    vi.className = 'story-btn-vi';
    vi.textContent = s.label_vi || '';
    b.addEventListener('click', function () { b.disabled = true; sfx('pop'); speak(s.label, { audio: s.label_audio }); setTimeout(function () { if (N) N.sau(function () { next(true); }); else next(true); }, 20); });
    interact.append(b, vi);
    b.focus({ preventScroll: true });
  }

  /* ---------- Điều hướng ---------- */
  function show(i) {
    clearScene();
    idx = i;
    var s = scenes[i];
    $('count').textContent = (i + 1) + ' / ' + scenes.length;
    setArt(s);
    reveal(s.en);
    viEl.textContent = s.vi;
    btnNext.hidden = false;
    btnNext.textContent = i === scenes.length - 1 ? 'Xong ▶' : 'Tiếp ▶';
    speak(s.en, { audio: s.audio });
    if (i > 0) sfx('advance');
    retro.talkTimer = setTimeout(function () { retro.st.talking = false; }, Math.min(9000, 300 + plain(s.en).split(/\s+/).length * 140));
    renderLabels(s);
    var handlers = { hold: sceneHold, find: sceneFind, pour: scenePour, dip: sceneDip, button: sceneButton };
    if (handlers[s.type]) { interact.parentNode.classList.add('busy'); handlers[s.type](s); }
    store.set('rq-pos-' + lessonId, String(i));
  }

  function next(force) {
    if (force !== true && N && N.busy()) return;
    if (force !== true && enEl.querySelector('.w:not(.on)') && !btnNext.hidden) { finishReveal(); return; }
    if (idx < scenes.length - 1) show(idx + 1);
    else finishStory();
  }

  function finishStory() {
    clearScene(); stopSpeech(); if (N) N.xoa();
    if (RS) { RS.music(null); sfx('success'); }
    if (window.Stars) window.Stars.set(lessonId, 'story', 1);
    var o = $('start');
    var isCut = maxScenes && maxScenes < lesson.story.length;
    $('title').textContent = isCut ? 'Hết phần chạy thử (' + scenes.length + ' cảnh)' : 'Hết truyện!';
    $('hook').textContent = isCut
      ? 'Bỏ "max=' + maxScenes + '" khỏi đường dẫn để xem đủ ' + lesson.story.length + ' cảnh.'
      : (lesson.end_vi || ('Giờ học ' + ((lesson.vocab && lesson.vocab.length) || '') + ' từ mới rồi đọc bài "' + lesson.title + '".'));
    var b = $('btnStart');
    b.textContent = 'Học từ vựng ▶';
    b.hidden = !(lesson.vocab && lesson.vocab.length);
    b.onclick = function () { if (window.Reading) window.Reading.showVocab(); };
    $('btnAgain').hidden = false;
    $('note').textContent = '';
    o.hidden = false;
  }

  function applyPrefs() {
    stage.classList.toggle('en-only', enOnly);
    $('btnLang').textContent = enOnly ? 'EN' : 'EN-VI';
    $('btnLang').setAttribute('aria-pressed', String(!enOnly));
    $('btnMute').textContent = muted ? '🔇' : '🔊';
    $('btnMute').setAttribute('aria-pressed', String(muted));
    $('btnMute').setAttribute('aria-label', muted ? 'Bật tiếng' : 'Tắt tiếng');
    if (RS) { RS.setMuted(muted); if (muted) RS.music(null); else if (retro.on) { RS.unlock(); RS.music(RA.music(retro.scene.bg)); } }
  }

  window.RQ = { speak: speak, stopSpeech: stopSpeech, store: store, lessonId: lessonId,
    hideStory: function () { stopSpeech(); if (N) N.xoa(); clearScene(); if (RS) RS.music(null); stage.hidden = true; },
    showStory: function () { stage.hidden = false; $('start').hidden = true; show(0); } };

  btnNext.addEventListener('click', function () { next(); });
  btnReplay.addEventListener('click', function () { finishReveal(); speak(scenes[idx].en, { audio: scenes[idx].audio }); });
  $('btnLang').addEventListener('click', function () { enOnly = !enOnly; store.set('rq-en-only', enOnly ? '1' : '0'); applyPrefs(); });
  $('btnMute').addEventListener('click', function () {
    muted = !muted; store.set('rq-muted', muted ? '1' : '0'); applyPrefs();
    if (muted) stopSpeech();
  });
  $('btnSkip').addEventListener('click', finishStory);
  $('btnAgain').addEventListener('click', function () { $('start').hidden = true; $('btnAgain').hidden = true; show(0); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' && !stage.hidden && !btnNext.hidden && $('start').hidden) { if (N && N.busy()) N.nhac('🔊 Nghe hết câu này rồi bấm tiếp nhé!'); else next(); }
  });

  // "Bỏ qua truyện" chỉ hiện khi HỌC SINH này đã xem hết truyện một lần (rq-gate-v1; giáo viên ?gv=1 luôn thấy)
  try { $('btnSkip').hidden = !(window.Stars && window.Stars.daXem(lessonId)); } catch (e) { /* bỏ qua */ }

  document.addEventListener('pointerdown', function () { if (RS && !muted) RS.unlock(); }, { once: true });
  applyPrefs();
  if (!hasSpeech) $('note').textContent = 'Máy này không có giọng đọc, bạn vẫn học được bình thường.';

  fetch('lessons/' + lessonId + '/lesson.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      lesson = data;
      scenes = maxScenes ? data.story.slice(0, maxScenes) : data.story;
      document.title = data.title;
      $('title').textContent = data.title;
      $('hook').textContent = data.hook_vi || '';
      var b = $('btnStart');
      b.disabled = false;
      b.onclick = function () { $('start').hidden = true; show(0); };
      document.dispatchEvent(new CustomEvent('lesson:loaded', { detail: data }));
    })
    .catch(function () {
      $('title').textContent = 'Không tải được bài học';
      $('hook').textContent = 'Kiểm tra đường dẫn hoặc mạng rồi tải lại trang.';
    });
})();
