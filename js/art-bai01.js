/* =====================================================================
   ẢNH GEMINI CHO BÀI 1 "Nam's First Song" (lớp 9, 24/12/2026)
   - Ảnh nền + nhân vật pixel art (Gemini) trong lessons/bai-01/img/ (tools/gen-b1-img.py).
   - Bọc RetroImg của bài 2, 3: cảnh của bài 1 dùng ảnh ở đây, cảnh khác giao lại.
   - Ảnh chưa tải xong / lỗi → RetroArt tự vẽ tranh pixel cũ (dự phòng).
   ===================================================================== */
(function () {
  'use strict';
  var BASE = 'lessons/bai-01/img/', W = 320, H = 180, TAU = Math.PI * 2, cache = {};
  var BGS = ['school', 'living', 'backstage', 'hall', 'crowd', 'front', 'newstage'];
  var NOTE = ['#ffd36e', '#7fe0b8', '#ff9fb4', '#9fd0ff'];
  function img(n) {
    var im = cache[n];
    if (!im) { im = cache[n] = new Image(); im.decoding = 'async'; im.src = BASE + n + (BGS.indexOf(n) >= 0 ? '.webp' : '.png'); }
    return im.complete && im.naturalWidth ? im : null;
  }
  if (/bai-01/.test(location.search)) BGS.concat(['nam-wave', 'nam-sheet', 'brother', 'nam-nervous', 'nam-mic', 'nam-blank', 'nam-sing', 'nam-flowers',
    'lan-sing', 'lan-clap', 'kid-cap', 'kid-glasses', 'lan', 'kid-pink', 'kid-longhair']).forEach(img);
  function key(f) { return String(f || '').replace(/\.png$/, ''); }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  /* ---------- hiệu ứng ---------- */
  function glow(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function sparkle(c, x, y, col) { c.fillStyle = col; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); }
  function motes(c, t, x0, y0, w, h, n, col) {
    for (var k = 0; k < n; k++) {
      var ph = (t * 0.05 + k * 0.137) % 1, x = x0 + ((k * 53) % w) + Math.sin(t * 0.7 + k) * 4, y = y0 + h - ph * h;
      c.fillStyle = 'rgba(' + col + ',' + (0.6 * Math.sin(ph * Math.PI)) + ')'; c.fillRect(x, y, 1, 1);
    }
  }
  function note(c, x, y, col, a, two) {
    c.save(); c.globalAlpha = a; c.translate(x, y);
    function body(f) {
      c.fillStyle = f; c.beginPath(); c.ellipse(0, 0, 2.3, 1.7, -0.4, 0, TAU); c.fill(); c.fillRect(1.4, -8, 1, 8);
      if (two) { c.beginPath(); c.ellipse(6, -1, 2.3, 1.7, -0.4, 0, TAU); c.fill(); c.fillRect(7.4, -9, 1, 8); c.fillRect(1.4, -9, 7, 1.8); } else { c.fillRect(2.2, -8, 2.6, 1.4); c.fillRect(3.8, -7, 1, 2.4); }
    }
    c.translate(0.7, 0.7); body('rgba(16,12,40,.55)'); c.translate(-0.7, -0.7); body(col); c.restore();
  }
  function notes(c, t, x, y, n, spread, rise) {
    for (var k = 0; k < n; k++) {
      var ph = (t * 0.28 + k / n) % 1, xx = x + (k % 2 ? 1 : -1) * (19 + ph * spread * (0.6 + (k % 3) * 0.3)) + Math.sin(t * 2.2 + k * 1.7) * 3;
      note(c, xx, y - ph * rise, NOTE[k % 4], Math.min(1, Math.sin(ph * Math.PI) * 1.5), k % 3 === 0);
    }
  }
  function confetti(c, t, n) {
    for (var k = 0; k < n; k++) {
      var y = ((k * 47 + t * (16 + k % 5 * 4)) % (H + 20)) - 10, x = (k * 71) % W + Math.sin(t * 1.6 + k) * 6;
      c.fillStyle = ['#ff6b6b', '#ffd36e', '#7fe0b8', '#6bb8ff', '#ff9fd0', '#ffffff'][k % 6];
      c.fillRect(x, y, 2, 0.6 + Math.abs(Math.sin(t * 5 + k)) * 1.8);
    }
  }
  function beam(c, x0, y0, ang, len, half, col, a) {       // tia đèn mềm
    c.save(); c.translate(x0, y0); c.rotate(ang); c.globalCompositeOperation = 'lighter';
    var g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-1.5, 0); c.lineTo(1.5, 0); c.lineTo(half, len); c.lineTo(-half, len); c.closePath(); c.fill(); c.restore();
  }
  function clapMark(c, x, y, p) {                          // vỗ tay: 3 vạch bật ra
    c.save(); c.globalAlpha = 1 - p; c.strokeStyle = '#ffe9a8'; c.lineWidth = 0.9; c.beginPath();
    for (var i = -1; i <= 1; i++) { var a = -Math.PI / 2 + i * 0.7; c.moveTo(x + Math.cos(a) * (2 + p * 3), y + Math.sin(a) * (2 + p * 3)); c.lineTo(x + Math.cos(a) * (4.5 + p * 4), y + Math.sin(a) * (4.5 + p * 4)); }
    c.stroke(); c.restore();
  }
  function shadowAt(c, x, foot, w) {
    c.save(); c.translate(x, foot); c.scale(1, 0.2);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, 'rgba(0,0,0,.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(-w / 2, -w / 2, w, w); c.restore();
  }

  /* ---------- nhân vật: thở nhẹ, nhún khi nói; o.sway: lắc theo nhạc; o.shake: run ---------- */
  function person(c, name, x, foot, h, t, st, o) {
    var im = img(name); if (!im) return;
    o = o || {}; h = h * im.naturalHeight / 200;
    var still = st && st.still, w = im.naturalWidth * h / im.naturalHeight, ph = o.ph || 0;
    var hh = h * (1 + (still ? 0 : Math.sin(t * (o.breath || 2.2) + ph) * (o.amp || 0.008)));
    var bob = (st && st.talking && !still && o.talk !== false) ? (Math.floor(t * 6 + ph) % 2 ? -0.6 : 0) : 0;
    var dx = o.shake && !still ? Math.sin(t * 46) * o.shake : 0, lean = o.sway && !still ? Math.sin(t * 3.4 + ph) * o.sway : 0;
    if (o.sway && !still) bob -= Math.abs(Math.sin(t * 3.4 + ph)) * 1.2;
    shadowAt(c, x, foot, w * 0.95);
    c.save(); c.translate(x + dx, foot + (o.dy || 0) + bob); c.transform(1, 0, -lean, 1, 0, 0);
    c.drawImage(im, -w / 2, -hh, w, hh); c.restore();
  }
  /* ---------- nền: phóng z quanh điểm (fx, fy); fn vẽ thêm theo toạ độ của ảnh ---------- */
  function view(c, name, z, fx, fy, fn) {
    c.save(); c.translate(-W * (z - 1) * fx, -H * (z - 1) * fy); c.scale(z, z);
    c.drawImage(img(name), 0, 0, W, H); if (fn) fn(); c.restore();
  }
  function label(c, s, x, y, font, col, sh) {
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font;
    if (sh) { c.fillStyle = sh; c.fillText(s, x + 0.8, y + 0.9); } c.fillStyle = col; c.fillText(s, x, y); c.restore();
  }
  // sân trường: chữ băng rôn, bóng đèn dây nhấp nháy, sao
  var BULBS = [[7, 50], [17, 51], [28, 51], [38, 50], [47, 49], [56, 46], [65, 43], [72, 39], [86, 69], [97, 77], [109, 84], [120, 88], [200, 88], [211, 84], [222, 77], [234, 69], [248, 39], [255, 43], [264, 46], [272, 49], [282, 51], [292, 51], [302, 51], [312, 50]];
  function yard(c, t) {
    label(c, '♪ MUSIC FESTIVAL ♪', 160, 52, '900 13px "Trebuchet MS", Verdana, sans-serif', '#fff1c4', 'rgba(90,10,14,.8)');
    c.globalCompositeOperation = 'lighter';
    BULBS.forEach(function (b, i) { glow(c, b[0], b[1], 7, '255,214,120', 0.28 + 0.22 * Math.sin(t * 2.6 + i * 1.9)); });
    c.globalCompositeOperation = 'source-over';
    for (var k = 0; k < 6; k++) if (Math.sin(t * 1.8 + k * 2.3) > 0.55) sparkle(c, 30 + k * 51, 7 + (k * 13) % 22, 'rgba(255,255,255,.75)');
  }
  function crowd(c, t, live, st) { var up = live && !(st && st.still) ? Math.abs(Math.sin(t * 3.4)) * 2.2 : 0; c.drawImage(img('crowd'), 0, 125 - up, W, 55 + up); }
  // sân khấu hội trường: đèn rọi vào chỗ Nam đứng
  function spot(c, t, a) {
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,240,190,' + (a + Math.sin(t * 1.7) * 0.02) + ')'; c.beginPath(); c.moveTo(196, 0); c.lineTo(218, 0); c.lineTo(202, 106); c.lineTo(118, 106); c.closePath(); c.fill(); c.restore();
    motes(c, t, 130, 10, 78, 90, 12, '255,244,205');
  }

  var SCENES = {
    'school-night': {
      need: ['school', 'nam-wave'],
      draw: function (c, t, st) {
        view(c, 'school', 1, 0, 0, function () { yard(c, t); });
        person(c, 'nam-wave', 163, 173, 80, t, st);
        if (!st.still) notes(c, t, 160, 92, 3, 40, 40);
      }
    },
    'living-room': {
      need: ['living', 'nam-sheet', 'brother'],
      draw: function (c, t, st) {
        view(c, 'living', 1, 0, 0);
        c.globalCompositeOperation = 'lighter'; glow(c, 142, 66, 62, '255,205,120', 0.2 + Math.sin(t * 1.1) * 0.03); c.globalCompositeOperation = 'source-over';
        for (var k = 0; k < 4; k++) if (Math.sin(t * 2 + k * 2.1) > 0.5) sparkle(c, 216 + k * 13, 36 + (k * 17) % 30, 'rgba(255,255,255,.7)');
        person(c, 'nam-sheet', 142, 173, 88, t, st, { sway: 0.02 });
        person(c, 'brother', 190, 174, 88, t, st, { sway: 0.05, ph: 0.8, talk: false });
        notes(c, t, 168, 92, 5, 34, 50);
      }
    },
    'backstage': {
      need: ['backstage', 'nam-nervous'],
      draw: function (c, t, st, s) {
        // cảnh giữ nút: Nam bình tĩnh dần, đèn sáng dần
        var hold = s.type === 'hold', dt = Math.min(0.1, Math.max(0, t - (st.lt == null ? t : st.lt))); st.lt = t;
        if (st.moving) st.p = Math.min(1, (st.p || 0) + dt / 3); if (st.done) st.p = 1;
        var p = hold ? ease(st.p || 0) : 0, z = hold ? 1.18 : 1;
        view(c, 'backstage', z, 0.62, 0.9, function () {
          c.save(); c.translate(62, 92); c.rotate(0.05);
          label(c, 'MUSIC SHOW', 0, -8, '900 5px "Trebuchet MS", sans-serif', '#c02c2c');
          label(c, '7 PM', 0, 2, '900 10px "Trebuchet MS", sans-serif', '#2c2a5a'); c.restore();
          note(c, 47, 105, '#e0a020', 1); note(c, 76, 107, '#2fa38a', 1);
          c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,130,' + (0.07 + Math.sin(t * 0.9) * 0.025 + p * 0.1) + ')';
          c.beginPath(); c.moveTo(237, 30); c.lineTo(238, 116); c.lineTo(230, 160); c.lineTo(130, 160); c.lineTo(172, 98); c.closePath(); c.fill(); c.restore();
          motes(c, t, 175, 40, 62, 84, 14, '255,236,180');
        });
        var x = hold ? 246 : 188, h = hold ? 98 : 84;         // cảnh giữ nút: đứng lệch phải để nút không che
        if (hold && st.done) {
          glow(c, x, 120, 60, '255,226,140', 0.3);
          person(c, 'nam-mic', x, 175, h, t, st);
          for (var j = 0; j < 6; j++) { var a = t * 2 + j * TAU / 6; sparkle(c, x + Math.cos(a) * 30, 124 + Math.sin(a) * 38, j % 2 ? '#ffe27a' : '#ffffff'); }
        } else {
          person(c, 'nam-nervous', x, 175, h, t, st, { shake: (hold ? 0.9 : 0.45) * (1 - p), breath: st.moving ? 1.6 : 3, amp: st.moving ? 0.022 : 0.01 });
          if (hold && st.moving) for (var k = 0; k < 7; k++) {          // hơi thở: vệt gió bay vào
            var ph = (t * 0.7 + k / 7) % 1, dir = k % 2 ? 1 : -1, r = 52 * (1 - ph) + 8;
            c.strokeStyle = 'rgba(190,235,255,' + (Math.sin(ph * Math.PI) * 0.8) + ')'; c.lineWidth = 1.1; c.beginPath();
            c.moveTo(x + dir * r, 98 + (k % 4) * 5); c.quadraticCurveTo(x + dir * (r + 7), 94 + (k % 4) * 5, x + dir * (r + 14), 98 + (k % 4) * 5); c.stroke();
          }
          if (hold && !st.moving) {                                        // tim đập nhanh
            var b = Math.max(0, Math.sin(t * 8)), hx = x + 34, hy = 96, q = 4 + b * 1.4;
            c.fillStyle = '#ff5f7c'; c.beginPath(); c.moveTo(hx, hy + q); c.bezierCurveTo(hx - q * 1.7, hy - q * 0.2, hx - q * 0.8, hy - q * 1.5, hx, hy - q * 0.4);
            c.bezierCurveTo(hx + q * 0.8, hy - q * 1.5, hx + q * 1.7, hy - q * 0.2, hx, hy + q); c.fill();
          }
        }
      }
    },
    'stage-hall': {
      need: ['hall', 'crowd', 'nam-mic', 'nam-blank', 'nam-sing', 'lan-sing'],
      draw: function (c, t, st, s) {
        var ch = key(s.char);
        view(c, 'hall', 1, 0, 0);
        for (var k = 0; k < 6; k++) if (Math.sin(t * 1.6 + k * 2.2) > 0.5) sparkle(c, [98, 115, 140, 176, 222, 233][k], [24, 10, 17, 11, 32, 18][k], 'rgba(255,225,140,.85)');
        if (ch === 'nam-lan-sing') {
          [['255,150,170', 80, 0.35], ['140,220,255', 240, -0.35]].forEach(function (b, i) { beam(c, b[1], -4, b[2] + Math.sin(t * 1.3 + i * 2) * 0.22, 130, 20, b[0], 0.22); });
          spot(c, t, 0.12);
          person(c, 'nam-sing', 156, 110, 74, t, st, { sway: 0.05 });
          notes(c, t, 156, 50, 6, 58, 36);
          shadowAt(c, 214, 152, 40); person(c, 'lan-sing', 214, 158, 66, t, st, { sway: 0.05, ph: 0.6, talk: false });
          crowd(c, t, true, st);
          if (!st.still) for (var j = 0; j < 12; j++) { var pp = (t * 1.7 + j * 0.37) % 1; clapMark(c, 14 + (j * 83) % 300, 134 + (j * 29) % 18, pp); }
          if (!st.still) confetti(c, t, 22);
        } else if (ch === 'nam-blank') {
          c.fillStyle = 'rgba(6,8,30,.28)'; c.fillRect(0, 0, W, H);
          spot(c, t, 0.16); person(c, 'nam-blank', 160, 110, 74, t, st, { talk: false, shake: 0.25 });
          c.fillStyle = '#fff'; c.strokeStyle = '#1b1c3a'; c.lineWidth = 1; c.beginPath();
          if (c.roundRect) c.roundRect(180, 22, 34, 16, 7); else c.rect(180, 22, 34, 16); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(184, 36.4); c.lineTo(179, 43); c.lineTo(191, 37.4); c.fill(); c.beginPath(); c.moveTo(184, 37); c.lineTo(179, 43); c.lineTo(191, 38); c.stroke();
          for (var d = 0; d < 3; d++) { c.globalAlpha = st.still || (t * 1.6) % 4 > d ? 1 : 0.15; c.fillStyle = '#1b1c3a'; c.beginPath(); c.arc(189 + d * 8, 30, 1.9, 0, TAU); c.fill(); } c.globalAlpha = 1;
          if (!st.still) for (var n = 0; n < 3; n++) { var ph = (t * 0.22 + n / 3) % 1; note(c, 104 - n * 13 + Math.sin(t + n) * 3, 60 + ph * 44, '#8f93b8', (1 - ph) * 0.8, n === 1); }     // nốt nhạc rơi
          crowd(c, t, false, st);
        } else {
          spot(c, t, 0.14);
          var q = st.still ? 1 : ease(t / 1.7), x = 98 + 62 * q;            // bước ra giữa sân khấu
          person(c, 'nam-mic', x, 110 - (q < 1 ? Math.abs(Math.sin(t * 9)) * 1.8 : 0), 74, t, st);
          crowd(c, t, false, st);
          if (!st.still) for (var m = 0; m < 5; m++) { var f = (t * 0.45 + m * 0.23) % 1; if (f < 0.12) { var fx = 26 + (m * 71 + Math.floor(t * 0.45 + m * 0.23) * 37) % 270, fy = 138 + (m * 17) % 22; glow(c, fx, fy, 8, '210,230,255', 0.8 - f * 6); sparkle(c, fx, fy, '#ffffff'); } }   // chụp ảnh lóe sáng
        }
      }
    },
    'front-row': {
      need: ['front', 'kid-cap', 'kid-glasses', 'lan', 'kid-pink', 'kid-longhair'],
      find: { foot: 172, h: 86, xs: [48, 104, 160, 216, 272] },
      draw: function (c, t) {
        view(c, 'front', 1.35, 0.5, 0.86, function () {
          c.globalCompositeOperation = 'lighter';
          [[91, 67], [116, 67], [145, 67], [175, 67], [204, 67], [228, 67], [51, 60], [269, 60]].forEach(function (p, i) { glow(c, p[0], p[1], 10, '255,205,120', 0.22 + Math.sin(t * 1.4 + i) * 0.06); });
          c.globalCompositeOperation = 'source-over';
        });
        glow(c, 160, 150, 150, '255,236,190', 0.13);
      }
    },
    'after-show': {
      need: ['school', 'nam-flowers', 'lan-clap'],
      draw: function (c, t, st) {
        view(c, 'school', 1.16, 0.5, 0.7, function () { yard(c, t); });
        glow(c, 160, 120, 100, '255,205,140', 0.22);
        person(c, 'nam-flowers', 134, 175, 90, t, st);
        person(c, 'lan-clap', 190, 175, 88, t, st, { ph: 1.2, talk: false });
        if (!st.still) { clapMark(c, 188, 123, (t * 1.8) % 1); confetti(c, t, 42); }
        for (var j = 0; j < 5; j++) if (Math.sin(t * 3 + j * 1.6) > 0.4) sparkle(c, 138 + (j * 9) % 24, 116 + (j * 13) % 20, '#fff6c0');
      }
    },
    'new-stage': {
      need: ['newstage', 'nam-sing'],
      draw: function (c, t, st) {
        view(c, 'newstage', 1, 0, 0);
        [['255,110,220', 73, 31, -0.62], ['120,170,255', 160, 31, 0], ['110,255,200', 247, 31, 0.62]].forEach(function (b, i) { beam(c, b[1], b[2], b[3] + Math.sin(t * 1.1 + i * 2.1) * 0.3, 110, 22, b[0], 0.42); });
        for (var k = 0; k < 9; k++) if (Math.sin(t * 2.2 + k * 1.9) > 0.35) sparkle(c, [92, 107, 131, 116, 184, 208, 227, 219, 191][k], [78, 97, 81, 69, 89, 63, 69, 99, 66][k], 'rgba(255,255,255,.85)');
        glow(c, 160, 118, 40, '190,220,255', 0.35);
        person(c, 'nam-sing', 158, 122, 82, t, st, { sway: 0.055 });
        notes(c, t, 158, 60, 7, 70, 46);
        c.globalCompositeOperation = 'lighter';             // que sáng của khán giả
        [[19, 130, 0], [50, 131, 1], [70, 131, 2], [104, 131, 0], [129, 135, 1], [159, 135, 0], [190, 130, 2], [217, 131, 1], [252, 131, 0], [269, 133, 1], [300, 130, 0], [33, 154, 2], [70, 156, 0], [86, 150, 1], [113, 157, 1], [127, 142, 0], [165, 143, 2], [207, 157, 1], [235, 148, 2], [248, 158, 0], [286, 154, 2]].forEach(function (p, i) {
          glow(c, p[0], p[1], 9, ['110,240,235', '255,120,180', '180,120,255'][p[2]], 0.3 + 0.28 * Math.sin(t * 6.8 + i * 0.5));
        });
        c.globalCompositeOperation = 'source-over';
        if (!st.still) confetti(c, t, 26);
      }
    }
  };

  // Màu viền: mép tranh tan dần vào màu này; trang lấy màu ở góc (0,0) để tô phần thừa hai bên trên máy tính.
  var EDGE = { 'school-night': '18,20,48', 'living-room': '44,28,24', 'backstage': '18,16,30', 'stage-hall': '30,10,20', 'front-row': '20,16,26', 'after-show': '18,20,48', 'new-stage': '14,14,34' };
  function edges(c, col) {
    [[0, 26], [W, W - 26]].forEach(function (e) {
      var g = c.createLinearGradient(e[0], 0, e[1], 0); g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(0.25, 'rgba(' + col + ',.62)'); g.addColorStop(1, 'rgba(' + col + ',0)');
      c.fillStyle = g; c.fillRect(Math.min(e[0], e[1]), 0, 26, H);
    });
    c.fillStyle = 'rgb(' + col + ')'; c.fillRect(0, 0, 1, 1);
  }

  function ready(s) {
    var d = SCENES[key(s.bg)]; if (!d) return null;
    for (var i = 0; i < d.need.length; i++) if (!img(d.need[i])) return null;
    return d;
  }
  function renderFind(c, d, s, t, st) {
    var f = st.find || {}, F = d.find;
    s.targets.forEach(function (tg, k) {
      var x = F.xs[k % F.xs.length], ox = 0, oy = 0, top = F.foot - F.h;
      if (k === f.wrongK && t - f.wrongT < 0.4) ox = Math.sin((t - f.wrongT) * 60) * 2;
      if (k === f.rightK) oy = -Math.abs(Math.sin(t * 6)) * 4;
      if (k === f.hover && f.rightK == null || k === f.rightK) glow(c, x, F.foot - F.h * 0.5, 44, '255,226,122', 0.45);
      person(c, tg.sprite, x + ox, F.foot, F.h, t, { still: false }, { dy: oy, ph: k * 1.7, talk: false });
      if (k === f.wrongK && t - f.wrongT < 1.2) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 5, top - 9); c.lineTo(x + 5, top + 1); c.moveTo(x + 5, top - 9); c.lineTo(x - 5, top + 1); c.stroke(); }
      if (k === f.rightK) for (var j = 0; j < 6; j++) { var a = t * 3 + j; sparkle(c, x + Math.cos(a) * 25, F.foot - F.h * 0.55 + Math.sin(a) * 38, j % 2 ? '#ffd36e' : '#ffffff'); }
    });
  }

  var prev = window.RetroImg;
  window.RetroImg = {
    has: function (s) { return (s && ready(s)) ? true : !!(prev && prev.has(s)); },
    render: function (c, s, t, st, codeBg) {
      var d = s && ready(s);
      if (!d) return prev ? prev.render(c, s, t, st, codeBg) : false;
      c.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
      d.draw(c, t, st || {}, s);
      if (s.type === 'find' && d.find && s.targets) renderFind(c, d, s, t, st || {});
      edges(c, EDGE[key(s.bg)]);
      return true;
    },
    spots: function (s) {
      var d = s && ready(s);
      if (!d) return prev ? prev.spots(s) : null;
      if (!d.find) return null;
      return s.targets.map(function (tg, k) { return { x: d.find.xs[k % d.find.xs.length] - 24, y: d.find.foot - d.find.h - 2, w: 48, h: d.find.h + 4 }; });
    }
  };
})();
