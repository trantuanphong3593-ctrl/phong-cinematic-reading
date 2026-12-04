/* =====================================================================
   ẢNH GEMINI CHO BÀI 3 "Learning Then and Now" (12/2026)
   - Ảnh nền + nhân vật pixel art (Gemini) trong lessons/bai-03/img/.
   - Vẽ lên khung 320x180 của RetroArt (canvas thật gấp đôi: 640x360 cho nét).
   - Ảnh chưa tải xong / lỗi → RetroArt tự vẽ tranh pixel cũ (dự phòng).
   Dùng: RetroImg.has(scene) · RetroImg.render(ctx, scene, t, st) · RetroImg.spots(scene)
   ===================================================================== */
(function () {
  'use strict';
  var BASE = 'lessons/bai-03/img/';
  var W = 320, H = 180;
  var cache = {};
  var BGS = ['dawn', 'path', 'class', 'road', 'room', 'library', 'porch', 'city'];   // ảnh nền .webp, nhân vật .png
  function img(n) {
    var im = cache[n];
    if (!im) { im = cache[n] = new Image(); im.decoding = 'async'; im.src = BASE + n + (BGS.indexOf(n) >= 0 ? '.webp' : '.png'); }
    return im.complete && im.naturalWidth ? im : null;
  }
  // Tải sẵn mọi ảnh ngay khi mở bài 3
  if (/bai-03/.test(location.search)) ['dawn', 'path', 'class', 'road', 'room', 'library', 'porch',
    'ynam', 'ynam-walk', 'ynam-note', 'ynam-think', 'teacher',
    'kid-read', 'kid-hand', 'kid-sleep', 'kid-girl',
    'mai-happy', 'mai-laptop', 'mai-book', 'gnam-hat', 'gnam'].forEach(img);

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

  /* ---------- các cảnh ---------- */
  var SCENES = {
    'village-dawn': {
      need: ['dawn', 'ynam'],
      draw: function (c, t, st) {
        bg(c, 'dawn');
        glow(c, 288, 79, 42, '255,214,150', 0.22 + Math.sin(t * 0.8) * 0.05);
        mist(c, t, 104, 10, 0.16);
        birds(c, t, 26, 3);
        person(c, 'ynam', 214, 168, 74, t, st);
      }
    },
    'village-path': {
      need: ['path', 'ynam-walk'],
      draw: function (c, t, st) {
        var dt = Math.min(0.1, t - (st.lt || t)); st.lt = t;
        if (st.moving) st.p = Math.min(1, (st.p || 0) + dt / 3);
        if (st.done) st.p = Math.min(1, (st.p || 0) + dt * 0.8);
        var p = ease(st.p || 0);
        bg(c, 'path', 1.45, p, 1);           // lia từ trái sang phải: trường hiện ra cuối đường
        birds(c, t, 22, 2);
        walker(c, 'ynam-walk', 62 + p * 36, 172, 78, t, !!st.moving);
        if (st.done) for (var j = 0; j < 4; j++) { var a = t * 2 + j * 1.6; sparkle(c, 268 + Math.cos(a) * 26, 96 + Math.sin(a) * 14, j % 2 ? '#ffe27a' : '#ffffff'); }
      }
    },
    'old-class': {
      need: ['class', 'teacher', 'ynam-note'],
      draw: function (c, t, st) {
        bg(c, 'class');
        // nắng qua cửa sổ, bụi bay trong vệt nắng
        c.save(); c.globalCompositeOperation = 'lighter';
        c.fillStyle = 'rgba(255,230,160,' + (0.07 + Math.sin(t * 0.9) * 0.02) + ')';
        c.beginPath(); c.moveTo(40, 30); c.moveTo(48, 22); c.lineTo(110, 95); c.lineTo(70, 120); c.lineTo(20, 55); c.closePath(); c.fill(); c.restore();
        motes(c, t, 30, 40, 70, 70, 14, '255,240,200');
        chalk(c, t);
        person(c, 'teacher', 200, 176, 86, t, st, { ph: 1 });
        person(c, 'ynam-note', 116, 178, 76, t, st, { talk: false });
      }
    },
    'old-class-row': {
      need: ['class', 'kid-read', 'kid-hand', 'kid-sleep', 'ynam-note', 'kid-girl'],
      find: { foot: 176, h: 74, xs: [44, 102, 160, 218, 276] },
      draw: function (c, t, st, s) {
        bg(c, 'class');
        c.fillStyle = 'rgba(20,12,0,.12)'; c.fillRect(0, 0, W, H);
        chalk(c, 99);
      }
    },
    'village-road': {
      need: ['road', 'ynam-think'],
      draw: function (c, t, st) {
        bg(c, 'road');
        // chữ trên biển gỗ trống
        c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 5px "Trebuchet MS", Arial, sans-serif'; c.fillStyle = '#3a2614'; c.fillText('BOOKSHOP', 243, 99);
        c.font = 'bold 6.5px "Trebuchet MS", Arial, sans-serif'; c.fillStyle = '#c0392b'; c.fillText('6 KM', 243, 108.5);
        c.restore();
        birds(c, t, 30, 3);
        person(c, 'ynam-think', 98, 172, 74, t, st, { talk: false });
        thought(c, 120, 92, t);
      }
    },
    'mai-room': {
      need: ['room', 'mai-happy', 'mai-laptop'],
      draw: function (c, t, st, s) {
        bg(c, 'room');
        glow(c, 277, 109, 26, '160,230,255', 0.22 + Math.sin(t * 2) * 0.06);   // màn hình máy tính
        for (var k = 0; k < 3; k++) if (Math.floor(t * 4 + k) % 3) { c.fillStyle = '#7dff9a'; c.fillRect(245 + k * 2, 103, 1, 1); }  // đèn wifi
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,250,220,' + (0.05 + Math.sin(t) * 0.015) + ')';
        c.beginPath(); c.moveTo(108, 20); c.lineTo(160, 150); c.lineTo(60, 160); c.lineTo(10, 110); c.closePath(); c.fill(); c.restore();
        motes(c, t, 40, 60, 90, 90, 10, '255,255,240');
        var who = key(s.char) === 'mai-laptop' ? 'mai-laptop' : 'mai-happy';
        person(c, who, 150, 176, 80, t, st);
        if (who === 'mai-laptop') glow(c, 150, 128, 16, '170,225,255', 0.28 + Math.sin(t * 3) * 0.08);
      }
    },
    'online': {
      need: ['mai-laptop'],
      code: true,          // màn hình trình duyệt vẫn vẽ bằng mã, chỉ thay Mai
      chars: function (c, t, st) { person(c, 'mai-laptop', 292, 176, 70, t, st); }
    },
    'school-library': {
      need: ['library', 'mai-book'],
      draw: function (c, t, st) {
        bg(c, 'library');
        [[221, 94], [253, 96], [302, 100]].forEach(function (p, i) { glow(c, p[0], p[1], 16, '120,190,255', 0.16 + Math.sin(t * 1.5 + i) * 0.06); });
        motes(c, t, 200, 20, 110, 70, 10, '255,255,240');
        person(c, 'mai-book', 176, 178, 80, t, st);
      }
    },
    'porch': {
      need: ['porch', 'gnam-hat', 'mai-happy'],
      draw: function (c, t, st) {
        bg(c, 'porch');
        var fl = 0.5 + Math.sin(t * 5) * 0.06 + Math.sin(t * 13) * 0.03;
        glow(c, 160, 48, 46, '255,120,80', 0.22 * fl * 2);                               // đèn lồng
        var tv = ['150,190,255', '170,220,255', '140,200,240', '190,210,255'][Math.floor(t * 1.4) % 4];
        glow(c, 223, 95, 40, tv, 0.16);                                                   // ánh ti vi qua cửa kính
        for (var k = 0; k < 5; k++) { var a = t * 0.6 + k * 1.3; var x = 40 + k * 60 + Math.sin(a) * 12, y = 110 + Math.cos(a * 1.3) * 18; glow(c, x, y, 3, '255,240,150', 0.6 * (0.5 + 0.5 * Math.sin(t * 3 + k))); }
        person(c, 'gnam-hat', 122, 160, 76, t, st, { ph: 0.7 });
        person(c, 'mai-happy', 196, 160, 70, t, st, { ph: 2.1 });
      }
    }
  };

  // Chữ phấn hiện dần trên bảng đen
  function chalk(c, t) {
    var lines = ['Lesson 5', 'Then & Now'], n = Math.floor(t * 8);
    c.save(); c.font = 'bold 8px "Comic Sans MS", "Trebuchet MS", sans-serif'; c.fillStyle = 'rgba(240,240,225,.88)'; c.textBaseline = 'top';
    var used = 0;
    lines.forEach(function (s, i) { var k = Math.max(0, Math.min(s.length, n - used)); used += s.length + 2; c.fillText(s.slice(0, k), 124, 28 + i * 13); });
    c.fillStyle = 'rgba(240,240,225,.5)'; for (var i = 0; i < 3; i++) c.fillRect(124, 58 + i * 5, Math.min(60 - i * 12, Math.max(0, (n - 26 - i * 6) * 4)), 1);
    c.restore();
  }
  function thought(c, x, y, t) {
    var b = Math.sin(t * 2) * 1;
    c.fillStyle = 'rgba(255,255,255,.92)';
    [[0, 18, 2], [5, 12, 3]].forEach(function (d) { c.beginPath(); c.arc(x - 12 + d[0], y + d[1] + b, d[2], 0, 7); c.fill(); });
    c.beginPath(); c.ellipse(x + 4, y + b, 15, 9, 0, 0, 7); c.fill();
    c.font = 'bold 9px "Trebuchet MS", sans-serif'; c.fillStyle = '#c0392b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x + 4, y + b + 0.5);
    c.fillStyle = '#3a2614'; c.font = 'bold 5px "Trebuchet MS", sans-serif'; c.fillText('6 km...', x + 4, y + b - 5.5);
  }

  var SPR = { 'oldkid-read': 'kid-read', 'oldkid-hand': 'kid-hand', 'oldkid-sleep': 'kid-sleep', 'oldkid-girl': 'kid-girl', 'ynam-note': 'ynam-note' };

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

  window.RetroImg = {
    // Dùng ảnh cho cảnh này? (chỉ khi mọi ảnh cần đã tải xong)
    has: function (s) { return !!(s && ready(s)); },
    render: function (c, s, t, st, codeBg) {
      var d = ready(s); if (!d) return false;
      c.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
      if (d.code) { codeBg(); c.imageSmoothingEnabled = true; d.chars(c, t, st || {}); return true; }
      d.draw(c, t, st || {}, s);
      if (s.type === 'find' && d.find && s.targets) renderFind(c, d, s, t, st || {});
      return true;
    },
    spots: function (s) {
      var d = ready(s); if (!d || !d.find) return null;
      return s.targets.map(function (tg, k) { var x = d.find.xs[k % d.find.xs.length]; return { x: x - 20, y: d.find.foot - d.find.h - 2, w: 40, h: d.find.h + 4 }; });
    }
  };
})();
