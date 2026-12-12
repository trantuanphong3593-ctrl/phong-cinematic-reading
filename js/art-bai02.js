/* =====================================================================
   ẢNH GEMINI CHO BÀI 2 "Two Summer Courses" (lớp 9, 12/2026)
   - Ảnh nền + nhân vật pixel art (Gemini) trong lessons/bai-02/img/.
   - Bọc RetroImg của bài 3: cảnh của bài 2 dùng ảnh ở đây, cảnh khác giao lại cho bài 3.
   - Ảnh chưa tải xong / lỗi → RetroArt tự vẽ tranh pixel cũ (dự phòng).
   ===================================================================== */
(function () {
  'use strict';
  var BASE = 'lessons/bai-02/img/';
  var W = 320, H = 180;
  var cache = {};
  var BGS = ['campdawn', 'dorm', 'dormnight', 'class', 'evening', 'campus', 'nyclass', 'nytop'];
  function img(n) {
    var im = cache[n];
    if (!im) { im = cache[n] = new Image(); im.decoding = 'async'; im.src = BASE + n + (BGS.indexOf(n) >= 0 ? '.webp' : '.png'); }
    return im.complete && im.naturalWidth ? im : null;
  }
  if (/bai-02/.test(location.search)) BGS.concat(['duong-camp', 'duong-sleepy', 'duong-salute', 'duong-wait', 'duong-letter',
    'cadet-green', 'cadet-redcap', 'leader', 'cadet-glasses', 'cadet-navy',
    'akiko', 'akiko-wave', 'akiko-talk', 'akiko-top', 'friend']).forEach(img);


  function key(f) { return String(f || '').replace(/\.png$/, ''); }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  /* ---------- hiệu ứng mềm ---------- */
  function glow(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function motes(c, t, x0, y0, w, h, n, col) {
    for (var k = 0; k < n; k++) {
      var ph = (t * 0.05 + k * 0.137) % 1, x = x0 + ((k * 53) % w) + Math.sin(t * 0.7 + k) * 4, y = y0 + h - ph * h;
      c.fillStyle = 'rgba(' + col + ',' + (0.55 * Math.sin(ph * Math.PI)) + ')'; c.fillRect(x, y, 1, 1);
    }
  }
  function birds(c, t, y, n) {
    c.fillStyle = 'rgba(40,32,60,.75)';
    for (var i = 0; i < n; i++) {
      var x = (40 + i * 30 + t * 9) % (W + 60) - 30, yy = y + i * 5 + Math.sin(t * 2 + i) * 2, f = Math.floor(t * 5 + i) % 2;
      c.fillRect(x, yy, 1, 1); c.fillRect(x - 2, yy - f, 2, 1); c.fillRect(x + 1, yy - f, 2, 1);
    }
  }
  function mist(c, t, y, h, a) {
    for (var k = 0; k < 3; k++) {
      var x = ((t * (3 + k) + k * 120) % (W + 160)) - 80;
      var g = c.createRadialGradient(x, y, 0, x, y, 70);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.save(); c.translate(0, y); c.scale(1, h / 70); c.translate(0, -y); c.fillStyle = g; c.fillRect(x - 70, y - 70, 140, 140); c.restore();
    }
  }
  function sparkle(c, x, y, col) { c.fillStyle = col; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); }
  function shadowAt(c, x, foot, w) {
    var g = c.createRadialGradient(x, foot, 0, x, foot, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(x, foot); c.scale(1, 0.22); c.translate(-x, -foot); c.fillStyle = g; c.fillRect(x - w / 2, foot - w / 2, w, w); c.restore();
  }

  /* ---------- nhân vật: thở nhẹ, nhún khi nói ---------- */
  function person(c, name, x, foot, h, t, st, o) {
    var im = img(name); if (!im) return false;
    o = o || {};
    h = h * im.naturalHeight / 200;          // ảnh cao hơn 200 px (giơ tay) thì vẽ cao hơn tương ứng
    var w = im.naturalWidth * h / im.naturalHeight;
    var breath = (st && st.still) ? 0 : Math.sin(t * 2.2 + (o.ph || 0)) * 0.008;
    var bob = (st && st.talking && !st.still && o.talk !== false) ? (Math.floor(t * 6 + (o.ph || 0)) % 2 ? -0.6 : 0) : 0;
    if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
    shadowAt(c, x, foot, w * 0.9);
    var hh = h * (1 + breath);
    c.drawImage(im, x - w / 2, foot - hh + bob + (o.dy || 0), w, hh);
    if (o.alpha != null) c.restore();
    return true;
  }
  // Đi bộ: thân trên nhún, chân dưới hông lắc qua lại (nghiêng) theo nhịp bước.
  function walker(c, name, x, foot, h, t, moving) {
    var im = img(name); if (!im) return false;
    var iw = im.naturalWidth, ih = im.naturalHeight, w = iw * h / ih, hip = 0.56;
    var ph = moving ? t * 7.5 : 0, sw = moving ? Math.sin(ph) * 0.16 : 0, bob = moving ? -Math.abs(Math.sin(ph)) * 1.2 : 0;
    shadowAt(c, x, foot, w * 0.9);
    var top = foot - h, hy = top + h * hip;
    // chân
    c.save(); c.translate(x, hy); c.transform(1, 0, sw, 1, 0, 0);
    c.drawImage(im, 0, ih * hip, iw, ih * (1 - hip), -w / 2, 0, w, h * (1 - hip)); c.restore();
    // thân trên
    c.drawImage(im, 0, 0, iw, ih * hip + 1, x - w / 2, top + bob, w, h * hip + 1);
    return true;
  }

  /* ---------- ảnh nền vẽ phủ kín (có thể phóng / lia) ---------- */
  function bg(c, name, zoom, fx, fy) {
    var im = img(name); if (!im) return false;
    zoom = zoom || 1;
    var sw = im.naturalWidth / zoom, sh = im.naturalHeight / zoom;
    var sx = (im.naturalWidth - sw) * (fx == null ? 0.5 : fx), sy = (im.naturalHeight - sh) * (fy == null ? 0.5 : fy);
    c.drawImage(im, sx, sy, sw, sh, 0, 0, W, H);
    return true;
  }

  function heart(c, x, y, s, a) {
    c.save(); c.globalAlpha = a; c.fillStyle = '#ff6b8a';
    c.beginPath(); c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.4, y - s * 0.2, x - s * 0.6, y - s * 1.2, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.2, x, y + s * 0.9); c.fill(); c.restore();
  }
  function envelope(c, x, y, r) {
    c.save(); c.translate(x, y); c.rotate(r);
    c.fillStyle = '#fff8e6'; c.fillRect(-9, -6, 18, 12);
    c.strokeStyle = '#a8865a'; c.lineWidth = 0.8; c.strokeRect(-9, -6, 18, 12);
    c.beginPath(); c.moveTo(-9, -6); c.lineTo(0, 1); c.lineTo(9, -6); c.stroke();
    c.fillStyle = '#d9473b'; c.beginPath(); c.arc(0, 1, 1.6, 0, 7); c.fill();
    c.restore();
  }
  function write(c, lines, x, y, t, font, col, lh) {      // chữ hiện dần như đang viết
    var n = Math.floor(t * 8), used = 0;
    c.save(); c.font = font; c.fillStyle = col; c.textBaseline = 'top';
    lines.forEach(function (s, i) { var k = Math.max(0, Math.min(s.length, n - used)); used += s.length + 2; c.fillText(s.slice(0, k), x, y + i * lh); });
    c.restore();
  }
  function flag(c, t) {               // cờ phấp phới nhẹ: ánh sáng lướt qua lá cờ
    var x = 120 + ((t * 18) % 40);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,180,.10)'; c.fillRect(x, 28, 4, 14); c.restore();
  }

  var SPR = {};
  var SCENES = {
    'camp-dawn': {
      need: ['campdawn', 'duong-camp'],
      draw: function (c, t, st) {
        bg(c, 'campdawn');
        glow(c, 188, 68, 46, '255,214,150', 0.24 + Math.sin(t * 0.8) * 0.05);
        flag(c, t);
        mist(c, t, 96, 10, 0.14);
        birds(c, t, 24, 3);
        person(c, 'duong-camp', 222, 172, 78, t, st);
      }
    },
    'camp-dorm': {
      need: ['dorm', 'duong-sleepy', 'duong-camp'],
      draw: function (c, t, st) {
        var dt = Math.min(0.1, t - (st.lt || t)); st.lt = t;
        if (st.moving) st.p = Math.min(1, (st.p || 0) + dt / 3);
        if (st.done) st.p = 1;
        var p = ease(st.p || 0);
        bg(c, 'dorm');
        c.fillStyle = 'rgba(14,16,48,' + (0.42 * (1 - p)) + ')'; c.fillRect(0, 0, W, H);      // trời sáng dần
        glow(c, 50, 54, 60, '255,200,150', 0.10 + p * 0.18);
        // đồng hồ báo thức reo
        var ring = !st.done && Math.floor(t * 8) % 2;
        glow(c, 206, 62, 14, '255,240,160', ring ? 0.45 : 0.15);
        if (!st.done) { c.strokeStyle = 'rgba(255,240,180,.85)'; c.lineWidth = 0.8; for (var k = 0; k < 2; k++) { var r = 8 + k * 4 + (t * 10 % 4); c.beginPath(); c.arc(206, 62, r, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(206, 62, r, Math.PI - 0.7, Math.PI + 0.7); c.stroke(); } }
        if (st.done) {
          person(c, 'duong-camp', 160, 174, 80, t, st);
          for (var j = 0; j < 5; j++) { var a = t * 2.5 + j * 1.25; sparkle(c, 160 + Math.cos(a) * 24, 128 + Math.sin(a) * 30, j % 2 ? '#ffe27a' : '#ffffff'); }
        } else {
          person(c, 'duong-sleepy', 160, 174, 78, t, st, { talk: false, dy: st.moving ? (Math.floor(t * 10) % 2 ? -1 : 0) : 0 });
          c.save(); c.font = 'bold 7px "Trebuchet MS", sans-serif'; c.fillStyle = 'rgba(255,255,255,.9)';
          for (var z = 0; z < 3; z++) { var ph = (t * 0.6 + z / 3) % 1; c.globalAlpha = Math.sin(ph * Math.PI); c.fillText('z', 178 + ph * 16 + z * 2, 98 - ph * 22); }
          c.restore();
        }
      }
    },
    'camp-class': {
      need: ['class', 'duong-salute'],
      draw: function (c, t, st) {
        bg(c, 'class');
        c.save(); c.globalCompositeOperation = 'lighter';
        c.fillStyle = 'rgba(255,230,160,' + (0.06 + Math.sin(t * 0.9) * 0.02) + ')';
        c.beginPath(); c.moveTo(14, 14); c.lineTo(88, 14); c.lineTo(140, 150); c.lineTo(40, 160); c.closePath(); c.fill(); c.restore();
        motes(c, t, 20, 40, 90, 90, 12, '255,240,200');
        write(c, ['Day 3: Training', 'Be on time!'], 166, 61, t, 'bold 7px "Comic Sans MS", "Trebuchet MS", sans-serif', 'rgba(240,240,225,.9)', 11);
        person(c, 'duong-salute', 104, 176, 82, t, st);
      }
    },
    'camp-evening': {
      need: ['evening', 'cadet-green', 'cadet-redcap', 'leader', 'cadet-glasses', 'cadet-navy'],
      find: { foot: 174, h: 72, xs: [48, 104, 160, 216, 272] },
      draw: function (c, t) {
        bg(c, 'evening');
        var fl = 0.5 + Math.sin(t * 7) * 0.08 + Math.sin(t * 17) * 0.05;
        glow(c, 161, 116, 44, '255,150,60', 0.5 * fl);
        for (var k = 0; k < 8; k++) { var ph = (t * 0.5 + k * 0.13) % 1; c.fillStyle = 'rgba(255,200,90,' + (1 - ph) + ')'; c.fillRect(158 + Math.sin(t * 3 + k) * 4, 112 - ph * 40, 1, 1); }
        for (var i = 0; i < 12; i++) if (Math.sin(t * 2 + i * 1.7) > 0.3) glow(c, 20 + i * 26, 72 + Math.sin(i) * 6, 4, '255,230,150', 0.6);
      }
    },
    'camp-dorm-night': {
      need: ['dormnight', 'duong-wait', 'duong-letter'],
      draw: function (c, t, st, s) {
        bg(c, 'dormnight');
        [[120, 10], [190, 10], [260, 10]].forEach(function (p, i) { glow(c, p[0], p[1], 22, '255,220,140', 0.16 + Math.sin(t * 1.3 + i) * 0.03); });
        for (var k = 0; k < 5; k++) if (Math.sin(t * 2.4 + k * 2.1) > 0.5) sparkle(c, 18 + k * 15, 20 + (k * 23) % 50, 'rgba(255,255,255,.8)');
        if (key(s.char) === 'duong-letter') {
          person(c, 'duong-letter', 160, 174, 80, t, st);
          for (var j = 0; j < 4; j++) { var ph = (t * 0.35 + j / 4) % 1; heart(c, 150 + j * 8 + Math.sin(t * 2 + j) * 4, 110 - ph * 40, 2.2, Math.sin(ph * Math.PI)); }
        } else {
          person(c, 'duong-wait', 150, 174, 80, t, st);
          var q = ease(Math.min(1, ((t % 6) / 2.4)));     // lá thư bay vào rồi lơ lửng
          var ex = 300 - q * 110, ey = 30 + q * 50 + Math.sin(t * 3) * 3;
          glow(c, ex, ey, 16, '255,240,180', 0.35);
          envelope(c, ex, ey, Math.sin(t * 4) * 0.25);
        }
      }
    },
    'ny-campus': {
      need: ['campus', 'akiko', 'akiko-wave'],
      draw: function (c, t, st, s) {
        bg(c, 'campus');
        glow(c, 60, 20, 60, '255,250,220', 0.10);
        birds(c, t, 30, 3);
        for (var k = 0; k < 6; k++) { var ph = (t * 0.12 + k * 0.17) % 1; c.fillStyle = 'rgba(140,200,90,.8)'; c.fillRect(((k * 61 + t * 14) % 340) - 10, 40 + ph * 120, 1.5, 1); }
        person(c, key(s.char) === 'akiko-wave' ? 'akiko-wave' : 'akiko', 140, 174, 80, t, st);
      }
    },
    'ny-class': {
      need: ['nyclass', 'akiko-talk', 'friend'],
      draw: function (c, t, st) {
        bg(c, 'nyclass');
        c.save(); c.textAlign = 'center';
        var n = Math.min(6, Math.floor(t * 4));
        c.font = 'bold 16px "Comic Sans MS", "Trebuchet MS", sans-serif'; c.fillStyle = '#2f5fd0'; c.textBaseline = 'middle';
        c.fillText('HELLO!'.slice(0, n), 120, 68);
        c.font = 'bold 6px "Comic Sans MS", "Trebuchet MS", sans-serif'; c.fillStyle = '#d9473b';
        if (t > 2) c.fillText('Xin chao · Konnichiwa · Hola', 120, 84);
        c.restore();
        motes(c, t, 220, 30, 90, 90, 8, '255,255,240');
        person(c, 'akiko-talk', 196, 176, 80, t, st, { ph: 0.4 });
        person(c, 'friend', 254, 176, 84, t, st, { ph: 2.0 });
      }
    },
    'ny-top': {
      need: ['nytop', 'akiko-top'],
      draw: function (c, t, st) {
        bg(c, 'nytop');
        glow(c, 172, 56, 60, '255,190,120', 0.28 + Math.sin(t * 0.7) * 0.06);
        for (var k = 0; k < 26; k++) { var x = (k * 37) % 320, y = 64 + (k * 17) % 56; if (Math.sin(t * 2 + k * 1.9) > 0.2) { c.fillStyle = 'rgba(255,235,160,.9)'; c.fillRect(x, y, 1, 1); } }
        birds(c, t, 28, 2);
        person(c, 'akiko-top', 160, 176, 84, t, st);
        for (var j = 0; j < 5; j++) { var a = t * 1.8 + j * 1.25; sparkle(c, 160 + Math.cos(a) * 28, 130 + Math.sin(a) * 34, j % 2 ? '#ffd36e' : '#ffffff'); }
      }
    }
  };

  function ready(s) {
    var d = SCENES[key(s.bg)]; if (!d) return null;
    for (var i = 0; i < d.need.length; i++) if (!img(d.need[i])) return null;
    return d;
  }

  function renderFind(c, d, s, t, st) {
    var f = st.find || {}, F = d.find;
    s.targets.forEach(function (tg, k) {
      var x = F.xs[k % F.xs.length], ox = 0, oy = 0;
      if (k === f.wrongK && t - f.wrongT < 0.4) ox = Math.sin((t - f.wrongT) * 60) * 2;
      if (k === f.rightK) oy = Math.floor(t * 6) % 2 ? -2 : 0;
      if (k === f.hover && f.rightK == null) glow(c, x, F.foot - F.h * 0.5, 34, '255,226,122', 0.35);
      person(c, SPR[tg.sprite] || tg.sprite, x + ox, F.foot, F.h, t, { still: false }, { dy: oy, ph: k * 1.7, talk: false });
      if (k === f.wrongK && t - f.wrongT < 1.2) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4, F.foot - F.h - 10); c.lineTo(x + 4, F.foot - F.h - 2); c.moveTo(x + 4, F.foot - F.h - 10); c.lineTo(x - 4, F.foot - F.h - 2); c.stroke(); }
      if (k === f.rightK) for (var j = 0; j < 6; j++) { var a = t * 3 + j; sparkle(c, x + Math.cos(a) * 20, F.foot - F.h * 0.55 + Math.sin(a) * 28, j % 2 ? '#ffd36e' : '#ffffff'); }
    });
  }


  var prev = window.RetroImg;      // RetroImg của bài 3 (art-bai03.js)
  window.RetroImg = {
    has: function (s) { return (s && ready(s)) ? true : !!(prev && prev.has(s)); },
    render: function (c, s, t, st, codeBg) {
      var d = s && ready(s);
      if (!d) return prev ? prev.render(c, s, t, st, codeBg) : false;
      c.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
      d.draw(c, t, st || {}, s);
      if (s.type === 'find' && d.find && s.targets) renderFind(c, d, s, t, st || {});
      return true;
    },
    spots: function (s) {
      var d = s && ready(s);
      if (!d) return prev ? prev.spots(s) : null;
      if (!d.find) return null;
      return s.targets.map(function (tg, k) { var x = d.find.xs[k % d.find.xs.length]; return { x: x - 20, y: d.find.foot - d.find.h - 2, w: 40, h: d.find.h + 4 }; });
    }
  };
})();
