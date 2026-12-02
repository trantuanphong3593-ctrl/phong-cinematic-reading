/* Tranh pixel gốc cho bài học: nhân vật chibi 25x38 và nền 160x90, vẽ bằng dữ liệu pixel trên canvas.
   Quy tắc: đầu ~1/3 chiều cao; viền tối (pha từ màu của phần đó, không đen tuyền);
   4 sắc độ mỗi màu (sáng, gốc, tối, rất tối), ánh sáng từ trên bên trái; bảng màu hạn chế; không khử răng cưa.
   Dùng: PixelArt.char('nam-uniform') / PixelArt.bg('school-night') trả về canvas kích thước gốc. */
(function () {
  'use strict';
  var W = 25, H = 38;          // khung một nhân vật
  var CH = 46;                 // khung ảnh nhân vật trong cảnh: thêm 8 hàng phía trên cho bong bóng, nốt nhạc
  var BW = 160, BH = 90;       // khung nền

  /* ---------- Bảng màu: [sáng, gốc, tối, rất tối] ---------- */
  var P = {
    skin:   ['#ffdcbc', '#f3bb92', '#d9966c', '#b87550'],
    hairBk: ['#5e4a3c', '#3f3029', '#2c211c', '#1f1814'],
    hairBr: ['#9a6a45', '#77502f', '#5a3a22', '#3f2817'],
    white:  ['#ffffff', '#eceaf3', '#c8c4d8', '#a6a1bc'],
    navy:   ['#5262a3', '#3a4682', '#2a3363', '#1e2549'],
    blue:   ['#86b8ff', '#4384e3', '#2f63b6', '#22488b'],
    green:  ['#8fe3a6', '#43b36b', '#2f8752', '#21613b'],
    pink:   ['#ffc6da', '#ef8fb4', '#cd6a93', '#a64f75'],
    yellow: ['#fff3a6', '#f3c433', '#cf9c1c', '#a77a12'],
    red:    ['#ff9384', '#d9473b', '#a83229', '#7b231d'],
    shoe:   ['#7a5a4a', '#5a4034', '#402c24', '#2c1e19'],
    grey:   ['#d6d6e2', '#a3a3b8', '#76768d', '#55556a'],
    mic:    ['#8a8aa6', '#5c5c78', '#41415a', '#2e2e42'],
    paper:  ['#ffffff', '#f6f1e0', '#ddd3b4', '#bdb08c'],
    leaf:   ['#9fe08a', '#5aa648', '#3f7d33', '#2c5a24'],
    orange: ['#ffc88a', '#f39a3c', '#cf7826', '#a65a18'],
    olive:  ['#b4c27a', '#7f8f45', '#5d6b30', '#424d22'],   // quân phục (bài 2)
    blond:  ['#fff0b0', '#e9c860', '#c49e3a', '#957426'],
    brown:  ['#c49a72', '#9a7050', '#74513a', '#553a2a'],   // áo nâu nông dân (bài 3)
    khaki:  ['#d9c89a', '#b5a26e', '#8f7e50', '#6b5d3a'],   // quần soóc kaki thời xưa
    straw:  ['#fff3c4', '#ecd58e', '#c9ae62', '#a08646'],   // nón lá
    silver: ['#ffffff', '#dcdce6', '#b4b4c4', '#8e8ea2']    // tóc bạc
  };
  var INK = '#1b1533';          // màu pha để tạo viền tối
  var EYE = '#2a1f33', MOUTH = '#8c3a3a', BLUSH = '#f6a0a8', SHINE = '#ffffff';

  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b);
    return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join('');
  }

  /* ---------- Lưới pixel có lớp ---------- */
  function Grid(w, h) { this.w = w; this.h = h; this.layers = []; this.marks = []; }
  // Lớp = một mảng tô bằng một dải màu; sắc độ được tính theo hình dạng của chính lớp đó.
  Grid.prototype.layer = function (ramp, test) {
    var px = {};
    for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) if (test(x, y)) px[x + ',' + y] = 1;
    this.layers.push({ ramp: ramp, px: px });
  };
  Grid.prototype.pixels = function (ramp, list) {
    var px = {};
    list.forEach(function (p) { px[p[0] + ',' + p[1]] = 1; });
    this.layers.push({ ramp: ramp, px: px });
  };
  // Điểm màu cố định (mắt, miệng...), vẽ sau cùng, không đổ bóng.
  Grid.prototype.dot = function (x, y, c) { this.marks.push([x, y, c]); };

  Grid.prototype.render = function (ctx, ox, oy) {
    var w = this.w, h = this.h, cell = [], i, x, y;
    for (i = 0; i < w * h; i++) cell.push(null);
    this.layers.forEach(function (L) {
      for (var k in L.px) {
        var p = k.split(','), x = +p[0], y = +p[1];
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        var up = L.px[x + ',' + (y - 1)], lf = L.px[(x - 1) + ',' + y];
        var dn = L.px[x + ',' + (y + 1)], rt = L.px[(x + 1) + ',' + y];
        var dn2 = L.px[x + ',' + (y + 2)], rt2 = L.px[(x + 2) + ',' + y];
        var tone = 1;                                    // gốc
        if (!up || !lf) tone = 0;                        // cạnh trên/trái: sáng
        if (!dn || !rt) tone = 2;                        // cạnh dưới/phải: tối
        if ((!dn && !rt) || (!dn && !rt2) || (!rt && !dn2)) tone = 3; // góc dưới phải: rất tối
        if (!up && !lf) tone = 0;
        cell[y * w + x] = { c: L.ramp[tone], base: L.ramp[1] };
      }
    });
    // Viền: ô trống sát ô có màu lấy màu tối pha từ màu gốc bên cạnh.
    var outline = [];
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (cell[y * w + x]) continue;
      var n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function (d) {
        var X = x + d[0], Y = y + d[1];
        return X >= 0 && Y >= 0 && X < w && Y < h ? cell[Y * w + X] : null;
      }).filter(Boolean)[0];
      if (n) outline.push([x, y, mix(n.base, INK, 0.72)]);
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var c = cell[y * w + x];
      if (c) { ctx.fillStyle = c.c; ctx.fillRect(ox + x, oy + y, 1, 1); }
    }
    outline.forEach(function (o) { ctx.fillStyle = o[2]; ctx.fillRect(ox + o[0], oy + o[1], 1, 1); });
    this.marks.forEach(function (m) { ctx.fillStyle = m[2]; ctx.fillRect(ox + m[0], oy + m[1], 1, 1); });
  };

  function ell(cx, cy, rx, ry) { return function (x, y) { var a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1; }; }
  function rect(x0, y0, x1, y1) { return function (x, y) { return x >= x0 && x <= x1 && y >= y0 && y <= y1; }; }

  /* ---------- Nhân vật chibi ----------
     o = { hair, hairStyle: short|spiky|long, shirt, bottom, skirt, kid, arms: down|mic|wave|sheet|flowers|shake,
           eyes: normal|happy|wide|closed, mouth: smile|open|flat|o|grin, blush, sweat, bow, cap, glasses, shakeFrame } */
  function chibi(o) {
    var g = new Grid(W, H);
    var k = o.kid ? 6 : 0;                         // em nhỏ: người ngắn hơn, đầu giữ nguyên cỡ
    var top = o.kid ? 6 : 0;                       // dời cả hình xuống để chân chạm đáy khung
    var hy = 9 + top;                              // tâm đầu
    var bodyTop = 16 + top, bodyBot = 27 + top - k, legTop = bodyBot + 1, legBot = 34, shoeY = 35;
    var hair = o.hair || P.hairBk;
    var sx = o.shakeFrame ? 1 : 0;                 // khung lệch khi run

    // Tóc dài phía sau (vẽ trước để nằm sau vai)
    if (o.hairStyle === 'long') g.layer(hair, function (x, y) { return y >= hy - 3 && y <= hy + 11 && x >= 5 && x <= 19 && ell(12, hy + 2, 7.6, 11)(x, y); });

    // Chân và giày
    if (o.skirt) {
      g.layer(o.bottom, function (x, y) { return y >= legTop && y <= legTop + 3 && x >= 7 - (y - legTop > 1 ? 1 : 0) && x <= 17 + (y - legTop > 1 ? 1 : 0); });
      g.layer(P.skin, function (x, y) { return y > legTop + 3 && y <= legBot && ((x >= 9 && x <= 10) || (x >= 14 && x <= 15)); });
    } else if (o.shorts) {
      g.layer(o.bottom, function (x, y) { return y >= legTop && y <= legTop + 3 && x >= 8 && x <= 16 && !(x === 12 && y >= legTop + 2); });
      g.layer(P.skin, function (x, y) { return y > legTop + 3 && y <= legBot && ((x >= 9 && x <= 10) || (x >= 14 && x <= 15)); });
    } else {
      g.layer(o.bottom, function (x, y) { return y >= legTop && y <= legBot && x >= 8 && x <= 16 && !(x === 12 && y >= legTop + 3); });
    }
    var st = o.walk && sx ? 1 : 0;                 // bước chân: khung 2 hai bàn chân dạng ra
    g.layer(P.shoe, function (x, y) { return y >= shoeY && y <= shoeY + 1 && ((x >= 7 - st && x <= 11 - st) || (x >= 13 + st && x <= 17 + st)); });

    // Thân áo
    g.layer(o.shirt, function (x, y) {
      if (y < bodyTop || y > bodyBot) return false;
      if (y === bodyTop) return x >= 9 && x <= 15;
      return x >= 8 && x <= 16;
    });
    // Cổ áo (chữ V nhỏ)
    g.dot(11, bodyTop + 1, mix(o.shirt[2], INK, 0.2)); g.dot(13, bodyTop + 1, mix(o.shirt[2], INK, 0.2)); g.dot(12, bodyTop + 2, mix(o.shirt[2], INK, 0.2));

    // Tay
    var armL = function (x0) { // tay buông
      g.layer(o.shirt, rect(x0, bodyTop + 1, x0 + 1, bodyTop + 5));
      g.layer(P.skin, rect(x0, bodyTop + 6, x0 + 1, Math.min(bodyBot + 1, bodyTop + 10)));
    };
    var a = o.arms || 'down';
    if (a === 'shake') { armL(6 - sx); armL(17 + sx); }
    else if (a === 'down') { armL(6); armL(17); }
    else if (a === 'wave') {
      armL(6);
      g.layer(o.shirt, rect(17, bodyTop - 2, 18, bodyTop + 3));
      g.layer(P.skin, rect(18, bodyTop - 5, 19, bodyTop - 3));
    } else if (a === 'mic') {
      armL(6);
      g.layer(o.shirt, rect(17, bodyTop + 1, 18, bodyTop + 4));
      g.layer(P.skin, rect(15, bodyTop + 3, 17, bodyTop + 4));
      g.layer(P.mic, rect(15, bodyTop - 2, 15, bodyTop + 2));           // tay cầm micro (màu tối để nổi trên áo trắng)
      g.layer(P.grey, ell(15, bodyTop - 3.5, 1.6, 1.4));                  // đầu micro
    } else if (a === 'laptop') {                   // ôm máy tính xách tay mở trước ngực
      g.layer(o.shirt, rect(6, bodyTop + 1, 7, bodyTop + 4));
      g.layer(o.shirt, rect(17, bodyTop + 1, 18, bodyTop + 4));
      g.layer(P.grey, rect(7, bodyTop + 5, 17, bodyTop + 6));
      g.layer(P.mic, rect(8, bodyTop + 1, 16, bodyTop + 4));
      g.dot(12, bodyTop + 2, '#bfe6ff');
      g.layer(P.skin, rect(6, bodyTop + 5, 7, bodyTop + 6)); g.layer(P.skin, rect(17, bodyTop + 5, 18, bodyTop + 6));
    } else if (a === 'sheet' || a === 'flowers' || a === 'note' || a === 'book') {
      g.layer(o.shirt, rect(6, bodyTop + 1, 7, bodyTop + 4));
      g.layer(o.shirt, rect(17, bodyTop + 1, 18, bodyTop + 4));
      if (a === 'sheet' || a === 'note') {
        g.layer(P.paper, rect(9, bodyTop + 3, 15, bodyTop + 9));
        for (var ln = 0; ln < 3; ln++) for (var lx = 10; lx <= 14; lx++) if (!(ln === 2 && lx > 12)) g.dot(lx, bodyTop + 5 + ln * 2, '#9aa0c0');
        if (a === 'note') {                        // bút chì vàng đang viết: dấu hiệu "taking notes"
          g.dot(16, bodyTop + 3, '#f3c433'); g.dot(15, bodyTop + 4, '#f3c433'); g.dot(14, bodyTop + 5, '#f3c433'); g.dot(13, bodyTop + 6, '#3a3346');
        }
      } else if (a === 'book') {
        g.layer(P.red, rect(9, bodyTop + 3, 15, bodyTop + 9));
        g.dot(12, bodyTop + 5, '#fff3c4'); g.dot(11, bodyTop + 5, '#fff3c4'); g.dot(13, bodyTop + 5, '#fff3c4');
      } else {
        g.layer(P.leaf, function (x, y) { return y >= bodyTop + 4 && y <= bodyTop + 9 && Math.abs(x - 12) <= (bodyTop + 9 - y) / 2 + 0.5; });
        g.layer(P.red, ell(10, bodyTop + 2, 1.6, 1.5)); g.layer(P.yellow, ell(13, bodyTop + 1, 1.6, 1.5)); g.layer(P.pink, ell(15, bodyTop + 3, 1.5, 1.5));
      }
      g.layer(P.skin, rect(7, bodyTop + 5, 8, bodyTop + 6));
      g.layer(P.skin, rect(16, bodyTop + 5, 17, bodyTop + 6));
    }

    // Đầu và cổ
    g.layer(P.skin, rect(11, hy + 6, 13, hy + 7));
    g.layer(P.skin, ell(12, hy, 6.6, 6.2));

    // Tóc phía trước
    var hs = o.hairStyle || 'short';
    g.layer(hair, function (x, y) {
      var capTop = ell(12, hy - 1.5, 7.4, 6)(x, y) && y <= hy - 2;
      var fringe = y === hy - 1 && x >= 6 && x <= 18 && (hs === 'spiky' ? x % 2 === 0 : x % 3 !== 1);
      var sides = y >= hy - 2 && y <= hy + (hs === 'long' ? 6 : 2) && (x === 5 || x === 6 || x === 18 || x === 19) && ell(12, hy, 7.6, 7.4)(x, y);
      var spikes = hs === 'spiky' && y === hy - 8 && (x === 9 || x === 12 || x === 15);
      return capTop || fringe || sides || spikes;
    });

    // Phụ kiện đầu
    if (o.cap) {
      g.layer(o.cap, function (x, y) { return (ell(12, hy - 3, 7, 4.2)(x, y) && y <= hy - 3); });
      g.layer(o.cap, rect(12, hy - 2, 20, hy - 2));
    }
    if (o.nonla) {                                 // nón lá: hình nón rộng hơn đầu
      g.layer(P.straw, function (x, y) { var yy = hy - 9; return y >= yy && y <= hy - 3 && Math.abs(x - 12) <= (y - yy) * 1.55 + 0.5; });
      g.dot(12, hy - 9, mix(P.straw[2], INK, 0.3));
    }
    if (o.beard) {
      g.layer(o.hair, function (x, y) { return y >= hy + 4 && y <= hy + 7 && Math.abs(x - 12) <= (hy + 7 - y) + 1; });
    }
    if (o.bow) {
      g.layer(o.bow, ell(16, hy - 6, 1.6, 1.4));
      g.layer(o.bow, ell(19.4, hy - 6, 1.6, 1.4));
      g.dot(17, hy - 6, mix(o.bow[2], INK, 0.3)); g.dot(18, hy - 6, mix(o.bow[2], INK, 0.3));
    }

    // Mặt
    var ey = hy + 1, eL = 9, eR = 15, e = o.eyes || 'normal';
    if (e === 'normal' || e === 'wide') {
      [eL, eR].forEach(function (ex) {
        g.dot(ex, ey, EYE); g.dot(ex, ey + 1, EYE); g.dot(ex + 1, ey, EYE); g.dot(ex + 1, ey + 1, EYE);
        if (e === 'wide') { g.dot(ex, ey - 1, EYE); g.dot(ex + 1, ey - 1, EYE); }
        g.dot(ex, e === 'wide' ? ey - 1 : ey, SHINE);
      });
    } else if (e === 'happy') {
      [eL, eR].forEach(function (ex) { g.dot(ex - 1, ey + 1, EYE); g.dot(ex, ey, EYE); g.dot(ex + 1, ey, EYE); g.dot(ex + 2, ey + 1, EYE); });
    } else if (e === 'closed') {
      [eL, eR].forEach(function (ex) { g.dot(ex - 1, ey, EYE); g.dot(ex, ey + 1, EYE); g.dot(ex + 1, ey + 1, EYE); g.dot(ex + 2, ey, EYE); });
    }
    if (o.glasses) {
      [eL, eR].forEach(function (ex) {
        for (var gx = ex - 1; gx <= ex + 2; gx++) { g.dot(gx, ey - 1, '#3a3346'); g.dot(gx, ey + 2, '#3a3346'); }
        g.dot(ex - 1, ey, '#3a3346'); g.dot(ex - 1, ey + 1, '#3a3346'); g.dot(ex + 2, ey, '#3a3346'); g.dot(ex + 2, ey + 1, '#3a3346');
      });
      g.dot(12, ey, '#3a3346');
    }
    if (o.blush) { g.dot(7, ey + 2, BLUSH); g.dot(8, ey + 2, BLUSH); g.dot(16, ey + 2, BLUSH); g.dot(17, ey + 2, BLUSH); }
    var my = hy + 4, m = o.mouth || 'smile';
    if (m === 'smile') { g.dot(10, my - 1, MOUTH); g.dot(11, my, MOUTH); g.dot(12, my, MOUTH); g.dot(13, my, MOUTH); g.dot(14, my - 1, MOUTH); }
    if (m === 'grin') { g.dot(10, my - 1, MOUTH); [11, 12, 13].forEach(function (x) { g.dot(x, my - 1, '#ffffff'); g.dot(x, my, MOUTH); }); g.dot(14, my - 1, MOUTH); }
    if (m === 'open') { [11, 12, 13].forEach(function (x) { g.dot(x, my - 1, MOUTH); g.dot(x, my, MOUTH); }); g.dot(12, my, '#e07a7a'); }
    if (m === 'flat') { g.dot(11, my, MOUTH); g.dot(12, my, MOUTH); g.dot(13, my, MOUTH); }
    if (m === 'o') { g.dot(12, my - 1, MOUTH); g.dot(11, my, MOUTH); g.dot(13, my, MOUTH); g.dot(12, my + 1, MOUTH); }
    if (o.sweat) { g.dot(20, hy - 3, '#bfe6ff'); g.dot(20, hy - 2, '#7fc6f2'); g.dot(21, hy - 2, '#7fc6f2'); g.dot(20, hy - 1, '#4f9fd6'); }
    return g;
  }

  /* ---------- Bộ nhân vật (bản gốc, không mô phỏng nhân vật có bản quyền) ---------- */
  var NAM = { hair: P.hairBk, hairStyle: 'spiky', shirt: P.white, bottom: P.navy };
  var LAN = { hair: P.hairBk, hairStyle: 'long', shirt: P.blue, bottom: P.navy, skirt: true, bow: P.yellow };
  var BRO = { hair: P.hairBr, hairStyle: 'short', shirt: P.orange, bottom: P.navy, kid: true };
  // Bài 2: Dương (trại quân đội) và Akiko (trại hè ở Mỹ)
  var DUONG = { hair: P.hairBk, hairStyle: 'short', shirt: P.olive, bottom: P.olive };
  var AKIKO = { hair: P.hairBk, hairStyle: 'long', shirt: P.red, bottom: P.navy, skirt: true };
  // Bài 3: ông Nam lúc 15 tuổi (thời xưa), ông Nam 70 tuổi, Mai 15 tuổi
  var YNAM = { hair: P.hairBk, hairStyle: 'short', shirt: P.white, bottom: P.khaki, shorts: true };
  var GNAM = { hair: P.silver, hairStyle: 'short', shirt: P.brown, bottom: P.brown, beard: true };
  var MAI = { hair: P.hairBk, hairStyle: 'long', shirt: P.white, bottom: P.navy, skirt: true, bow: P.red };
  function ext(base, more) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in more) r[k] = more[k]; return r; }

  var SPRITES = {
    'nam':           { name: 'Nam · đứng',          o: ext(NAM, { mouth: 'smile' }) },
    'nam-practice':  { name: 'Nam · tập hát',       o: ext(NAM, { arms: 'sheet', mouth: 'open' }) },
    'nam-wait':      { name: 'Nam · chờ',           o: ext(NAM, { mouth: 'flat' }) },
    'nam-nervous':   { name: 'Nam · hồi hộp (2 khung)', o: ext(NAM, { arms: 'shake', eyes: 'wide', mouth: 'flat', sweat: true }), frames: 2 },
    'nam-mic':       { name: 'Nam · cầm micro',     o: ext(NAM, { arms: 'mic', mouth: 'smile' }) },
    'nam-blank':     { name: 'Nam · quên lời',      o: ext(NAM, { arms: 'mic', eyes: 'wide', mouth: 'o', sweat: true }) },
    'nam-sing':      { name: 'Nam · hát',           o: ext(NAM, { arms: 'mic', eyes: 'closed', mouth: 'open', blush: true }) },
    'nam-flowers':   { name: 'Nam · cầm hoa',       o: ext(NAM, { arms: 'flowers', eyes: 'happy', mouth: 'grin', blush: true }) },
    'nam-confident': { name: 'Nam · tự tin',        o: ext(NAM, { arms: 'wave', eyes: 'happy', mouth: 'grin' }) },
    'brother':       { name: 'Em trai Nam',         o: ext(BRO, { eyes: 'happy', mouth: 'open' }) },
    'lan':           { name: 'Lan',                 o: ext(LAN, { mouth: 'smile' }) },
    'lan-sing':      { name: 'Lan · hát theo',      o: ext(LAN, { eyes: 'closed', mouth: 'open', blush: true }) },
    'kid-cap':       { name: 'Bạn: mũ đỏ, áo xanh lá',   o: { hair: P.hairBk, shirt: P.green, bottom: P.navy, cap: P.red, mouth: 'smile' } },
    'kid-glasses':   { name: 'Bạn: đeo kính, áo trắng',  o: { hair: P.hairBk, hairStyle: 'short', shirt: P.white, bottom: P.navy, glasses: true, mouth: 'flat' } },
    'kid-pink':      { name: 'Bạn: nơ vàng, áo hồng',    o: { hair: P.hairBr, hairStyle: 'long', shirt: P.pink, bottom: P.navy, skirt: true, bow: P.yellow, mouth: 'smile' } },
    'kid-longhair':  { name: 'Bạn: tóc dài, áo xanh dương', o: { hair: P.hairBk, hairStyle: 'long', shirt: P.blue, bottom: P.navy, skirt: true, mouth: 'smile' } },
    // ---- Bài 2 ----
    'duong':         { name: 'Dương · quân phục',   o: ext(DUONG, { cap: P.olive, mouth: 'smile' }) },
    'duong-sleepy':  { name: 'Dương · ngái ngủ',    o: ext(DUONG, { shirt: P.white, eyes: 'closed', mouth: 'o' }) },
    'duong-salute':  { name: 'Dương · chào',        o: ext(DUONG, { cap: P.olive, arms: 'wave', mouth: 'flat' }) },
    'duong-wait':    { name: 'Dương · thấy thư',    o: ext(DUONG, { eyes: 'wide', mouth: 'o' }) },
    'duong-letter':  { name: 'Dương · đọc thư',     o: ext(DUONG, { arms: 'sheet', eyes: 'closed', mouth: 'smile', blush: true }) },
    'leader':        { name: 'Trưởng nhóm: mũ xanh lá, áo trắng', o: { hair: P.hairBk, shirt: P.white, bottom: P.olive, cap: P.green, mouth: 'smile' } },
    'cadet-green':   { name: 'Bạn: mũ xanh lá, áo xanh lá',   o: { hair: P.hairBk, shirt: P.green, bottom: P.olive, cap: P.green, mouth: 'flat' } },
    'cadet-redcap':  { name: 'Bạn: mũ đỏ, áo trắng',          o: { hair: P.hairBk, shirt: P.white, bottom: P.olive, cap: P.red, mouth: 'smile' } },
    'cadet-glasses': { name: 'Bạn: đeo kính, áo trắng',       o: { hair: P.hairBk, hairStyle: 'short', shirt: P.white, bottom: P.olive, glasses: true, mouth: 'flat' } },
    'cadet-navy':    { name: 'Bạn: mũ xanh lá, áo xanh dương', o: { hair: P.hairBk, shirt: P.navy, bottom: P.olive, cap: P.green, mouth: 'smile' } },
    'akiko':         { name: 'Akiko',               o: ext(AKIKO, { mouth: 'smile' }) },
    'akiko-wave':    { name: 'Akiko · vẫy tay',     o: ext(AKIKO, { arms: 'wave', eyes: 'happy', mouth: 'grin' }) },
    'akiko-talk':    { name: 'Akiko · nói',         o: ext(AKIKO, { mouth: 'open' }) },
    'akiko-top':     { name: 'Akiko · trên đỉnh',   o: ext(AKIKO, { arms: 'wave', eyes: 'happy', mouth: 'grin', blush: true }) },
    'friend':        { name: 'Bạn mới (tóc vàng)',  o: { hair: P.blond, hairStyle: 'short', shirt: P.blue, bottom: P.navy, eyes: 'happy', mouth: 'open' } },
    // ---- Bài 3 ----
    'ynam':          { name: 'Nam 15 tuổi (thời xưa)',     o: ext(YNAM, { mouth: 'smile' }) },
    'ynam-walk':     { name: 'Nam · đi bộ ôm sách (2 khung)', o: ext(YNAM, { arms: 'book', walk: true, mouth: 'flat' }), frames: 2 },
    'ynam-note':     { name: 'Nam · chép bài',             o: ext(YNAM, { arms: 'note', mouth: 'flat' }) },
    'ynam-think':    { name: 'Nam · ngẫm nghĩ',            o: ext(YNAM, { eyes: 'closed', mouth: 'flat' }) },
    'teacher':       { name: 'Thầy giáo thời xưa',         o: { hair: P.hairBk, hairStyle: 'short', shirt: P.white, bottom: P.navy, glasses: true, arms: 'book', mouth: 'smile' } },
    'oldkid-read':   { name: 'Bạn: đọc sách (bìa đỏ)',     o: { hair: P.hairBk, shirt: P.white, bottom: P.khaki, shorts: true, arms: 'book', mouth: 'flat' } },
    'oldkid-hand':   { name: 'Bạn: giơ tay',               o: { hair: P.hairBk, hairStyle: 'spiky', shirt: P.blue, bottom: P.khaki, shorts: true, arms: 'wave', mouth: 'open' } },
    'oldkid-sleep':  { name: 'Bạn: ngủ gật',               o: { hair: P.hairBr, shirt: P.white, bottom: P.khaki, shorts: true, eyes: 'closed', mouth: 'o' } },
    'oldkid-girl':   { name: 'Bạn gái: tóc dài, nón lá',   o: { hair: P.hairBk, hairStyle: 'long', shirt: P.white, bottom: P.navy, skirt: true, nonla: true, mouth: 'smile' } },
    'mai':           { name: 'Mai',                        o: ext(MAI, { mouth: 'smile' }) },
    'mai-laptop':    { name: 'Mai · máy tính',             o: ext(MAI, { arms: 'laptop', eyes: 'wide', mouth: 'open' }) },
    'mai-happy':     { name: 'Mai · vui',                  o: ext(MAI, { arms: 'wave', eyes: 'happy', mouth: 'grin' }) },
    'mai-book':      { name: 'Mai · đọc sách',             o: ext(MAI, { arms: 'book', mouth: 'smile' }) },
    'gnam':          { name: 'Ông Nam 70 tuổi',            o: ext(GNAM, { mouth: 'smile' }) },
    'gnam-hat':      { name: 'Ông Nam · đội nón lá',       o: ext(GNAM, { nonla: true, eyes: 'happy', mouth: 'smile' }) }
  };

  function sprite(id, frame) {
    var s = SPRITES[id];
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var o = ext(s.o, { shakeFrame: frame ? 1 : 0 });
    chibi(o).render(c.getContext('2d'), 0, 0);
    return c;
  }

  /* ---------- Ảnh nhân vật dùng trong cảnh (tên file trong lesson.json) ---------- */
  // Mỗi ảnh cao 46 px (8 hàng trên cho bong bóng, nốt nhạc); rộng 25 (một người) hoặc 52 (hai người).
  function bubble(ctx, x, y) {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 1, y, 9, 6); ctx.fillRect(x, y + 1, 11, 4); ctx.fillRect(x + 3, y + 6, 2, 1);
    ctx.fillStyle = '#4a4466'; [2, 5, 8].forEach(function (d) { ctx.fillRect(x + d, y + 3, 1, 1); });
  }
  function note(ctx, x, y, c) {
    ctx.fillStyle = c; ctx.fillRect(x, y + 3, 2, 2); ctx.fillRect(x + 1, y, 1, 3); ctx.fillRect(x + 2, y, 1, 1);
  }
  function zzz(ctx, x, y) {                     // chữ Z nhỏ dần: đang ngủ
    ctx.fillStyle = '#ffffff';
    [[0, 0, 4], [4, 3, 3]].forEach(function (z) {
      var zx = x + z[0], zy = y + z[1], n = z[2];
      ctx.fillRect(zx, zy, n, 1); ctx.fillRect(zx, zy + n - 1, n, 1);
      for (var i = 1; i < n - 1; i++) ctx.fillRect(zx + n - 1 - i, zy + i, 1, 1);
    });
  }
  function envelope(ctx, x, y) {                // phong bì thư
    ctx.fillStyle = '#5a4a6a'; ctx.fillRect(x, y, 9, 7);
    ctx.fillStyle = '#fff6dc'; ctx.fillRect(x + 1, y + 1, 7, 5);
    ctx.fillStyle = '#c9b88a'; ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + 2, y + 2, 1, 1); ctx.fillRect(x + 3, y + 3, 1, 1);
    ctx.fillRect(x + 4, y + 3, 1, 1); ctx.fillRect(x + 5, y + 2, 1, 1); ctx.fillRect(x + 6, y + 1, 1, 1);
    ctx.fillStyle = '#d9473b'; ctx.fillRect(x + 4, y + 4, 1, 1);
  }
  function heart(ctx, x, y) {
    ctx.fillStyle = '#ff7a8a';
    ctx.fillRect(x, y + 1, 2, 2); ctx.fillRect(x + 3, y + 1, 2, 2); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x + 3, y, 1, 1);
    ctx.fillRect(x, y + 2, 5, 1); ctx.fillRect(x + 1, y + 3, 3, 1); ctx.fillRect(x + 2, y + 4, 1, 1);
    ctx.fillStyle = '#ffd0d6'; ctx.fillRect(x, y + 1, 1, 1);
  }
  var CHARS = {
    'nam-uniform':     { parts: [['nam', 0]] },
    'nam-brother':     { parts: [['nam-practice', 0], ['brother', 27]], w: 52 },
    'nam-waiting':     { parts: [['nam-wait', 0]] },
    'nam-nervous':     { parts: [['nam-nervous', 0]], frames: 2 },
    'nam-mic':         { parts: [['nam-mic', 0]] },
    'nam-blank':       { parts: [['nam-blank', 0]], extra: function (ctx) { bubble(ctx, 7, 0); } },
    // Lan đứng ở hàng ghế đầu (thấp hơn sân khấu 26 px, lệch sang phải), Nam trên sân khấu.
    'nam-lan-sing':    { parts: [['nam-sing', 22], ['lan-sing', 52, 26]], w: 77, extra: function (ctx) { note(ctx, 26, 1, '#ffd36e'); note(ctx, 43, 0, '#7fe0b8'); note(ctx, 62, 26, '#ffd36e'); } },
    'nam-lan-flowers': { parts: [['nam-flowers', 0], ['lan', 27]], w: 52 },
    'nam-confident':   { parts: [['nam-confident', 0]], extra: function (ctx) { note(ctx, 2, 2, '#ffd36e'); note(ctx, 20, 0, '#7fe0b8'); } },
    // ---- Bài 2 ----
    'duong-camp':      { parts: [['duong', 0]] },
    'duong-sleepy':    { parts: [['duong-sleepy', 0]], extra: function (ctx) { zzz(ctx, 18, 1); } },
    'duong-salute':    { parts: [['duong-salute', 0]] },
    'duong-wait':      { parts: [['duong-wait', 0]], extra: function (ctx) { envelope(ctx, 16, 0); } },
    'duong-letter':    { parts: [['duong-letter', 0]], extra: function (ctx) { heart(ctx, 19, 1); } },
    'akiko':           { parts: [['akiko', 0]] },
    'akiko-wave':      { parts: [['akiko-wave', 0]] },
    'akiko-friend':    { parts: [['akiko-talk', 0], ['friend', 27]], w: 52, extra: function (ctx) { bubble(ctx, 3, 0); bubble(ctx, 37, 0); } },
    'akiko-top':       { parts: [['akiko-top', 0]], extra: function (ctx) { heart(ctx, 1, 2); } },
    // ---- Bài 3 ----
    'ynam':            { parts: [['ynam', 0]] },
    'ynam-walk':       { parts: [['ynam-walk', 0]], frames: 2 },
    'ynam-class':      { parts: [['teacher', 0], ['ynam-note', 30]], w: 55 },
    'ynam-think':      { parts: [['ynam-think', 0]], extra: function (ctx) { bubble(ctx, 16, 0); } },
    'mai':             { parts: [['mai', 0]] },
    'mai-laptop':      { parts: [['mai-laptop', 0]] },
    'mai-happy':       { parts: [['mai-happy', 0]] },
    'mai-library':     { parts: [['mai-book', 0]] },
    'gnam-mai':        { parts: [['gnam-hat', 0], ['mai-happy', 27]], w: 52, extra: function (ctx) { heart(ctx, 23, 1); } }
  };
  function char(file, frame) {
    var id = String(file).replace(/\.png$/, '');
    var d = CHARS[id];
    if (!d) return null;
    var drop = Math.max.apply(null, d.parts.map(function (p) { return p[2] || 0; }));
    var c = document.createElement('canvas');
    c.width = d.w || W; c.height = CH + drop;     // phần "drop" nằm dưới mặt sàn của cảnh
    var ctx = c.getContext('2d');
    d.parts.forEach(function (p) { ctx.drawImage(sprite(p[0], frame), p[1], CH - H + (p[2] || 0)); });
    if (d.extra) d.extra(ctx);
    return c;
  }

  /* ---------- Nền 160x90 ---------- */
  function R(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  // Chuyển màu theo dải, có hạt chấm xen kẽ ở chỗ giáp nhau (dithering), không khử răng cưa.
  function bands(ctx, x, y, w, h, colors) {
    var bh = Math.ceil(h / colors.length);
    colors.forEach(function (c, i) {
      R(ctx, x, y + i * bh, w, bh, c);
      if (colors[i + 1]) for (var xx = x; xx < x + w; xx++) if ((xx + i) % 2 === 0) R(ctx, xx, y + (i + 1) * bh - 1, 1, 1, colors[i + 1]);
    });
  }
  // Chữ pixel 3x5 cho băng rôn.
  var FONT = { A: '010101111101101', C: '011100100100011', E: '111100110100111', F: '111100110100100', I: '111010010010111',
    H: '101101111101101', O: '010101101101010',
    L: '100100100100111', M: '101111111101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', ' ': '000000000000000' };
  function text(ctx, s, x, y, c) {
    ctx.fillStyle = c;
    s.split('').forEach(function (ch, i) {
      var f = FONT[ch] || FONT[' '];
      for (var k = 0; k < 15; k++) if (f[k] === '1') ctx.fillRect(x + i * 4 + (k % 3), y + Math.floor(k / 3), 1, 1);
    });
  }
  function seededStars(ctx, n, maxY, seed) {
    var s = seed;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) R(ctx, Math.floor(rnd() * BW), Math.floor(rnd() * maxY), 1, 1, rnd() > 0.7 ? '#fff6c8' : '#b9b4e6');
  }
  function heads(ctx, y, step, cols, seed) {     // khán giả nhìn từ phía sau: đầu và vai
    var s = seed;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var x = -4; x < BW; x += step) {
      var hx = x + Math.floor(rnd() * 3), c = cols[Math.floor(rnd() * cols.length)];
      R(ctx, hx, y + 4, 9, 8, c);
      R(ctx, hx + 2, y, 5, 5, '#241b2e'); R(ctx, hx + 1, y + 1, 7, 3, '#241b2e');
    }
  }
  var BGS = {
    'school-night': { name: 'Sân trường buổi tối', draw: function (ctx) {
      bands(ctx, 0, 0, BW, 60, ['#16123a', '#1f1a4d', '#2b2462', '#3a2f72', '#4a3a80']);
      seededStars(ctx, 40, 40, 7);
      R(ctx, 132, 8, 8, 8, '#fff3c4'); R(ctx, 134, 8, 6, 2, '#16123a'); R(ctx, 136, 10, 4, 4, '#16123a'); // trăng khuyết
      R(ctx, 20, 26, 120, 40, '#c9b98f'); R(ctx, 20, 26, 120, 3, '#e6d6a8'); R(ctx, 18, 22, 124, 4, '#8a3b34'); R(ctx, 18, 22, 124, 1, '#b04c42');
      for (var r = 0; r < 2; r++) for (var c = 0; c < 9; c++) {
        var lit = (c * 3 + r) % 4 !== 0;
        R(ctx, 26 + c * 13, 32 + r * 14, 7, 8, lit ? '#ffe08a' : '#4a4466'); if (lit) R(ctx, 26 + c * 13, 32 + r * 14, 7, 2, '#fff3c4');
      }
      R(ctx, 74, 52, 12, 14, '#6b4a3a');                                       // cửa
      R(ctx, 0, 66, BW, 24, '#3d3a55'); R(ctx, 0, 66, BW, 2, '#5b5878');      // sân
      for (var x = 0; x < BW; x += 8) R(ctx, x, 74 + (x % 16 ? 0 : 6), 4, 1, '#4a4766');
      R(ctx, 36, 6, 88, 11, '#e8473b'); R(ctx, 36, 6, 88, 2, '#ff7a63'); R(ctx, 36, 15, 88, 2, '#a83229');
      text(ctx, 'MUSIC FESTIVAL', 52, 9, '#fff3c4');
      [30, 128].forEach(function (x) { R(ctx, x, 4, 2, 62, '#6b5a4a'); });     // cột treo băng rôn
    } },
    'living-room': { name: 'Phòng khách', draw: function (ctx) {
      bands(ctx, 0, 0, BW, 64, ['#f2d9b0', '#ead0a4', '#e2c698']);
      R(ctx, 0, 60, BW, 4, '#a8794f'); R(ctx, 0, 64, BW, 26, '#c08a5a');
      for (var x = 0; x < BW; x += 20) R(ctx, x, 64, 1, 26, '#a8794f');
      R(ctx, 14, 12, 40, 30, '#7a5a3f'); R(ctx, 16, 14, 36, 26, '#2c3a7a'); R(ctx, 16, 14, 36, 8, '#3a4c96');
      R(ctx, 33, 14, 2, 26, '#7a5a3f'); R(ctx, 16, 26, 36, 2, '#7a5a3f'); seededStars(ctx, 6, 0, 3);
      R(ctx, 20, 17, 1, 1, '#fff3c4'); R(ctx, 44, 20, 1, 1, '#fff3c4');      // sao ngoài cửa sổ
      R(ctx, 96, 40, 52, 18, '#6f8f6a'); R(ctx, 96, 40, 52, 3, '#8fb08a'); R(ctx, 92, 46, 6, 14, '#5a7656'); R(ctx, 146, 46, 6, 14, '#5a7656');
      R(ctx, 100, 58, 3, 4, '#5a4034'); R(ctx, 140, 58, 3, 4, '#5a4034');
      R(ctx, 74, 30, 2, 30, '#5a4034'); R(ctx, 68, 22, 14, 9, '#ffe08a'); R(ctx, 68, 22, 14, 2, '#fff3c4'); // đèn cây
      R(ctx, 60, 16, 1, 1, '#ffffff');
      R(ctx, 112, 18, 18, 14, '#ffffff'); R(ctx, 114, 20, 14, 10, '#7fc6f2'); R(ctx, 114, 26, 14, 4, '#5aa648'); // tranh
    } },
    'backstage': { name: 'Hậu trường', draw: function (ctx) {
      R(ctx, 0, 0, BW, BH, '#1a1428');
      for (var x = 0; x < 60; x += 6) { R(ctx, x, 0, 6, 74, '#8a1f2c'); R(ctx, x, 0, 2, 74, '#b0303c'); R(ctx, x + 5, 0, 1, 74, '#5a1420'); }
      for (x = 100; x < BW; x += 6) { R(ctx, x, 0, 6, 74, '#8a1f2c'); R(ctx, x, 0, 2, 74, '#b0303c'); R(ctx, x + 5, 0, 1, 74, '#5a1420'); }
      R(ctx, 60, 0, 40, 74, '#2a2140');
      R(ctx, 78, 0, 4, 74, '#fff0b8'); R(ctx, 76, 0, 2, 74, '#d9c27a'); R(ctx, 82, 0, 2, 74, '#d9c27a'); // khe sáng
      R(ctx, 0, 74, BW, 16, '#3a2a22'); R(ctx, 0, 74, BW, 2, '#5a4034');
      R(ctx, 70, 74, 20, 16, '#6b5440');
      R(ctx, 8, 60, 10, 14, '#4a4466'); R(ctx, 8, 60, 10, 2, '#6b6590'); R(ctx, 140, 64, 12, 10, '#4a4466'); // thùng loa
    } },
    'stage-hall': { name: 'Sân khấu và khán giả', floor: 61, draw: function (ctx) {
      bands(ctx, 0, 0, BW, 56, ['#120e22', '#181230', '#1f183c']);
      for (var x = 0; x < 22; x += 5) { R(ctx, x, 0, 5, 56, '#7a1c28'); R(ctx, x, 0, 2, 56, '#a02c38'); }
      for (x = 138; x < BW; x += 5) { R(ctx, x, 0, 5, 56, '#7a1c28'); R(ctx, x, 0, 2, 56, '#a02c38'); }
      for (var y = 0; y < 56; y++) { var hw = 8 + Math.floor(y * 0.45); R(ctx, 80 - hw, y, hw * 2, 1, y % 2 ? '#3d3460' : '#463c6c'); }
      R(ctx, 74, 0, 12, 3, '#fff3c4');
      R(ctx, 0, 56, BW, 6, '#8a5a3a'); R(ctx, 0, 56, BW, 1, '#b07a52');
      R(ctx, 0, 62, BW, 28, '#0f0b1c');
      heads(ctx, 66, 11, ['#3a3456', '#46406a', '#2f2a48'], 11);
      heads(ctx, 78, 12, ['#2f2a48', '#3a3456'], 5);
    } },
    'front-row': { name: 'Hàng ghế đầu', draw: function (ctx) {
      bands(ctx, 0, 0, BW, 50, ['#181230', '#1f183c', '#272048']);
      for (var i = 0; i < 6; i++) R(ctx, 8 + i * 26, 4, 10, 2, '#fff3c4');       // đèn trần
      heads(ctx, 30, 13, ['#2f2a48', '#3a3456'], 3);
      R(ctx, 0, 50, BW, 40, '#2a1f34');
      for (var x = 4; x < BW; x += 26) { R(ctx, x, 48, 22, 18, '#9a2e3a'); R(ctx, x, 48, 22, 3, '#c04652'); R(ctx, x + 2, 66, 3, 12, '#4a3046'); R(ctx, x + 17, 66, 3, 12, '#4a3046'); }
    } },
    'after-show': { name: 'Sau buổi diễn', draw: function (ctx) {
      bands(ctx, 0, 0, BW, 64, ['#2a2462', '#3a2f72', '#5a3f7e', '#8a5a86']);
      seededStars(ctx, 18, 26, 19);
      R(ctx, 0, 34, BW, 30, '#c9b98f'); R(ctx, 0, 34, BW, 2, '#e6d6a8');
      for (var c = 0; c < 10; c++) { R(ctx, 6 + c * 16, 40, 8, 10, '#ffe08a'); R(ctx, 6 + c * 16, 40, 8, 2, '#fff3c4'); }
      for (var x = 0; x < BW; x += 2) R(ctx, x, 28 + Math.round(Math.sin(x / 9) * 2), 1, 1, '#5a5070');   // dây đèn
      ['#ff7a63', '#ffd36e', '#7fe0b8', '#86b8ff'].forEach(function (col, i) {
        for (var k = 0; k < 5; k++) { var lx = 10 + k * 32 + i * 8; R(ctx, lx, 29 + Math.round(Math.sin(lx / 9) * 2), 2, 2, col); }
      });
      R(ctx, 0, 64, BW, 26, '#4a4766'); R(ctx, 0, 64, BW, 2, '#6b6890');
    } },
    'new-stage': { name: 'Sân khấu mới, nhiều đèn', floor: 66, draw: function (ctx) {
      bands(ctx, 0, 0, BW, 60, ['#1a1446', '#241c5c', '#2e2470']);
      [[30, '#ff7a63'], [80, '#ffd36e'], [130, '#7fe0b8']].forEach(function (s) {
        for (var y = 0; y < 60; y++) if (y % 2 === 0) { var hw = 3 + Math.floor(y * 0.25); for (var x = s[0] - hw; x <= s[0] + hw; x += 2) R(ctx, x + (y % 4 ? 1 : 0), y, 1, 1, s[1]); }
        R(ctx, s[0] - 3, 0, 6, 3, '#ffffff');
      });
      R(ctx, 0, 60, BW, 8, '#6b4ab0'); R(ctx, 0, 60, BW, 2, '#9a78e0');
      R(ctx, 0, 68, BW, 22, '#140f2a');
      for (var x = 6; x < BW; x += 12) R(ctx, x, 68, 4, 2, '#ffd36e');          // đèn chân sân khấu
    } }
  };
  /* ---------- Nền bài 2 ---------- */
  function dorm(ctx, night) {                        // phòng ngủ tập thể ở trại
    R(ctx, 0, 0, BW, 66, night ? '#5e6a52' : '#a9bb93');
    for (var x = 0; x < BW; x += 10) R(ctx, x, 0, 1, 66, night ? '#56614b' : '#9caf87');
    R(ctx, 0, 62, BW, 4, night ? '#3e4636' : '#7a8a66');
    R(ctx, 0, 66, BW, 24, night ? '#4a3c32' : '#8a6a4e');
    for (x = 0; x < BW; x += 16) R(ctx, x, 66, 1, 24, night ? '#3e322a' : '#755a42');
    R(ctx, 112, 12, 34, 26, '#5a4a3a');                                    // cửa sổ
    if (night) {
      bands(ctx, 114, 14, 30, 22, ['#15123a', '#1f1a4d']); R(ctx, 136, 17, 3, 3, '#fff3c4');
      R(ctx, 120, 19, 1, 1, '#b9b4e6'); R(ctx, 128, 28, 1, 1, '#fff6c8');
    } else {
      bands(ctx, 114, 14, 30, 22, ['#3a3a7a', '#a8607a', '#f2a46c', '#ffd890']);
    }
    R(ctx, 128, 14, 2, 22, '#5a4a3a'); R(ctx, 114, 24, 30, 2, '#5a4a3a');
    // giường tầng
    [6, 54].forEach(function (bx) {
      R(ctx, bx, 14, 2, 70, '#4a5a44'); R(ctx, bx + 36, 14, 2, 70, '#4a5a44');
      [[30, '#6f7f4a'], [66, '#6f7f4a']].forEach(function (b) {
        R(ctx, bx + 2, b[0], 34, 3, '#4a5a44'); R(ctx, bx + 2, b[0] - 4, 34, 4, b[1]); R(ctx, bx + 2, b[0] - 4, 34, 1, '#93a36a');
        R(ctx, bx + 3, b[0] - 7, 9, 3, '#eceaf3');                       // gối
      });
    });
    if (night) {                                                          // đèn vàng
      R(ctx, 100, 0, 1, 8, '#2c2c2c'); R(ctx, 96, 8, 9, 4, '#ffd36e'); R(ctx, 96, 8, 9, 1, '#fff3c4');
      for (var y = 12; y < 40; y += 2) { var hw = 3 + Math.floor((y - 12) * 0.6); for (var xx = 100 - hw; xx <= 100 + hw; xx += 2) R(ctx, xx + (y % 4 ? 1 : 0), y, 1, 1, '#8a8a5a'); }
    } else {                                                              // đồng hồ báo thức
      R(ctx, 98, 52, 9, 9, '#d9473b'); R(ctx, 99, 53, 7, 7, '#fff6dc'); R(ctx, 102, 54, 1, 3, '#2a1f33'); R(ctx, 102, 56, 2, 1, '#2a1f33');
      R(ctx, 97, 50, 3, 2, '#ffd36e'); R(ctx, 105, 50, 3, 2, '#ffd36e'); R(ctx, 96, 61, 13, 1, '#5a4a3a');
    }
  }
  BGS['camp-dawn'] = { name: 'Trại quân đội lúc bình minh (bài 2)', draw: function (ctx) {
    bands(ctx, 0, 0, BW, 52, ['#2a2a62', '#5a3f7e', '#a85a7e', '#e8866a', '#ffc48a']);
    R(ctx, 116, 44, 12, 6, '#ffe4a3'); R(ctx, 118, 42, 8, 2, '#ffe4a3');            // mặt trời mọc
    for (var x = 0; x < BW; x++) {                                                  // dãy núi xa
      var h = 10 + Math.round(9 * Math.sin(x / 22) + 4 * Math.sin(x / 7));
      R(ctx, x, 52 - h, 1, h, '#4a3f6e');
    }
    R(ctx, 6, 34, 96, 22, '#e8c97a'); R(ctx, 6, 34, 96, 2, '#f6dc96');             // dãy nhà, tường vàng
    for (var k = 0; k < 8; k++) { R(ctx, 4 - k % 2 + 0, 30 + k % 2, 100, 1, k % 2 ? '#8a3226' : '#a8402f'); }
    R(ctx, 4, 28, 100, 6, '#a8402f'); R(ctx, 4, 28, 100, 1, '#c85a46');            // mái ngói
    for (var c = 0; c < 7; c++) { R(ctx, 12 + c * 13, 40, 6, 8, '#5a4a3a'); R(ctx, 12 + c * 13, 40, 6, 2, '#7a6a52'); }
    R(ctx, 0, 56, BW, 34, '#a08868'); R(ctx, 0, 56, BW, 2, '#bca37e');             // sân
    for (x = 0; x < BW; x += 12) R(ctx, x + 3, 64 + (x % 24 ? 0 : 8), 5, 1, '#8c7658');
    R(ctx, 136, 12, 2, 46, '#d6d6e2'); R(ctx, 135, 57, 4, 2, '#76768d');            // cột cờ
    R(ctx, 138, 12, 14, 9, '#d9473b'); R(ctx, 138, 12, 14, 1, '#ff7a63');           // cờ đỏ sao vàng
    R(ctx, 144, 15, 2, 3, '#ffd23a'); R(ctx, 143, 16, 4, 1, '#ffd23a');
    R(ctx, 112, 50, 4, 7, '#3f7d33'); R(ctx, 110, 46, 8, 5, '#5aa648');            // bụi cây
  } };
  BGS['camp-dorm'] = { name: 'Phòng ngủ trại, rạng sáng (bài 2)', draw: function (ctx) { dorm(ctx, false); } };
  BGS['camp-dorm-night'] = { name: 'Phòng ngủ trại, buổi tối (bài 2)', draw: function (ctx) { dorm(ctx, true); } };
  BGS['camp-class'] = { name: 'Lớp học ở trại (bài 2)', draw: function (ctx) {
    R(ctx, 0, 0, BW, 66, '#c7d3a8'); R(ctx, 0, 58, BW, 8, '#9fb07e');
    R(ctx, 0, 66, BW, 24, '#7a6a52'); for (var x = 0; x < BW; x += 20) R(ctx, x, 66, 1, 24, '#665842');
    R(ctx, 30, 8, 100, 40, '#6b5440'); R(ctx, 32, 10, 96, 36, '#2f5a46'); R(ctx, 32, 10, 96, 2, '#3f7058');   // bảng đen
    R(ctx, 42, 18, 30, 1, '#e8efe0'); R(ctx, 42, 24, 22, 1, '#e8efe0'); R(ctx, 42, 30, 26, 1, '#e8efe0');     // chữ phấn
    for (var i = 0; i < 6; i++) R(ctx, 92 + i * 4, 32 - i * 2, 3, 1, '#ffe9a6');                              // mũi tên
    R(ctx, 112, 20, 6, 1, '#ffe9a6'); R(ctx, 114, 18, 2, 5, '#ffe9a6');
    R(ctx, 34, 48, 92, 2, '#8a6a4e');
    R(ctx, 6, 14, 16, 11, '#d9473b'); R(ctx, 12, 17, 3, 4, '#ffd23a'); R(ctx, 11, 18, 5, 1, '#ffd23a');      // cờ treo tường
    R(ctx, 140, 12, 12, 16, '#f6f1e0'); R(ctx, 142, 15, 8, 1, '#a6a1bc'); R(ctx, 142, 18, 8, 1, '#a6a1bc'); R(ctx, 142, 21, 5, 1, '#a6a1bc');
    [[4, 70], [128, 70]].forEach(function (d) {                                                             // bàn ghế hai bên
      R(ctx, d[0], d[1], 28, 4, '#a8794f'); R(ctx, d[0], d[1], 28, 1, '#c99a6c'); R(ctx, d[0] + 2, d[1] + 4, 2, 10, '#6b4a3a'); R(ctx, d[0] + 24, d[1] + 4, 2, 10, '#6b4a3a');
    });
  } };
  BGS['camp-evening'] = { name: 'Sân trại buổi tối, lều và lửa trại (bài 2)', draw: function (ctx) {
    bands(ctx, 0, 0, BW, 56, ['#1a1446', '#2a2462', '#4a3a7e', '#7a4f86']);
    seededStars(ctx, 30, 32, 23);
    for (var x = 0; x < BW; x++) { var h = 6 + Math.round(5 * Math.sin(x / 18) + 2 * Math.sin(x / 5)); R(ctx, x, 56 - h, 1, h, '#2e2850'); }
    R(ctx, 0, 56, BW, 34, '#3e3a2e'); R(ctx, 0, 56, BW, 2, '#5a5440');
    [[10, 40], [44, 42], [112, 42], [140, 40]].forEach(function (t) {                         // lều
      for (var y = 0; y < 16; y++) R(ctx, t[0] + 10 - Math.floor(y * 0.7), t[1] + y, 1 + Math.floor(y * 1.4), 1, y % 5 ? '#5d6b30' : '#7f8f45');
      R(ctx, t[0] + 9, t[1] + 8, 3, 8, '#2a2418');
    });
    for (var i = 0; i < 9; i++) R(ctx, 72 + i * 2, 76 - (i % 3), 2, 2, '#5a4034');          // củi
    [[78, 70, 4, 6, '#f39a3c'], [80, 66, 3, 6, '#ffd36e'], [76, 72, 3, 4, '#d9473b'], [83, 71, 2, 4, '#f39a3c']].forEach(function (f) { R(ctx, f[0], f[1], f[2], f[3], f[4]); });
    [[74, 60], [86, 58], [80, 54]].forEach(function (p) { R(ctx, p[0], p[1], 1, 1, '#ffd36e'); }); // tàn lửa
  } };
  BGS['ny-campus'] = { name: 'Khuôn viên trường ở ngoại ô New York (bài 2)', draw: function (ctx) {
    bands(ctx, 0, 0, BW, 58, ['#7fc0f2', '#94ccf4', '#aad8f6', '#c4e4f8']);
    [[18, 10], [70, 6], [128, 14]].forEach(function (c) { R(ctx, c[0], c[1] + 2, 18, 4, '#ffffff'); R(ctx, c[0] + 4, c[1], 10, 3, '#ffffff'); R(ctx, c[0] + 2, c[1] + 5, 14, 1, '#d8ecf8'); });
    // thành phố ở xa (ngoại ô nhìn vào): nhà cao tầng xanh xám
    [[4, 30, 6], [11, 36, 5], [17, 24, 7], [25, 32, 5], [31, 28, 6], [38, 38, 5]].forEach(function (b) {
      R(ctx, b[0], b[1], b[2], 58 - b[1], '#8aa0b8'); R(ctx, b[0], b[1], 1, 58 - b[1], '#a8bccf');
      for (var y = b[1] + 2; y < 56; y += 3) R(ctx, b[0] + 2, y, 1, 1, '#c4d4e4');
    });
    R(ctx, 19, 20, 3, 4, '#8aa0b8'); R(ctx, 20, 16, 1, 4, '#8aa0b8');                        // ăng-ten
    // toà nhà gạch đỏ có tháp đồng hồ
    R(ctx, 92, 30, 64, 30, '#b0503a'); R(ctx, 92, 30, 64, 2, '#c86a52');
    for (var c = 0; c < 6; c++) { R(ctx, 97 + c * 10, 36, 5, 8, '#f6f1e0'); R(ctx, 98 + c * 10, 37, 3, 6, '#5a7aa0'); R(ctx, 97 + c * 10, 48, 5, 8, '#f6f1e0'); R(ctx, 98 + c * 10, 49, 3, 6, '#5a7aa0'); }
    R(ctx, 116, 14, 16, 18, '#b0503a'); R(ctx, 116, 14, 16, 1, '#c86a52');                   // tháp
    for (var y = 0; y < 8; y++) R(ctx, 124 - y, 6 + y, 1 + y * 2, 1, '#3f7d6a');             // mái nhọn xanh đồng
    R(ctx, 120, 18, 8, 8, '#f6f1e0'); R(ctx, 123, 19, 1, 4, '#2a1f33'); R(ctx, 123, 22, 3, 1, '#2a1f33');
    R(ctx, 118, 50, 12, 10, '#f6f1e0'); R(ctx, 120, 52, 8, 8, '#6b4a3a');                    // cửa chính
    R(ctx, 0, 58, BW, 32, '#5aa648'); R(ctx, 0, 58, BW, 2, '#7cc466');                      // bãi cỏ
    for (var x = 0; x < BW; x += 6) R(ctx, x + (x % 12 ? 2 : 0), 66 + (x % 18 ? 0 : 10), 1, 2, '#3f7d33');
    for (y = 60; y < 90; y++) { var w = 6 + Math.floor((y - 60) * 0.5); R(ctx, 124 - w / 2, y, w, 1, '#d8c89a'); }   // lối đi
    [[60, 44], [80, 46]].forEach(function (t) { R(ctx, t[0] + 3, t[1] + 8, 2, 8, '#6b4a3a'); R(ctx, t[0], t[1], 8, 9, '#3f7d33'); R(ctx, t[0] + 1, t[1] - 2, 6, 3, '#5aa648'); });
  } };
  BGS['ny-class'] = { name: 'Lớp học tiếng Anh ở trại hè (bài 2)', draw: function (ctx) {
    R(ctx, 0, 0, BW, 66, '#f2e6c8'); R(ctx, 0, 60, BW, 6, '#d6c49a');
    R(ctx, 0, 66, BW, 24, '#9a7a5a'); for (var x = 0; x < BW; x += 20) R(ctx, x, 66, 1, 24, '#86684c');
    R(ctx, 40, 8, 80, 34, '#a6a1bc'); R(ctx, 42, 10, 76, 30, '#ffffff');                     // bảng trắng
    text(ctx, 'HELLO', 70, 16, '#2f63b6');
    R(ctx, 52, 28, 56, 1, '#ef8fb4'); R(ctx, 60, 32, 40, 1, '#43b36b');
    // dây cờ nhiều nước (màu tự chọn, không theo cờ thật)
    for (x = 0; x < BW; x += 2) R(ctx, x, 4 + Math.round(Math.sin(x / 10) * 1.5), 1, 1, '#76768d');
    ['#d9473b', '#4384e3', '#f3c433', '#43b36b', '#ef8fb4', '#f39a3c'].forEach(function (col, i) {
      for (var k = 0; k < 2; k++) { var fx = 6 + i * 13 + k * 80; R(ctx, fx, 5 + Math.round(Math.sin(fx / 10) * 1.5), 4, 4, col); R(ctx, fx + 1, 9 + Math.round(Math.sin(fx / 10) * 1.5), 2, 1, col); }
    });
    R(ctx, 128, 14, 26, 18, '#7fc6f2'); R(ctx, 128, 14, 26, 1, '#a6a1bc');                   // bản đồ thế giới
    [[131, 17, 6, 5], [140, 16, 5, 4], [146, 18, 6, 6], [134, 25, 4, 5]].forEach(function (m) { R(ctx, m[0], m[1], m[2], m[3], '#5aa648'); });
    R(ctx, 6, 20, 20, 30, '#a8794f'); for (var y = 24; y < 48; y += 6) { R(ctx, 8, y, 16, 1, '#6b4a3a'); R(ctx, 9, y - 4, 3, 4, '#d9473b'); R(ctx, 13, y - 3, 2, 3, '#4384e3'); R(ctx, 16, y - 4, 3, 4, '#f3c433'); }
  } };
  BGS['ny-top'] = { name: 'Đỉnh toà nhà cao nhìn xuống thành phố (bài 2)', draw: function (ctx) {
    bands(ctx, 0, 0, BW, 46, ['#5a4a9a', '#8a5aa0', '#d87a8a', '#f6a46c', '#ffd08a']);
    R(ctx, 26, 30, 10, 6, '#fff1c8');
    // thành phố bên dưới: nhiều nhà cao tầng, đèn cửa sổ
    var s = 31;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var x = -2; x < BW; ) {
      var w = 5 + Math.floor(rnd() * 7), top = 40 + Math.floor(rnd() * 18), col = rnd() > 0.5 ? '#4a4670' : '#3a3660';
      R(ctx, x, top, w, 76 - top, col); R(ctx, x, top, 1, 76 - top, '#5e5a88');
      for (var y = top + 2; y < 74; y += 3) for (var wx = x + 2; wx < x + w - 1; wx += 2) if (rnd() > 0.45) R(ctx, wx, y, 1, 1, '#ffd36e');
      x += w + 1;
    }
    R(ctx, 104, 26, 10, 50, '#3a3660'); R(ctx, 106, 20, 6, 6, '#3a3660'); R(ctx, 108, 12, 2, 8, '#76768d');   // một toà tháp có chóp
    for (y = 30; y < 74; y += 4) R(ctx, 106, y, 6, 1, '#ffd36e');
    R(ctx, 0, 70, BW, 6, '#2e2a50');                                                           // sương mờ xa
    R(ctx, 0, 76, BW, 14, '#8a8aa6'); R(ctx, 0, 76, BW, 1, '#b4b4cc');                        // sàn ngắm cảnh
    R(ctx, 0, 62, BW, 2, '#d6d6e2'); for (x = 2; x < BW; x += 8) R(ctx, x, 62, 1, 14, '#a3a3b8');   // lan can
  } };

  function bg(file) {
    var id = String(file).replace(/\.png$/, '');
    var d = BGS[id];
    if (!d) return null;
    var c = document.createElement('canvas');
    c.width = BW; c.height = BH;
    d.draw(c.getContext('2d'));
    return c;
  }

  // Ghép một cảnh: nền + ảnh nhân vật đặt giữa, chân chạm sàn.
  function scene(bgFile, charFile, frame) {
    var b = bg(bgFile);
    if (!b) return null;
    var ch = charFile ? char(charFile, frame) : null;
    var floor = (BGS[String(bgFile).replace(/\.png$/, '')].floor) || BH - 6;
    if (ch) b.getContext('2d').drawImage(ch, Math.round((BW - ch.width) / 2), floor - CH); // chân nhân vật chạm sàn
    return b;
  }

  // Nhân vật tự chọn (màn Intro bài 3: thành viên gia đình). o: như chibi(); màu lấy theo tên trong P.
  function make(o, frame) {
    var q = {}, k;
    for (k in o) q[k] = (typeof o[k] === 'string' && P[o[k]]) ? P[o[k]] : o[k];
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    chibi(ext(q, { shakeFrame: frame ? 1 : 0 })).render(c.getContext('2d'), 0, 0);
    return c;
  }

  window.PixelArt = {
    size: { sprite: [W, H], char: CH, bg: [BW, BH] },
    sprites: SPRITES, chars: CHARS, bgs: BGS,
    sprite: sprite, char: char, bg: bg, scene: scene, palette: P, make: make
  };
})();
