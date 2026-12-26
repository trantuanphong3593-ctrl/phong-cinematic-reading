/* =====================================================================
   MÀN INTRO BÀI 3 — "THEN & NOW" (Unit 6: Vietnamese lifestyle: then and now)
   5 cảnh: title → ask → warp (giữ nút tua 1975→2026) → objects (3 cặp đồ vật) → finish.
   Vẽ pixel trên canvas 320x180; chữ, nút, phụ đề bằng HTML. Âm thanh tự tạo bằng Web Audio.
   Không tải gì từ mạng ngoài, không lưu gì ngoài máy (localStorage: rq-muted, rq-intro-bai-03).
   ===================================================================== */
(function () {
  'use strict';
  var W = 320, H = 180, LESSON = 'lesson.html?id=bai-03', DONE_KEY = 'rq-intro-bai-03';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), g = cv.getContext('2d');
  var K = 2;                       // canvas thật 640x360 cho ảnh nét; mọi toạ độ vẽ vẫn là 320x180
  cv.width = W * K; cv.height = H * K;
  g.imageSmoothingEnabled = false;

  /* ---------------- Ảnh Gemini (12/2026): nền + nhân vật; chưa tải xong thì vẽ tranh pixel cũ ---------------- */
  var IMG = {}, IMG_BASE = 'lessons/bai-03/img/', IMG_BG = ['dawn', 'city', 'porch'];
  function im(n) {
    var x = IMG[n];
    if (!x) { x = IMG[n] = new Image(); x.src = IMG_BASE + n + (IMG_BG.indexOf(n) >= 0 ? '.webp' : '.png'); }
    return x.complete && x.naturalWidth ? x : null;
  }
  function imOK(list) { for (var i = 0; i < list.length; i++) if (!im(list[i])) return false; return true; }
  var FAM0 = ['f-gpa', 'f-gma', 'f-dad0', 'f-mom0', 'ynam', 'f-sis0'], FAM1 = ['f-dad1', 'f-mom1', 'mai-happy', 'f-bro1'];
  ['dawn', 'city', 'porch', 'gnam', 'gnam-hat', 'mai-happy'].concat(FAM0, FAM1).forEach(im);
  var FH = { 'f-gpa': 62, 'f-gma': 58, 'f-dad0': 66, 'f-mom0': 62, 'ynam': 58, 'f-sis0': 44, 'f-dad1': 66, 'f-mom1': 62, 'mai-happy': 58, 'f-bro1': 46, 'gnam': 70, 'gnam-hat': 72 };
  function softShadow(x, foot, w) {
    var gr = c.createRadialGradient(x, foot, 0, x, foot, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(x, foot); c.scale(1, 0.22); c.translate(-x, -foot); c.fillStyle = gr; c.fillRect(x - w / 2, foot - w / 2, w, w); c.restore();
  }
  // Nhân vật ảnh: tâm x, chân y, cao h; thở nhẹ (lệch nhịp theo ph)
  function person(n, x, foot, h, t, ph) {
    var p = im(n); if (!p) return;
    var w = p.naturalWidth * h / p.naturalHeight, br = reduce ? 0 : Math.sin(t / 450 + (ph || 0)) * 0.009, hh = h * (1 + br);
    c.imageSmoothingEnabled = true; softShadow(x, foot, w * 0.9);
    c.drawImage(p, x - w / 2, foot - hh, w, hh); c.imageSmoothingEnabled = false;
  }
  // Ảnh nền phủ khung (sx, sy, sw, sh là phần ảnh 640x360 cần lấy) vào vùng dx..dx+dw
  function photo(n, sx, sy, sw, sh, dx, dy, dw, dh) {
    var p = im(n); if (!p) return false; var k = p.naturalWidth / 640;
    c.imageSmoothingEnabled = true; c.drawImage(p, sx * k, sy * k, sw * k, sh * k, dx, dy, dw, dh); c.imageSmoothingEnabled = false; return true;
  }
  function soft(x, y, r, col, a) {
    var gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------- Màu: THEN (vàng nâu hoài cổ) / NOW (xanh dương rực rỡ) ---------------- */
  var THEN = { sky0: '#f3d79a', sky1: '#d9a35a', far: '#b88a52', ground: '#a87a44', ground2: '#8a6034', line: '#6e4a28', ink: '#3b2614', glow: '#ffe7a8' };
  var NOW  = { sky0: '#7fe0ff', sky1: '#1e6fe0', far: '#4a8fd8', ground: '#5d6f8f', ground2: '#46566f', line: '#2d3a52', ink: '#101a33', glow: '#bff4ff' };
  function hx(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) { var x = hx(a), y = hx(b); return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function pal(t) { var o = {}; for (var k in THEN) o[k] = mix(THEN[k], NOW[k], t); return o; }
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

  /* ---------------- Bút vẽ pixel ---------------- */
  var c = g; // bút hiện tại (đổi sang canvas phụ khi cần)
  function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function P(x, y, col) { R(x, y, 1, 1, col); }
  function line(x0, y0, x1, y1, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { P(x0, y0, col); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function ring(cx, cy, r, col) { for (var a = 0; a < 64; a++) { var t = a / 64 * Math.PI * 2; P(cx + Math.round(Math.cos(t) * r), cy + Math.round(Math.sin(t) * r), col); } }
  function disc(cx, cy, rx, ry, col) { for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01))); R(cx - w, cy + y, w * 2 + 1, 1, col); } }
  var patCache = {};
  function dither(a, b) { // ô 2x2 ca rô hai màu: chuyển màu kiểu 16-bit
    var k = a + b; if (patCache[k]) return patCache[k];
    var t = document.createElement('canvas'); t.width = t.height = 2; var q = t.getContext('2d');
    q.fillStyle = a; q.fillRect(0, 0, 2, 2); q.fillStyle = b; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1);
    return (patCache[k] = g.createPattern(t, 'repeat'));
  }
  function sky(x, w, y0, y1, a, b) { // dải màu bậc thang có hàng ca rô giữa các bậc
    var n = 8, hgt = (y1 - y0) / n;
    for (var i = 0; i < n; i++) {
      var col = mix(a, b, i / (n - 1)), y = y0 + i * hgt;
      R(x, y, w, hgt + 1, col);
      if (i) { c.fillStyle = dither(mix(a, b, (i - 1) / (n - 1)), col); c.fillRect(x, Math.round(y), w, 2); }
    }
  }
  // Chữ pixel nhỏ 3x5 cho dấu "?" và số trong tranh
  function qmark(x, y, s, col) { [[1,0],[2,0],[3,0],[0,1],[4,1],[4,2],[3,3],[2,4],[2,5],[2,7]].forEach(function (d) { R(x + d[0] * s, y + d[1] * s, s, s, col); }); }

  /* ---------------- Nhân vật (dùng bộ chibi của pixel-art.js) ---------------- */
  var PA = window.PixelArt, SPR = {};
  function spr(k) {
    if (SPR[k]) return SPR[k];
    var m = {
      gnam: function () { return PA.sprite('gnam'); },
      gnamHappy: function () { return PA.sprite('gnam-hat'); },
      mai: function () { return PA.sprite('mai'); },
      maiHappy: function () { return PA.sprite('mai-happy'); },
      ynam: function () { return PA.sprite('ynam'); },
      // Đại gia đình 1975: ông bà, bố mẹ, Nam, em gái
      gpa: function () { return PA.make({ hair: 'silver', hairStyle: 'short', shirt: 'brown', bottom: 'brown', beard: true, mouth: 'smile' }); },
      gma: function () { return PA.make({ hair: 'silver', hairStyle: 'long', shirt: 'brown', bottom: 'shoe', skirt: true, mouth: 'smile' }); },
      dad0: function () { return PA.make({ hair: 'hairBk', hairStyle: 'short', shirt: 'white', bottom: 'khaki', mouth: 'smile' }); },
      mom0: function () { return PA.make({ hair: 'hairBk', hairStyle: 'long', shirt: 'straw', bottom: 'shoe', skirt: true, nonla: true, mouth: 'smile' }); },
      sis0: function () { return PA.make({ hair: 'hairBk', hairStyle: 'long', shirt: 'pink', bottom: 'shoe', skirt: true, kid: true, mouth: 'smile' }); },
      // Gia đình hạt nhân 2026: bố mẹ, Mai, em trai
      dad1: function () { return PA.make({ hair: 'hairBk', hairStyle: 'short', shirt: 'blue', bottom: 'navy', glasses: true, mouth: 'smile' }); },
      mom1: function () { return PA.make({ hair: 'hairBr', hairStyle: 'long', shirt: 'pink', bottom: 'navy', skirt: true, mouth: 'smile' }); },
      bro1: function () { return PA.make({ hair: 'hairBk', hairStyle: 'spiky', shirt: 'orange', bottom: 'navy', kid: true, mouth: 'grin' }); }
    };
    return (SPR[k] = m[k]());
  }
  function put(k, x, footY, s) { s = s || 1; var im = spr(k); c.drawImage(im, Math.round(x), Math.round(footY - im.height * s), im.width * s, im.height * s); }

  /* ---------------- Vật thể vẽ tay ---------------- */
  function thatched(x, y) { // nhà mái lá; (x, y) = góc dưới trái tường
    R(x + 4, y - 28, 76, 28, '#c9995e'); R(x + 4, y - 4, 76, 4, '#9c6f3e');
    for (var i = 0; i < 9; i++) R(x + 8 + i * 8, y - 27, 1, 23, '#b0844f');          // vách tre
    R(x + 34, y - 21, 14, 21, '#5a3a20'); R(x + 36, y - 19, 10, 19, '#432a16');        // cửa
    [[12], [58]].forEach(function (w) { R(x + w[0], y - 20, 12, 9, '#3b2614'); for (var j = 0; j < 4; j++) R(x + w[0] + 1 + j * 3, y - 20, 1, 9, '#b0844f'); });
    for (var k = 0; k <= 22; k++) { // mái: hình thang, sọc rơm
      var ins = k * 1.45, xl = x - 6 + ins, w2 = 96 - ins * 2, yy = y - 28 - k;
      R(xl, yy, w2, 1, k % 3 === 0 ? '#a8823c' : '#d8b25e');
      for (var s = 0; s < w2; s += 3) if (hash(s + x, k) > 0.62) P(xl + s, yy, '#8a6a2c');
    }
    for (var e = 0; e < 96; e += 2) P(x - 6 + e, y - 27 + (hash(e, 7) > 0.5 ? 1 : 0), '#8a6a2c'); // rìa mái lởm chởm
    R(x + 30, y - 52, 24, 2, '#7a5a24');
  }
  function bicycle(x, y, col) {
    ring(x - 11, y - 7, 7, col); ring(x + 11, y - 7, 7, col); P(x - 11, y - 7, col); P(x + 11, y - 7, col);
    line(x - 11, y - 7, x - 2, y - 7, col); line(x - 2, y - 7, x - 6, y - 16, col); line(x - 6, y - 16, x + 7, y - 16, col);
    line(x + 7, y - 16, x - 2, y - 7, col); line(x + 7, y - 16, x + 11, y - 7, col); line(x + 7, y - 16, x + 6, y - 20, col);
    R(x + 3, y - 21, 6, 1, col); R(x - 9, y - 18, 6, 2, col); R(x - 3, y - 15, 1, 1, '#c0392b');
  }
  function bamboo(x, y, h, t) {
    for (var i = 0; i < h; i++) { R(x, y - i, 2, 1, i % 9 === 0 ? '#5f7d2b' : '#8fb24a'); }
    var sw = Math.round(Math.sin(t / 700 + x) * 1);
    [[-6, h - 4], [3, h - 9], [-5, h - 15], [4, h - 20]].forEach(function (l) { R(x + l[0] + sw, y - l[1], 6, 2, '#6f9a35'); });
  }
  function city(x0, x1, y, t) { // nhà cao tầng có cửa sổ nhấp nháy
    var B = [[0, 26, 70, '#2a4f8f'], [22, 20, 96, '#3460a8'], [40, 28, 58, '#284a86'], [66, 22, 112, '#3a6cc0'], [86, 30, 80, '#2c5498'], [114, 22, 100, '#3664b0'], [134, 26, 66, '#2a4f8f']];
    B.forEach(function (b, n) {
      var bx = x0 + b[0]; if (bx > x1) return;
      var w = Math.min(b[1], x1 - bx), hgt = b[2];
      R(bx, y - hgt, w, hgt, b[3]); R(bx, y - hgt, 2, hgt, '#5c8fe0');
      for (var wy = y - hgt + 5; wy < y - 6; wy += 6) for (var wx = bx + 4; wx < bx + w - 3; wx += 5) {
        var on = hash(wx, wy) > 0.45 + 0.15 * Math.sin(t / 900 + wx * wy);
        R(wx, wy, 3, 3, on ? '#bff4ff' : '#1b3566');
      }
      if (n === 3) { R(bx + 10, y - hgt - 10, 1, 10, '#c9e6ff'); P(bx + 10, y - hgt - 11, (t / 400 | 0) % 2 ? '#ff4d6d' : '#7a1f30'); }
    });
  }
  function metro(x0, x1, y, t) { // đường ray trên cao + tàu điện chạy
    R(x0, y, x1 - x0, 4, '#d9e6f5'); R(x0, y + 4, x1 - x0, 1, '#8aa0bf');
    for (var px = x0 + 8; px < x1; px += 30) R(px, y + 5, 5, 30, '#b9c9de');
    var span = (x1 - x0) + 140, off = reduce ? 30 : (t / 28) % span;
    c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, H); c.clip();
    for (var k = 0; k < 3; k++) {
      var tx = x1 - off + k * 46;
      R(tx, y - 13, 44, 13, '#f4f8ff'); R(tx, y - 5, 44, 2, '#1e6fe0'); R(tx, y - 13, 44, 1, '#c9d6e8');
      for (var w = 3; w < 40; w += 8) R(tx + w, y - 11, 5, 4, '#2b4d7d');
      if (k === 0) R(tx, y - 12, 3, 8, '#ffd84a');
    }
    c.restore();
  }
  function apartment(x, y) { // căn hộ hiện đại
    R(x, y - 128, 100, 128, '#e9eef7'); R(x, y - 128, 100, 4, '#b9c4d8'); R(x + 96, y - 128, 4, 128, '#c6cfdf');
    for (var f = 0; f < 6; f++) {
      var fy = y - 120 + f * 19;
      [6, 52].forEach(function (wx) {
        R(x + wx, fy, 40, 12, '#6fb8ff'); R(x + wx, fy, 40, 2, '#bfe6ff'); R(x + wx + 19, fy, 2, 12, '#e9eef7');
        R(x + wx - 2, fy + 12, 44, 3, '#8a96ad'); for (var r = 0; r < 44; r += 4) R(x + wx - 2 + r, fy + 9, 1, 3, '#8a96ad');
        if (hash(f, wx) > 0.5) { R(x + wx + 2, fy + 7, 4, 5, '#5aa648'); R(x + wx + 3, fy + 10, 2, 2, '#a8562e'); }
      });
      if (f % 2) R(x + 92, fy + 3, 6, 5, '#c6cfdf');
    }
    R(x + 40, y - 14, 20, 14, '#2a3a5c'); R(x + 36, y - 17, 28, 3, '#1e6fe0');
  }

  /* ---------------- Âm thanh retro tự tạo (Web Audio) ---------------- */
  var ac = null, master = null, muted = store('rq-muted') === '1', whoosh = null;
  function audio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination);
    return ac;
  }
  function tone(type, f0, f1, dur, vol, delay) {
    if (!ac || muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    button: function () { tone('square', 660, 990, 0.07, 0.18); },
    blip: function () { tone('square', 520 + Math.random() * 80, 0, 0.025, 0.035); },
    tick: function (p) { tone('square', 300 + p * 900, 0, 0.035, 0.09); },
    object: function () { tone('triangle', 880, 0, 0.08, 0.3); tone('triangle', 1320, 0, 0.12, 0.25, 0.07); },
    swap: function (now) { tone('sawtooth', now ? 220 : 880, now ? 880 : 220, 0.22, 0.1); },
    warpDone: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone('square', f, 0, 0.12, 0.13, i * 0.06); }); },
    finish: function () { [392, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(i > 4 ? 'triangle' : 'square', f, 0, i === 6 ? 0.5 : 0.14, 0.14, i * 0.11); }); }
  };
  function sfx(n, a) { audio(); if (SFX[n]) SFX[n](a); }
  function startWhoosh() { // tiếng tua thời gian: nhiễu trắng qua bộ lọc, cao dần theo năm
    if (!audio() || muted || whoosh) return;
    var len = ac.sampleRate, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4; bp.frequency.value = 400;
    var v = ac.createGain(); v.gain.value = 0; v.gain.setTargetAtTime(0.18, ac.currentTime, 0.05);
    src.connect(bp); bp.connect(v); v.connect(master); src.start();
    whoosh = { src: src, bp: bp, v: v };
  }
  function setWhoosh(p) { if (whoosh) whoosh.bp.frequency.setTargetAtTime(300 + p * 2400, ac.currentTime, 0.05); }
  function stopWhoosh() { if (!whoosh) return; var w = whoosh; whoosh = null; w.v.gain.setTargetAtTime(0, ac.currentTime, 0.04); w.src.stop(ac.currentTime + 0.3); }
  function setMuted(m) {
    muted = m; store('rq-muted', m ? '1' : '0');
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.5, ac.currentTime, 0.02);
    if (m) { stopWhoosh(); stopVoice(); }
    var b = $('btnSound'); b.textContent = m ? '🔇' : '🔊'; b.setAttribute('aria-pressed', String(m)); b.setAttribute('aria-label', m ? 'Bật âm thanh' : 'Tắt âm thanh');
  }

  /* ---------------- Giọng đọc AI (Kokoro af_heart, tốc độ 0.9) — mp3 theo câu tiếng Anh ---------------- */
  var VOICE = {
    "How did people live in the past? Let's find out!": 'lessons/bai-03/audio/i-01.mp3',
    "How different was Vietnamese lifestyle in the past?": 'lessons/bai-03/audio/i-02.mp3',
    "In 1975, Grandpa lived in a thatched house with his extended family.": 'lessons/bai-03/audio/i-03.mp3',
    "Today, many people live in a nuclear family in a modern flat. They have more privacy.": 'lessons/bai-03/audio/i-04.mp3',
    "Switch between THEN and NOW. Tap each object.": 'lessons/bai-03/audio/i-05.mp3',
    "Tap each object.": 'lessons/bai-03/audio/i-06.mp3',
    "Oil lamp": 'lessons/bai-03/audio/i-07.mp3',
    "Laptop": 'lessons/bai-03/audio/i-08.mp3',
    "Folk games": 'lessons/bai-03/audio/i-09.mp3',
    "Video games": 'lessons/bai-03/audio/i-10.mp3',
    "Handwritten letter": 'lessons/bai-03/audio/i-11.mp3',
    "Smartphone": 'lessons/bai-03/audio/i-12.mp3',
    "Today, new things replace old ones, and young people have more opportunities.": 'lessons/bai-03/audio/i-13.mp3',
    "Well done!": 'lessons/bai-03/audio/i-14.mp3'
  };
  var voice = null, lastSay = '', N = window.Nghe || null;   // nghe hết rồi mới qua (js/nghe.js)
  function stopVoice() { if (voice) { try { voice.pause(); } catch (e) {} voice = null; } try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function speak(text) {
    stopVoice(); lastSay = text; var src = VOICE[text]; if (N && N.cam()) return; if (muted && text && N) N.im(src, text); if (muted || !text) return;
    function fallback() { try { var u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) {} }
    if (!src) { fallback(); return; }
    try { voice = new Audio(src); if (N) N.start(voice); var pr = voice.play(); if (pr && pr.catch) pr.catch(function () { voice = null; }); voice.onerror = function () { voice = null; fallback(); }; } catch (e) { fallback(); }
  }

  /* ---------------- Phụ đề: [từ khoá] tô vàng, chữ chạy kiểu máy chữ ---------------- */
  var typing = null;
  function segs(s) { return String(s).split(/(\[[^\]]+\])/).filter(Boolean).map(function (p) { var k = p[0] === '['; return { t: k ? p.slice(1, -1) : p, kw: k }; }); }
  function fill(el, list, n) {
    el.textContent = '';
    list.forEach(function (sg) {
      if (n <= 0) return;
      var txt = sg.t.slice(0, n); n -= sg.t.length;
      if (sg.kw) { var sp = document.createElement('span'); sp.className = 'kw'; sp.textContent = txt; el.appendChild(sp); }
      else el.appendChild(document.createTextNode(txt));
    });
  }
  function say(who, en, vi) {
    if (N && N.cho(function () { say(who, en, vi); })) return;
    if (N && !say.started) N.moi({ current: false }, function () { say.started = true; audio(); say(who, en, vi); });
    clearInterval(typing);
    $('who').textContent = who || '';
    var A = segs(en || ''), B = segs(vi || ''), total = A.reduce(function (s, x) { return s + x.t.length; }, 0), n = 0;
    lastSay = A.map(function (x) { return x.t; }).join('');
    if (say.started) speak(lastSay);
    fill($('vi'), B, 0);
    function end() { clearInterval(typing); typing = null; fill($('en'), A, total); fill($('vi'), B, 1e9); }
    if (reduce || !total) { end(); return; }
    typing = setInterval(function () { n += 2; fill($('en'), A, n); if (n % 4 === 0) sfx('blip'); if (n >= total) end(); }, 30);
    say.skip = end;
  }
  $('sub').addEventListener('click', function (e) { if (typing && !e.target.closest('button,a') && say.skip) say.skip(); });
  // Nút "Bỏ qua câu": chỉ cho học sinh đã chơi hết phần này một lần (nhớ theo từng học sinh đăng nhập)
  var ME = (function () { try { var w = JSON.parse(store('rq-who') || 'null') || {}; return !w.lop || !(w.stt || w.ten) ? 'khach' : (w.khac || !w.stt) ? w.lop + '|' + String(w.ten).trim().toLowerCase() : w.lop + '|' + w.stt; } catch (e) { return 'khach'; } })();
  $('btnBo').hidden = !(store(DONE_KEY + ':' + ME) === '1' || store('rq-gv') === '1');
  $('btnBo').addEventListener('click', function () { say.started = true; audio(); if (N) N.boQua(); });
  $('btnVoice').addEventListener('click', function () { say.started = true; audio(); speak(lastSay); });

  /* ---------------- Khung cảnh, nút, chữ phủ ---------------- */
  function actions(list) {
    var box = $('actions'); box.textContent = '';
    (list || []).forEach(function (el) { box.appendChild(el); });
  }
  function btn(text, cls, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ig-btn ' + (cls || ''); b.textContent = text;
    b.addEventListener('click', function () { sfx('button'); fn(); }); return b;
  }
  function over(html) { $('over').innerHTML = html || ''; }
  function tag(id, x, y, en, vi) { // nhãn vàng đặt theo toạ độ tranh 320x180
    return '<p class="ig-t ig-tag" id="' + id + '" style="left:' + (x / W * 100) + '%;top:' + (y / H * 100) + '%">' + en + (vi ? '<small>' + vi + '</small>' : '') + '</p>';
  }

  /* ---------------- Chuyển cảnh: tan pixel ---------------- */
  var scene = null, fade = 0, fadeTo = null, lastT = 0;
  function go(name) {
    if (N) { if (N.cho(function () { go(name); })) return; N.nghi(450); }
    if (reduce) { enter(name); return; }
    fadeTo = name; fade = 0.0001;
  }
  function veil(a) { // phủ đen theo ô 8x8 (a: 0..1)
    if (a <= 0) return; c = g; g.fillStyle = '#07060f';
    for (var y = 0; y < H; y += 8) for (var x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < a) g.fillRect(x, y, 8, 8);
  }

  /* ================= CẢNH 1: TITLE ================= */
  var S = {};
  S.title = {
    enter: function () {
      over('<p class="ig-t ig-era then low">THEN · 1975</p><p class="ig-t ig-era now low">NOW · 2026</p>' +
           '<p class="ig-t ig-title"><span class="a">THEN</span> &amp; <span class="b">NOW</span></p>' +
           '<p class="ig-t ig-kick">Vietnamese lifestyle</p>');
      say('Unit 6 · Vietnamese lifestyle: then and now', 'How did people live in the past? Let\'s find out!', 'Ngày xưa mọi người sống thế nào? Cùng khám phá nhé!');
      var list = [btn('BEGIN ▶', 'gold', function () { say.started = true; go('ask'); })];
      if (store(DONE_KEY) === '1') { var a = document.createElement('a'); a.className = 'ig-btn ghost'; a.href = LESSON; a.setAttribute('data-nghe-ok', ''); a.textContent = 'VÀO ĐỌC BÀI'; list.unshift(a); }
      actions(list);
    },
    draw: function (t) {
      if (imOK(['dawn', 'city'])) {
        photo('dawn', 20, 0, 320, 360, 0, 0, 160, 180);
        photo('city', 300, 0, 320, 360, 160, 0, 160, 180);
        soft(144, 79, 30, '255,214,150', 0.2 + Math.sin(t / 900) * 0.05);
        c.fillStyle = 'rgba(80,50,20,.14)'; c.fillRect(0, 0, 160, 180);           // tông hoài cổ bên THEN
        R(159, 0, 2, H, '#ffffff'); R(158, 0, 1, H, '#000'); R(161, 0, 1, H, '#000');
        return;
      }
      // Trái: THEN — làng quê, nhà mái lá, xe đạp
      sky(0, 160, 0, 120, THEN.sky0, THEN.sky1);
      disc(40, 34, 9, 9, '#fff1c4');
      R(0, 96, 160, 24, THEN.far); for (var i = 0; i < 160; i += 4) R(i, 94 + Math.round(Math.sin(i / 9) * 2), 4, 3, THEN.far);
      R(0, 120, 160, 60, THEN.ground); for (var r = 126; r < 180; r += 7) R(0, r, 160, 1, THEN.ground2);
      bamboo(8, 140, 60, t); bamboo(150, 140, 52, t + 900);
      thatched(30, 140);
      bicycle(132, 152, THEN.ink);
      // Phải: NOW — nhà cao tầng, tàu điện trên cao
      sky(160, 160, 0, 120, NOW.sky0, NOW.sky1);
      R(160, 118, 160, 62, NOW.ground); for (var r2 = 150; r2 < 180; r2 += 6) R(160, r2, 160, 1, NOW.ground2);
      city(160, 320, 122, t);
      metro(160, 320, 132, t);
      // Đường chia đôi lóe sáng
      R(159, 0, 2, H, '#ffffff'); R(158, 0, 1, H, '#000'); R(161, 0, 1, H, '#000');
    }
  };

  /* ================= CẢNH 2: ÔNG HỎI ================= */
  S.ask = {
    enter: function () {
      over('');
      say('Grandpa Nam · Ông Nam', 'How different was Vietnamese lifestyle in the past?', 'Lối sống của người Việt ngày xưa khác thế nào nhỉ?');
      actions([btn('FIND OUT ▶', 'gold', function () { go('warp'); })]);
    },
    draw: function (t) {
      if (imOK(['porch', 'gnam', 'mai-happy'])) {
        photo('porch', 0, 0, 640, 360, 0, 0, W, H);
        soft(160, 48, 40, '255,120,80', 0.2 + Math.sin(t / 200) * 0.03);
        person('gnam', 112, 162, FH.gnam, t, 0); person('mai-happy', 200, 162, 62, t, 2);
        var by2 = 46 + (reduce ? 0 : Math.round(Math.sin(t / 380)));
        R(126, by2, 26, 26, '#fff'); R(124, by2 + 2, 30, 22, '#fff'); R(126, by2 + 26, 5, 4, '#fff'); R(123, by2 + 30, 2, 2, '#fff');
        qmark(133, by2 + 5, 2, (t / 300 | 0) % 2 ? '#e05a3a' : '#3b2614');
        return;
      }
      // Hiên nhà hôm nay: tường, cửa sổ, chậu cây, sàn gỗ
      sky(0, W, 0, 120, '#ffe9c2', '#f2b979');
      R(0, 30, W, 98, '#e8d3ae'); for (var x = 0; x < W; x += 16) R(x, 30, 1, 98, '#d6bd92');
      R(196, 44, 70, 48, '#7a5634'); R(200, 48, 62, 40, '#9fd8f2'); R(230, 48, 2, 40, '#7a5634'); R(200, 66, 62, 2, '#7a5634');
      R(0, 128, W, 52, '#a8743f'); for (var y = 134; y < 180; y += 8) R(0, y, W, 1, '#8a5a2c');
      R(282, 104, 20, 24, '#b5562e'); R(279, 100, 26, 6, '#c96a3c'); disc(292, 90, 13, 12, '#4f9a3e'); disc(288, 86, 6, 5, '#7cc35c');
      var bob = reduce ? 0 : Math.round(Math.sin(t / 380));
      put('gnam', 70, 160 + bob, 2);
      put('mai', 168, 160, 2);
      // Bong bóng có dấu "?"
      var by = 34 + bob;
      R(84, by, 26, 26, '#fff'); R(82, by + 2, 30, 22, '#fff'); R(92, by + 26, 5, 4, '#fff'); R(94, by + 30, 2, 2, '#fff');
      qmark(91, by + 5, 2, (t / 300 | 0) % 2 ? '#e05a3a' : '#3b2614');
    }
  };

  /* ================= CẢNH 3: GIỮ ĐỂ TUA THỜI GIAN ================= */
  var warp = { p: 0, hold: false, year: 1975, done: false };
  var layA = document.createElement('canvas'), layB = document.createElement('canvas');
  layA.width = layB.width = W * K; layA.height = layB.height = H * K;
  function drawThen(t) {
    c = layA.getContext('2d'); c.setTransform(K, 0, 0, K, 0, 0); c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H);
    if (imOK(['dawn'].concat(FAM0))) {
      photo('dawn', 0, 0, 640, 360, 0, 0, W, H);
      FAM0.forEach(function (k, i) { person(k, 150 + i * 30, 172, FH[k], t, i * 1.7); });
      c = g; return;
    }
    R(0, 100, W, 20, THEN.far); R(0, 120, W, 60, THEN.ground); for (var r = 126; r < 180; r += 7) R(0, r, W, 1, THEN.ground2);
    bamboo(6, 150, 70, t); bamboo(122, 150, 58, t + 500);
    thatched(20, 150);
    if (!reduce) for (var s = 0; s < 3; s++) { var sy = 92 - ((t / 40 + s * 12) % 36); R(70 + Math.sin(sy / 6) * 3, sy, 4 - s % 2, 3, 'rgba(255,255,255,.55)'); }
    ['gpa', 'gma', 'dad0', 'mom0', 'ynam', 'sis0'].forEach(function (k, i) { put(k, 132 + i * 30, 164); });
    c = g;
  }
  function drawNow(t) {
    c = layB.getContext('2d'); c.setTransform(K, 0, 0, K, 0, 0); c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H);
    if (imOK(['city'].concat(FAM1))) {
      photo('city', 0, 0, 640, 360, 0, 0, W, H);
      FAM1.forEach(function (k, i) { person(k, 170 + i * 36, 174, FH[k], t, i * 1.7); });
      c = g; return;
    }
    city(150, 320, 120, t);
    R(0, 120, W, 60, NOW.ground); for (var r = 150; r < 180; r += 6) R(0, r, W, 1, NOW.ground2); R(0, 150, W, 2, '#c9d6e8');
    apartment(16, 152);
    ['dad1', 'mom1', 'mai', 'bro1'].forEach(function (k, i) { put(k, 150 + i * 38, 164); });
    c = g;
  }
  function holdBtn() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ig-btn ig-hold'; b.id = 'btnHold';
    b.innerHTML = '<span>⏳ HOLD TO TIME TRAVEL</span>'; b.setAttribute('aria-label', 'Giữ để tua thời gian từ 1975 đến 2026');
    function down(e) { if (warp.done) return; e.preventDefault(); warp.hold = true; b.classList.add('down'); audio(); startWhoosh(); if (e.pointerId != null && b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch (x) {} }
    function up() { warp.hold = false; b.classList.remove('down'); stopWhoosh(); }
    b.addEventListener('pointerdown', down);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, up); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
    b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') up(); });
    b.addEventListener('blur', up);
    return b;
  }
  function warpTags() {
    var p = warp.p;
    over('<p class="ig-t ig-year" id="year">' + warp.year + '</p>' +
      (p === 0 ? tag('tg1', 62, 92, 'THATCHED HOUSE', 'nhà mái lá') + tag('tg2', 220, 118, 'EXTENDED FAMILY', 'đại gia đình') : '') +
      (p >= 1 ? tag('tg3', 207, 118, 'NUCLEAR FAMILY', 'gia đình hạt nhân') : ''));
  }
  S.warp = {
    enter: function () {
      warp.p = 0; warp.hold = false; warp.year = 1975; warp.done = false;
      warpTags();
      say('1975', 'In 1975, Grandpa lived in a [thatched house] with his [extended family].', 'Năm 1975, ông sống trong một [ngôi nhà mái lá] cùng [đại gia đình] nhiều thế hệ.');
      actions([holdBtn()]);
    },
    leave: function () { stopWhoosh(); warp.hold = false; },
    update: function (dt) {
      if (warp.done) return;
      var was = warp.p;
      if (warp.hold) warp.p = Math.min(1, warp.p + dt / 4200);
      if (warp.p === was) return;
      var y = 1975 + Math.floor(warp.p * 51 + 1e-9);
      var hb = $('btnHold'); if (hb) { hb.style.setProperty('--p', warp.p); hb.classList.toggle('now', warp.p > 0.5); }
      setWhoosh(warp.p);
      if (was === 0) warpTags();
      if (y !== warp.year) { warp.year = y; var ye = $('year'); if (ye) ye.textContent = y; sfx('tick', warp.p); }
      if (warp.p >= 1) {
        warp.done = true; warp.hold = false; stopWhoosh(); sfx('warpDone'); warpTags();
        say('2026', 'Today, many people live in a [nuclear family] in a modern flat. They have more [privacy].', 'Ngày nay, nhiều người sống trong [gia đình hạt nhân] ở căn hộ hiện đại. Họ có nhiều [sự riêng tư] hơn.');
        actions([btn('NEXT ▶', 'gold', function () { go('objects'); })]);
      }
    },
    draw: function (t) {
      var p = warp.p, pl = pal(p);
      sky(0, W, 0, 120, pl.sky0, pl.sky1);
      disc(40, 30, 9, 9, mix('#fff1c4', '#ffffff', p));
      drawThen(t); drawNow(t);
      g.drawImage(layA, 0, 0, W, H);
      if (p > 0) { // ô 8x8 lần lượt đổi từ THEN sang NOW
        g.save(); g.beginPath();
        for (var y = 0; y < H; y += 8) for (var x = 0; x < W; x += 8) if (hash(x >> 3, (y >> 3) + 50) < p) g.rect(x, y, 8, 8);
        g.clip(); sky(0, W, 0, 120, pl.sky0, pl.sky1); g.drawImage(layB, 0, 0, W, H); g.restore();
      }
      if (warp.hold && !reduce) for (var k = 0; k < 14; k++) { var lx = hash(k, (t / 60) | 0) * W; R(lx, hash(k + 9, (t / 60) | 0) * H, 1, 10, 'rgba(255,255,255,.5)'); }
    }
  };

  /* ================= CẢNH 4: 3 CẶP ĐỒ VẬT ================= */
  var ITEMS = [
    { then: { en: 'Oil lamp', vi: 'Đèn dầu', draw: oilLamp }, now: { en: 'Laptop', vi: 'Máy tính xách tay', draw: laptop }, x: 64 },
    { then: { en: 'Folk games', vi: 'Trò chơi dân gian', draw: folkGame }, now: { en: 'Video games', vi: 'Trò chơi điện tử', draw: videoGame }, x: 160 },
    { then: { en: 'Handwritten letter', vi: 'Thư viết tay', draw: letter }, now: { en: 'Smartphone', vi: 'Điện thoại thông minh', draw: phone }, x: 256 }
  ];
  var obj = { era: 'then', seen: {}, swap: 1, pick: -1, done: false };
  var TABLE = 132;
  function oilLamp(x, y, t) {
    var f = reduce ? 0 : Math.round(Math.sin(t / 90) + Math.sin(t / 37));
    for (var r = 18; r > 6; r -= 4) disc(x, y - 30, r, r, 'rgba(255,214,120,' + (0.07 + (18 - r) * 0.01) + ')');
    disc(x, y - 8, 11, 7, '#d98c2b'); disc(x - 3, y - 10, 4, 2, '#ffc46a'); R(x - 12, y - 2, 24, 2, '#8a5a1c');
    R(x - 4, y - 18, 8, 4, '#b98a2e'); R(x - 5, y - 36, 10, 18, 'rgba(220,240,255,.45)'); R(x - 5, y - 36, 1, 18, '#ffffff'); R(x + 4, y - 36, 1, 18, '#c9d9e6');
    R(x - 1, y - 30 + f, 3, 8 - f, '#ffd84a'); R(x, y - 32 + f, 1, 4, '#fff6c4'); R(x - 1, y - 23, 3, 2, '#f39a3c');
  }
  function laptop(x, y, t) {
    R(x - 20, y - 4, 40, 4, '#b9c4d8'); R(x - 22, y - 1, 44, 2, '#8a96ad'); R(x - 4, y - 3, 8, 1, '#8a96ad');
    R(x - 17, y - 30, 34, 26, '#2a3a5c'); R(x - 15, y - 28, 30, 21, '#1e6fe0');
    for (var l = 0; l < 4; l++) R(x - 13, y - 26 + l * 5, 10 + hash(l, 3) * 14, 2, '#bff4ff');
    if ((t / 500 | 0) % 2 && !reduce) R(x + 8, y - 11, 2, 3, '#ffffff');
  }
  function folkGame(x, y, t) { // quả cầu đá cầu + viên bi
    var b = reduce ? 0 : Math.round(Math.abs(Math.sin(t / 260)) * -6);
    var cy = y - 10 + b;
    [['#e05a3a', -6], ['#f3c433', -3], ['#43b36b', 0], ['#4384e3', 3], ['#ef8fb4', 6]].forEach(function (f) { line(x, cy - 2, x + f[1], cy - 20, f[0]); line(x + 1, cy - 2, x + f[1] + 1, cy - 20, f[0]); });
    disc(x, cy, 5, 3, '#3b2614'); R(x - 4, cy - 1, 9, 1, '#a8823c');
    disc(x - 14, y - 3, 3, 3, '#4fb3e8'); P(x - 15, y - 5, '#fff'); disc(x + 14, y - 3, 3, 3, '#e05a3a'); P(x + 13, y - 5, '#fff');
  }
  function videoGame(x, y, t) { // tay cầm chơi game chung chung + màn hình nhỏ
    R(x - 16, y - 40, 32, 20, '#1b2240'); R(x - 14, y - 38, 28, 16, (t / 300 | 0) % 2 ? '#5b3fd6' : '#3fb8ff');
    R(x - 8, y - 32, 4, 4, '#ffd84a'); R(x + 3, y - 30, 6, 2, '#7dffa4');
    R(x - 18, y - 14, 36, 12, '#4a4f6a'); disc(x - 16, y - 8, 4, 6, '#4a4f6a'); disc(x + 16, y - 8, 4, 6, '#4a4f6a');
    R(x - 13, y - 9, 6, 2, '#1b1533'); R(x - 11, y - 11, 2, 6, '#1b1533');
    disc(x + 9, y - 10, 1, 1, '#e05a3a'); disc(x + 13, y - 7, 1, 1, '#43b36b');
  }
  function letter(x, y) {
    R(x - 18, y - 22, 36, 22, '#f6f1e0'); line(x - 18, y - 22, x, y - 10, '#bdb08c'); line(x + 17, y - 22, x, y - 10, '#bdb08c');
    R(x + 9, y - 20, 7, 8, '#d9473b'); R(x + 10, y - 19, 5, 6, '#ff9384');
    R(x - 10, y - 40, 22, 20, '#fffdf3'); for (var l = 0; l < 4; l++) for (var k = 0; k < 16; k += 2) P(x - 8 + k, y - 37 + l * 4 + (hash(k, l) > 0.5 ? 1 : 0), '#3a4682');
    line(x + 14, y - 42, x + 20, y - 28, '#5a3a20'); P(x + 20, y - 27, '#1b1533');
  }
  function phone(x, y, t) {
    R(x - 11, y - 40, 22, 40, '#1b1533'); R(x - 9, y - 37, 18, 32, '#3fb8ff'); R(x - 3, y - 39, 6, 1, '#4a4f6a');
    R(x - 7, y - 34, 11, 5, '#ffffff'); R(x - 3, y - 27, 10, 5, '#7dffa4'); R(x - 7, y - 20, 9, 5, '#ffffff');
    if ((t / 450 | 0) % 2 && !reduce) { R(x + 1, y - 12, 2, 2, '#fff'); R(x + 4, y - 12, 2, 2, '#fff'); }
    R(x - 2, y - 3, 4, 1, '#4a4f6a');
  }
  function objHits() {
    var box = $('hits'); box.textContent = '';
    ITEMS.forEach(function (it, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ig-hit'; b.id = 'hit-' + i;
      b.style.left = ((it.x - 28) / W * 100) + '%'; b.style.top = ((TABLE - 50) / H * 100) + '%';
      b.style.width = (56 / W * 100) + '%'; b.style.height = (56 / H * 100) + '%';
      b.addEventListener('click', function () { pickObj(i); });
      box.appendChild(b);
    });
    refreshHits();
  }
  function refreshHits() {
    ITEMS.forEach(function (it, i) {
      var b = $('hit-' + i); if (!b) return; var d = it[obj.era];
      b.setAttribute('aria-label', d.en + ' – ' + d.vi); b.classList.toggle('seen', !!obj.seen[obj.era + i]);
    });
    var n = Object.keys(obj.seen).length;
    var tagHtml = obj.pick >= 0 ? (function () { var d = ITEMS[obj.pick][obj.era]; return tag('tgo', ITEMS[obj.pick].x, TABLE - 52, d.en.toUpperCase(), d.vi); })() : '';
    over('<p class="ig-t ig-era left ' + obj.era + '">' + (obj.era === 'then' ? 'THEN · 1975' : 'NOW · 2026') + '</p><p class="ig-t ig-count">' + n + '/6</p>' + tagHtml);
  }
  function pickObj(i) {
    var d = ITEMS[i][obj.era]; obj.pick = i; obj.seen[obj.era + i] = 1; sfx('object');
    refreshHits();
    say(obj.era === 'then' ? 'THEN · 1975' : 'NOW · 2026', d.en, d.vi);
    if (!obj.done && Object.keys(obj.seen).length === 6) {
      obj.done = true;
      setTimeout(function () {
        if (scene !== 'objects') return;
        sfx('warpDone');
        say('Grandpa Nam · Ông Nam', 'Today, new things [replace] old ones, and young people have more [opportunities].', 'Ngày nay, đồ mới [thay thế] đồ cũ, và người trẻ có nhiều [cơ hội] hơn.');
        actions([eraSwitch(), btn('NEXT ▶', 'gold', function () { go('finish'); })]);
      }, 1100);
    }
  }
  function eraSwitch() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ig-switch'; b.id = 'btnEra';
    b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(obj.era === 'now')); b.setAttribute('aria-label', 'Chuyển giữa THEN 1975 và NOW 2026');
    b.innerHTML = '<span class="s-then">THEN</span><span class="s-now">NOW</span>';
    b.addEventListener('click', function () {
      obj.era = obj.era === 'then' ? 'now' : 'then'; obj.swap = 0; obj.pick = -1; sfx('swap', obj.era === 'now');
      b.setAttribute('aria-checked', String(obj.era === 'now')); refreshHits();
      if (!obj.done) say(obj.era === 'then' ? 'THEN · 1975' : 'NOW · 2026', 'Tap each object.', 'Chạm vào từng đồ vật.');
    });
    return b;
  }
  function room(era, t) {
    var now = era === 'now', pl = now ? NOW : THEN;
    if (now) {
      R(0, 0, W, TABLE, '#cfe6ff'); for (var x = 0; x < W; x += 40) R(x, 0, 20, TABLE, '#c3dcfa');
      R(20, 20, 70, 44, '#ffffff'); R(23, 23, 64, 38, '#7fe0ff'); city(23, 87, 61, t); R(54, 23, 2, 38, '#ffffff');
      R(220, 30, 80, 4, '#8a96ad'); R(226, 18, 8, 12, '#e05a3a'); R(236, 22, 8, 8, '#43b36b'); R(250, 16, 6, 14, '#4384e3');
    } else {
      R(0, 0, W, TABLE, '#c9995e'); for (var x2 = 0; x2 < W; x2 += 10) R(x2, 0, 1, TABLE, '#b0844f');
      R(20, 20, 60, 40, '#3b2614'); R(23, 23, 54, 34, THEN.sky0); for (var j = 0; j < 6; j++) R(26 + j * 9, 23, 2, 34, '#7a5634');
      R(220, 26, 70, 50, '#d8b25e'); R(224, 30, 62, 42, '#c94a3a'); R(248, 40, 14, 20, '#f3c433');
    }
    R(0, TABLE, W, 6, now ? '#ffffff' : '#7a5634'); R(0, TABLE + 6, W, H - TABLE - 6, now ? '#e6ecf5' : '#5a3a20');
    R(0, TABLE + 6, W, 2, now ? '#b9c4d8' : '#3b2614');
    ITEMS.forEach(function (it, i) { var d = it[era]; if (obj.pick === i && era === obj.era) disc(it.x, TABLE - 2, 22, 4, 'rgba(255,216,74,.55)'); d.draw(it.x, TABLE, t); });
    if (!reduce) for (var k = 0; k < 3; k++) { var pi = ITEMS[k]; if (!obj.seen[era + k]) { var s = (t / 200 + k * 3) % 6; if (s < 1) R(pi.x + 18, TABLE - 40, 2, 2, '#ffffff'); } }
    return pl;
  }
  S.objects = {
    enter: function () {
      obj.era = 'then'; obj.seen = {}; obj.swap = 1; obj.pick = -1; obj.done = false;
      objHits();
      say('THEN · 1975', 'Switch between THEN and NOW. Tap each object.', 'Chuyển giữa XƯA và NAY. Chạm vào từng đồ vật.');
      actions([eraSwitch()]);
    },
    leave: function () { $('hits').textContent = ''; },
    update: function (dt) { if (obj.swap < 1) obj.swap = Math.min(1, obj.swap + dt / 420); },
    draw: function (t) {
      var other = obj.era === 'now' ? 'then' : 'now';
      room(other, t);
      if (obj.swap >= 1) { room(obj.era, t); return; }
      g.save(); g.beginPath();
      for (var y = 0; y < H; y += 8) for (var x = 0; x < W; x += 8) if (hash((x >> 3) + 9, y >> 3) < obj.swap) g.rect(x, y, 8, 8);
      g.clip(); room(obj.era, t); g.restore();
    }
  };

  /* ================= CẢNH 5: TỔNG KẾT ================= */
  var WORDS = [
    ['extended family', 'n.', 'đại gia đình (nhiều thế hệ sống chung)'],
    ['nuclear family', 'n.', 'gia đình hạt nhân (bố mẹ và con)'],
    ['thatched house', 'n.', 'nhà mái lá, nhà mái tranh'],
    ['replace', 'v.', 'thay thế']
  ];
  S.finish = {
    enter: function () {
      over('<p class="ig-t ig-title"><span class="a">THEN</span> &amp; <span class="b">NOW</span></p>');
      say('', 'Well done!', 'Làm tốt lắm!');
      actions([]);
      var tb = $('fnWords'); tb.textContent = '';
      WORDS.forEach(function (w) { var tr = document.createElement('tr'); w.forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr); });
      $('finish').hidden = false; store(DONE_KEY, '1'); store(DONE_KEY + ':' + ME, '1'); $('btnBo').hidden = false; sfx('finish');
      setTimeout(function () { $('btnRead').focus(); }, 50);
    },
    leave: function () { $('finish').hidden = true; },
    draw: function (t) {
      S.title.draw(t);
      if (imOK(['gnam-hat', 'mai-happy'])) { person('gnam-hat', 128, 172, 74, t, 0); person('mai-happy', 192, 172, 64, t, 2); }
      else { put('gnamHappy', 112, 170, 2); put('maiHappy', 160, 170, 2); }
      if (!reduce) for (var k = 0; k < 40; k++) {
        var x = hash(k, 1) * W, y = ((t / 18 + hash(k, 2) * H * 3) % (H + 20)) - 10;
        R(x + Math.sin(t / 300 + k) * 4, y, 2, 2, ['#ffd84a', '#ff4d6d', '#7dffa4', '#3fb8ff', '#ffffff'][k % 5]);
      }
    }
  };

  /* ---------------- Máy trạng thái ---------------- */
  function enter(name) {
    if (scene && S[scene].leave) S[scene].leave();
    scene = name; S[name].enter();
  }
  function frame(now) {
    var dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
    var sc = S[scene];
    if (sc.update) sc.update(dt);
    g.setTransform(K, 0, 0, K, 0, 0);
    c = g; sc.draw(now);
    if (fade > 0) {
      fade += dt / 330;
      if (fadeTo && fade >= 1) { enter(fadeTo); fadeTo = null; fade = 1; }
      var a = fadeTo ? fade : 2 - fade; // tối dần rồi sáng dần
      veil(Math.max(0, Math.min(1, a)));
      if (!fadeTo && fade >= 2) fade = 0;
    }
    requestAnimationFrame(frame);
  }

  $('btnSound').addEventListener('click', function () { audio(); setMuted(!muted); if (!muted) sfx('button'); });
  $('btnReplay').addEventListener('click', function () { sfx('button'); go('title'); });
  setMuted(muted);
  window.IntroGame = { go: go, state: function () { return { scene: scene, warp: warp, obj: obj }; } }; // để kiểm thử
  enter('title');
  requestAnimationFrame(frame);
})();
