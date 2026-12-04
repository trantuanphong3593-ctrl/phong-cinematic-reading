/* =====================================================================
   TRANH RETRO 16-BIT 320x180 cho phần truyện (vẽ bằng mã, có chuyển động).
   - Nền: mỗi tên file "bg" trong lesson.json có một hàm vẽ theo thời gian t.
   - Nhân vật: lấy từ js/pixel-art.js (PixelArt.char / PixelArt.sprite), vẽ 1:1.
   Dùng: RetroArt.has('camp-dawn.png'); RetroArt.render(ctx, scene, t, state).
   Thêm nền mới: thêm một mục vào BG ở cuối tệp (draw, floor, music).
   ===================================================================== */
(function () {
'use strict';
const FONT5x7 = {"A":[14,17,17,31,17,17,17],"B":[30,17,17,30,17,17,30],"C":[14,17,16,16,16,17,14],"D":[30,17,17,17,17,17,30],"E":[31,16,16,30,16,16,31],"F":[31,16,16,30,16,16,16],"G":[14,17,16,23,17,17,15],"H":[17,17,17,31,17,17,17],"I":[14,4,4,4,4,4,14],"J":[7,2,2,2,2,18,12],"K":[17,18,20,24,20,18,17],"L":[16,16,16,16,16,16,31],"M":[17,27,21,21,17,17,17],"N":[17,17,25,21,19,17,17],"O":[14,17,17,17,17,17,14],"P":[30,17,17,30,16,16,16],"Q":[14,17,17,17,21,18,13],"R":[30,17,17,30,20,18,17],"S":[15,16,16,14,1,1,30],"T":[31,4,4,4,4,4,4],"U":[17,17,17,17,17,17,14],"V":[17,17,17,17,17,10,4],"W":[17,17,17,21,21,21,10],"X":[17,17,10,4,10,17,17],"Y":[17,17,10,4,4,4,4],"Z":[31,1,2,4,8,16,31],"0":[14,17,19,21,25,17,14],"1":[4,12,4,4,4,4,14],"2":[14,17,1,2,4,8,31],"3":[31,2,4,2,1,17,14],"4":[2,6,10,18,31,2,2],"5":[31,16,30,1,1,17,14],"6":[6,8,16,30,17,17,14],"7":[31,1,2,4,8,8,8],"8":[14,17,17,14,17,17,14],"9":[14,17,17,15,1,2,12],"!":[4,4,4,4,4,0,4],"?":[14,17,1,2,4,0,4],".":[0,0,0,0,0,12,12],",":[0,0,0,0,12,4,8],"'":[4,4,8,0,0,0,0],":":[0,12,12,0,12,12,0],"-":[0,0,0,31,0,0,0],"/":[1,2,2,4,8,8,16],"·":[0,0,0,12,12,0,0],"&":[12,18,20,8,21,18,13]," ":[0,0,0,0,0,0,0],">":[8,4,2,1,2,4,8],"<":[2,4,8,16,8,4,2],"\"":[10,10,0,0,0,0,0]};
const W = 320, H = 180, FLOOR = 128;
const INK = '#1b1533', EYE = '#2a1f33', MOUTH = '#8c3a3a', BLUSH = '#f6a0a8';

function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function mix(a, b, t) { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2)).join(''); }
function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
// Dải màu chuyển bằng chấm xen kẽ (dither) ở chỗ giáp nhau.
function bands(c, x, y, w, h, cols) {
  const bh = h / cols.length;
  cols.forEach((col, i) => {
    const y0 = Math.round(y + i * bh), y1 = Math.round(y + (i + 1) * bh);
    R(c, x, y0, w, y1 - y0, col);
    if (cols[i + 1]) for (let xx = x; xx < x + w; xx++) { if ((xx + i) % 2 === 0) R(c, xx, y1 - 1, 1, 1, cols[i + 1]); if ((xx + i) % 4 === 0) R(c, xx, y1 - 2, 1, 1, cols[i + 1]); }
  });
}
function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

/* ---------- Chữ pixel 5x7 ---------- */
function textW(s, sc = 1) { return s.length * 6 * sc - sc; }
function drawText(c, s, x, y, col, sc = 1, shadow) {
  if (shadow) drawText(c, s, x + sc, y + sc, shadow, sc);
  c.fillStyle = col;
  [...s.toUpperCase()].forEach((ch, i) => {
    const g = FONT5x7[ch] || FONT5x7[' '];
    for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g[r] & (16 >> b)) c.fillRect(Math.round(x + (i * 6 + b) * sc), Math.round(y + r * sc), sc, sc);
  });
}
function drawTextC(c, s, cx, y, col, sc = 1, shadow) { drawText(c, s, Math.round(cx - textW(s, sc) / 2), y, col, sc, shadow); }
/* ---------- Đồ vật nhỏ ---------- */
function heart(c, x, y, col) { col = col || '#ff7a8a'; R(c, x, y + 1, 2, 2, col); R(c, x + 3, y + 1, 2, 2, col); R(c, x + 1, y, 1, 1, col); R(c, x + 3, y, 1, 1, col); R(c, x, y + 2, 5, 1, col); R(c, x + 1, y + 3, 3, 1, col); R(c, x + 2, y + 4, 1, 1, col); R(c, x, y + 1, 1, 1, '#ffd0d6'); }
function envelope(c, x, y, open) {
  R(c, x - 1, y - 1, 18, 13, '#4a3a5a'); R(c, x, y, 16, 11, '#fff6dc'); R(c, x, y + 9, 16, 2, '#e9ddb8');
  if (!open) { for (let i = 0; i < 8; i++) { R(c, x + i, y + i * 0.7, 1, 1, '#c9b88a'); R(c, x + 15 - i, y + i * 0.7, 1, 1, '#c9b88a'); } R(c, x + 7, y + 5, 2, 2, '#d9473b'); }
  else { for (let i = 0; i < 8; i++) { R(c, x + i, y - i * 0.7, 1, 1, '#c9b88a'); R(c, x + 15 - i, y - i * 0.7, 1, 1, '#c9b88a'); } R(c, x + 3, y - 6, 10, 9, '#ffffff'); for (let l = 0; l < 3; l++) R(c, x + 5, y - 4 + l * 2, 6 - (l === 2 ? 2 : 0), 1, '#9aa0c0'); }
}
function zzz(c, x, y, t) {
  [[0, 0, 5], [6, -6, 4], [11, -11, 3]].forEach((z, i) => {
    if (((t * 1.5 + i * 0.33) % 1) > 0.85) return;
    const zx = x + z[0], zy = y + z[1] - ((t * 4) % 3), n = z[2];
    R(c, zx, zy, n, 1, '#ffffff'); R(c, zx, zy + n - 1, n, 1, '#ffffff');
    for (let k = 1; k < n - 1; k++) R(c, zx + n - 1 - k, zy + k, 1, 1, '#ffffff');
  });
}
function bubble(c, x, y, txt) {   // bong bóng thoại có chữ pixel
  const w = textW(txt) + 8;
  R(c, x - 1, y, w + 2, 13, '#2a1f33'); R(c, x, y - 1, w, 15, '#2a1f33');
  R(c, x, y, w, 13, '#ffffff'); R(c, x + 6, y + 13, 3, 2, '#ffffff'); R(c, x + 6, y + 15, 2, 1, '#2a1f33'); R(c, x + 5, y + 13, 1, 2, '#2a1f33'); R(c, x + 9, y + 13, 1, 2, '#2a1f33');
  drawText(c, txt, x + 4, y + 3, '#2a1f33');
}
function star4(c, x, y, col) { R(c, x, y - 2, 1, 5, col); R(c, x - 2, y, 5, 1, col); }

/* ---------- Nền 320x180 (mỗi hàm vẽ theo thời gian t để có chuyển động) ---------- */
function mountains(c, base, amp, freq, col, seed) {
  for (let x = 0; x < W; x++) { const h = amp + Math.round(amp * 0.8 * Math.sin(x / freq + seed) + amp * 0.35 * Math.sin(x / (freq * 0.31) + seed * 2)); R(c, x, base - h, 1, h, col); }
}
function cloud(c, x, y, s, col, sh) {
  R(c, x + 4 * s, y, 10 * s, 3 * s, col); R(c, x, y + 3 * s, 20 * s, 4 * s, col); R(c, x + 12 * s, y - 2 * s, 7 * s, 3 * s, col);
  R(c, x + 1 * s, y + 7 * s, 18 * s, 1 * s, sh);
}
function tiledRoof(c, x, y, w, h, a, b) {
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx += 4) R(c, x + xx + (yy % 2 ? 2 : 0), y + yy, 3, 1, yy % 3 === 2 ? b : a);
}
function flag(c, x, y, t) {   // cờ đỏ sao vàng bay theo gió
  R(c, x - 1, y - 2, 2, 72, '#d6d6e2'); R(c, x - 1, y - 4, 2, 2, '#ffd36e'); R(c, x - 3, y + 68, 6, 3, '#76768d');
  for (let i = 0; i < 26; i++) {
    const off = Math.round(Math.sin(t * 5 - i * 0.35) * 1.6 * (i / 26));
    R(c, x + 1 + i, y + off, 1, 17, i < 2 ? '#a83229' : (i % 6 === 0 ? '#c23a30' : '#d9473b'));
    if (i >= 10 && i <= 15) {
      const sy = y + off + 5, k = i - 12.5;
      const span = Math.max(0, 3.5 - Math.abs(k) * 0.9);
      R(c, x + 1 + i, sy + 3.5 - span, 1, span * 2 + 1, '#ffd23a');
    }
  }
}
function campfire(c, x, y, t) {
  for (let i = 0; i < 5; i++) { R(c, x - 12 + i * 5, y - 2 + (i % 2), 6, 3, '#5a4034'); R(c, x - 12 + i * 5, y - 2 + (i % 2), 6, 1, '#7a5a4a'); }
  const f = Math.floor(t * 10) % 3;
  [[-6, 7, 9, '#d9473b'], [-4, 12 + f, 8, '#f39a3c'], [-2, 16 - f, 5, '#ffd36e'], [1, 10 + f, 4, '#f39a3c']].forEach(p => R(c, x + p[0], y - 2 - p[1], p[2], p[1], p[3]));
  for (let i = 0; i < 6; i++) { const ph = (t * 0.7 + i / 6) % 1; R(c, x - 4 + Math.sin(i * 7 + t * 3) * 6, y - 18 - ph * 30, 1, 1, ph < 0.6 ? '#ffd36e' : '#f39a3c'); }
  for (let r = 0; r < 3; r++) for (let a = 0; a < 40; a++) { const ang = a / 40 * Math.PI * 2, d = 26 + r * 9; if ((a + r) % 2) R(c, x + Math.cos(ang) * d, y - 6 + Math.sin(ang) * d * 0.35, 1, 1, 'rgba(255,170,80,' + (0.25 - r * 0.07) + ')'); }
}

function bgTitle(c, t) {
  bands(c, 0, 0, W, 112, ['#0f0c2e', '#16124a', '#241c5c', '#3a2a72', '#6a3c7e', '#b0607a', '#f09a6a']);
  const r = rng(5); for (let i = 0; i < 70; i++) { const x = r() * W | 0, y = r() * 70 | 0; if ((Math.sin(t * 3 + i) + 1) > 0.4) R(c, x, y, 1, 1, i % 5 ? '#c9c4ff' : '#fff6c8'); }
  mountains(c, 112, 16, 34, '#3a2f62', 1); mountains(c, 118, 10, 20, '#2a2450', 4);
  // trại bên trái, thành phố bên phải
  R(c, 14, 98, 96, 22, '#3d2f3a'); tiledRoof(c, 10, 92, 104, 6, '#5a2f2e', '#4a2626');
  for (let i = 0; i < 7; i++) R(c, 20 + i * 13, 104, 6, 7, (i + Math.floor(t)) % 3 ? '#ffd36e' : '#5a4a3a');
  const rr = rng(9); let x = 200; while (x < W) { const w = 8 + rr() * 10 | 0, top = 70 + rr() * 34 | 0; R(c, x, top, w, 120 - top, '#2a2450'); for (let y = top + 3; y < 116; y += 4) for (let wx = x + 2; wx < x + w - 1; wx += 3) if (rr() > 0.5) R(c, wx, y, 1, 2, '#ffd36e'); x += w + 2; }
  R(c, 0, 118, W, 62, '#1c1736'); for (let i = 0; i < W; i += 7) R(c, i, 122 + (i % 3) * 6, 3, 1, '#2a2450');
}
function bgCampDawn(c, t) {
  bands(c, 0, 0, W, 104, ['#2a2a62', '#3e3172', '#5a3f7e', '#8a4f84', '#b8627e', '#e8866a', '#ffb07a', '#ffd08a']);
  R(c, 228, 92, 26, 12, '#ffe4a3'); R(c, 232, 88, 18, 4, '#ffe4a3'); R(c, 236, 86, 10, 2, '#fff1c8');
  cloud(c, (40 + t * 4) % (W + 60) - 40, 22, 1, '#f6c0b0', '#d98f8a'); cloud(c, (180 + t * 2.5) % (W + 60) - 40, 40, 1, '#ffd2b8', '#e8a090');
  mountains(c, 104, 20, 44, '#6a4f86', 0.5); mountains(c, 108, 12, 26, '#4a3f6e', 2.2);
  // dãy nhà doanh trại: tường vàng, mái ngói đỏ
  R(c, 12, 70, 190, 44, '#e8c97a'); R(c, 12, 70, 190, 3, '#f6dc96'); R(c, 12, 110, 190, 4, '#c9a85e');
  tiledRoof(c, 6, 58, 202, 12, '#a8402f', '#8a3226'); R(c, 6, 58, 202, 1, '#c85a46');
  for (let i = 0; i < 9; i++) { const wx = 22 + i * 20; R(c, wx, 80, 11, 15, '#6b5440'); R(c, wx + 1, 81, 9, 13, '#5a7aa0'); R(c, wx + 1, 81, 9, 3, '#8ab0d8'); R(c, wx + 5, 81, 1, 13, '#6b5440'); }
  R(c, 98, 92, 18, 22, '#6b4a3a'); R(c, 100, 94, 14, 20, '#7a5a42'); R(c, 106, 100, 2, 2, '#ffd36e');
  // sân
  R(c, 0, 112, W, 68, '#a08868'); R(c, 0, 112, W, 2, '#bca37e');
  const r = rng(3); for (let i = 0; i < 90; i++) R(c, r() * W, 116 + r() * 60, 2 + r() * 3, 1, '#8c7658');
  for (let x = 0; x < W; x += 16) R(c, x, 140, 8, 1, '#c8b08a');
  flag(c, 262, 30, t);
  [[224, 102], [292, 100]].forEach(b => { R(c, b[0], b[1], 12, 12, '#3f7d33'); R(c, b[0] + 2, b[1] - 3, 8, 4, '#5aa648'); R(c, b[0] + 1, b[1] + 1, 3, 2, '#7cc466'); });
}
function bgDorm(c, t, night, ring) {
  R(c, 0, 0, W, 116, night ? '#56614b' : '#a9bb93');
  for (let x = 0; x < W; x += 14) R(c, x, 0, 1, 116, night ? '#4e5944' : '#9caf87');
  R(c, 0, 108, W, 8, night ? '#3e4636' : '#7a8a66'); R(c, 0, 108, W, 1, night ? '#66725a' : '#b8c8a4');
  R(c, 0, 116, W, 64, night ? '#4a3c32' : '#8a6a4e');
  for (let x = 0; x < W; x += 24) for (let y = 116; y < 180; y += 12) R(c, x + ((y / 12) % 2 ? 12 : 0), y, 1, 12, night ? '#3e322a' : '#755a42');
  for (let y = 128; y < 180; y += 12) R(c, 0, y, W, 1, night ? '#3e322a' : '#755a42');
  // cửa sổ
  R(c, 220, 22, 64, 48, '#5a4a3a');
  if (night) { bands(c, 223, 25, 58, 42, ['#0f0c2e', '#16124a', '#1f1a4d']); R(c, 266, 31, 6, 6, '#fff3c4'); R(c, 268, 31, 4, 3, '#16124a'); const r = rng(2); for (let i = 0; i < 9; i++) if (Math.sin(t * 2 + i) > -0.3) R(c, 224 + r() * 54, 26 + r() * 38, 1, 1, '#c9c4ff'); }
  else bands(c, 223, 25, 58, 42, ['#3a3a7a', '#7a4f86', '#c8667a', '#f2a46c', '#ffd890']);
  R(c, 251, 25, 3, 42, '#5a4a3a'); R(c, 223, 44, 58, 3, '#5a4a3a'); R(c, 216, 70, 72, 4, '#6b5a48');
  // giường tầng
  [10, 96].forEach(bx => {
    R(c, bx, 26, 3, 100, '#3e4a38'); R(c, bx + 66, 26, 3, 100, '#3e4a38'); R(c, bx, 26, 1, 100, '#5e6a54'); R(c, bx + 66, 26, 1, 100, '#5e6a54');
    [58, 110].forEach(by => {
      R(c, bx + 3, by, 63, 4, '#3e4a38'); R(c, bx + 3, by - 7, 63, 7, '#6f7f4a'); R(c, bx + 3, by - 7, 63, 1, '#93a36a'); R(c, bx + 3, by - 1, 63, 1, '#55633a');
      R(c, bx + 5, by - 12, 15, 5, '#eceaf3'); R(c, bx + 5, by - 12, 15, 1, '#ffffff');
      R(c, bx + 44, by - 10, 18, 3, '#5d6b30');   // chăn gấp vuông
    });
  });
  // tủ đồ
  R(c, 180, 50, 28, 66, '#7a8a66'); R(c, 180, 50, 28, 2, '#9caf87'); R(c, 193, 52, 1, 62, '#5d6b4a'); R(c, 189, 80, 2, 4, '#d6d6e2'); R(c, 196, 80, 2, 4, '#d6d6e2');
  if (night) {
    R(c, 160, 0, 1, 14, '#2c2c2c'); R(c, 153, 14, 15, 5, '#ffd36e'); R(c, 153, 14, 15, 1, '#fff3c4');
    for (let y = 19; y < 108; y += 2) { const hw = 4 + Math.floor((y - 19) * 0.55); for (let x = 160 - hw; x <= 160 + hw; x += 2) R(c, x + (y % 4 ? 1 : 0), y, 1, 1, 'rgba(255,220,120,.16)'); }
  } else {
    const sx = ring ? Math.round(Math.sin(t * 60) * 1.5) : 0;      // đồng hồ báo thức rung
    R(c, 226 + sx, 92, 18, 3, '#6b5a48'); R(c, 230, 95, 2, 13, '#5a4a3a'); R(c, 238, 95, 2, 13, '#5a4a3a');
    R(c, 229 + sx, 78, 13, 13, '#d9473b'); R(c, 231 + sx, 80, 9, 9, '#fff6dc'); R(c, 235 + sx, 81, 1, 4, '#2a1f33'); R(c, 235 + sx, 84, 3, 1, '#2a1f33');
    R(c, 227 + sx, 75, 4, 3, '#ffd36e'); R(c, 240 + sx, 75, 4, 3, '#ffd36e'); R(c, 230 + sx, 91, 2, 1, '#2a1f33'); R(c, 239 + sx, 91, 2, 1, '#2a1f33');
    if (ring && Math.floor(t * 8) % 2) { R(c, 222, 74, 3, 1, '#ffffff'); R(c, 221, 80, 4, 1, '#ffffff'); R(c, 246, 74, 3, 1, '#ffffff'); R(c, 246, 80, 4, 1, '#ffffff'); }
  }
}
function bgCampClass(c, t) {
  R(c, 0, 0, W, 116, '#c7d3a8'); for (let x = 0; x < W; x += 16) R(c, x, 0, 1, 100, '#bccb9c');
  R(c, 0, 100, W, 16, '#9fb07e'); R(c, 0, 100, W, 1, '#b4c48f');
  R(c, 0, 116, W, 64, '#7a6a52'); for (let x = 0; x < W; x += 28) R(c, x, 116, 1, 64, '#665842');
  R(c, 70, 14, 180, 74, '#6b5440'); R(c, 74, 18, 172, 66, '#2f5a46'); R(c, 74, 18, 172, 3, '#3f7058');
  // sơ đồ phấn: lều, mũi tên, chữ
  drawText(c, 'TEAMWORK', 86, 26, '#e8efe0');
  R(c, 86, 40, 50, 1, '#e8efe0'); R(c, 86, 48, 38, 1, '#e8efe0'); R(c, 86, 56, 44, 1, '#e8efe0'); R(c, 86, 64, 30, 1, '#e8efe0');
  for (let i = 0; i < 14; i++) R(c, 170 + i * 4, 70 - i * 3, 3, 1, '#ffe9a6');
  R(c, 222, 26, 8, 1, '#ffe9a6'); R(c, 225, 23, 2, 7, '#ffe9a6');
  for (let y = 0; y < 14; y++) R(c, 200 - y, 40 + y, 1 + y * 2, 1, (y % 4) ? '#9fd4b0' : '#e8efe0');
  R(c, 74, 84, 172, 4, '#8a6a4e'); R(c, 120, 82, 8, 2, '#ffffff'); R(c, 132, 82, 5, 2, '#f3c433');
  flag(c, 30, 14, t);
  R(c, 272, 22, 30, 40, '#f6f1e0'); R(c, 272, 22, 30, 2, '#ddd3b4'); for (let i = 0; i < 5; i++) R(c, 276, 30 + i * 6, 20 - (i % 2) * 6, 1, '#a6a1bc'); R(c, 284, 18, 6, 4, '#d9473b');
  [[6, 140], [252, 140]].forEach(d => { R(c, d[0], d[1], 62, 5, '#a8794f'); R(c, d[0], d[1], 62, 1, '#c99a6c'); R(c, d[0] + 4, d[1] + 5, 3, 30, '#6b4a3a'); R(c, d[0] + 55, d[1] + 5, 3, 30, '#6b4a3a'); });
}
function bgCampEvening(c, t) {
  bands(c, 0, 0, W, 110, ['#120e36', '#1a1446', '#2a2462', '#3e3172', '#5a3f84', '#8a5a8e']);
  const r = rng(23); for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * 66; if (Math.sin(t * 2.5 + i * 1.7) > -0.2) R(c, x, y, 1, 1, i % 6 ? '#c9c4ff' : '#fff6c8'); }
  R(c, 270, 16, 10, 10, '#fff3c4'); R(c, 274, 16, 6, 6, '#120e36');
  mountains(c, 110, 14, 36, '#2e2850', 3);
  R(c, 0, 108, W, 72, '#3e3a2e'); R(c, 0, 108, W, 2, '#5a5440');
  const rr = rng(4); for (let i = 0; i < 60; i++) R(c, rr() * W, 112 + rr() * 64, 2, 1, '#4e4838');
  [[14, 80], [70, 84], [226, 84], [282, 80]].forEach(p => {
    for (let y = 0; y < 30; y++) R(c, p[0] + 16 - Math.floor(y * 0.6), p[1] + y, 1 + Math.floor(y * 1.2), 1, y % 7 ? '#5d6b30' : '#7f8f45');
    R(c, p[0] + 16 - Math.floor(29 * 0.6), p[1] + 29, 1 + Math.floor(29 * 1.2), 1, '#424d22');
    R(c, p[0] + 13, p[1] + 14, 6, 16, '#2a2418'); R(c, p[0] + 16, p[1] - 3, 1, 4, '#8a7a5a');
  });
  campfire(c, 138, 108, t);
}
function bgNyCampus(c, t) {
  bands(c, 0, 0, W, 116, ['#6fb4ee', '#7fc0f2', '#94ccf4', '#aad8f6', '#c4e4f8']);
  cloud(c, (20 + t * 5) % (W + 60) - 40, 16, 1, '#ffffff', '#d8ecf8'); cloud(c, (150 + t * 3) % (W + 60) - 40, 30, 1, '#ffffff', '#d8ecf8'); cloud(c, (260 + t * 4) % (W + 60) - 40, 10, 1, '#ffffff', '#d8ecf8');
  // thành phố New York ở xa (từ ngoại ô nhìn vào)
  const r = rng(12); let x = 4;
  while (x < 96) { const w = 7 + r() * 8 | 0, top = 46 + r() * 40 | 0; R(c, x, top, w, 116 - top, '#8aa0b8'); R(c, x, top, 1, 116 - top, '#a8bccf'); for (let y = top + 3; y < 112; y += 4) for (let wx = x + 2; wx < x + w - 1; wx += 3) R(c, wx, y, 1, 2, '#c4d4e4'); x += w + 1; }
  R(c, 40, 30, 10, 30, '#8aa0b8'); R(c, 42, 24, 6, 6, '#8aa0b8'); R(c, 44, 14, 2, 10, '#8aa0b8'); R(c, 40, 30, 1, 30, '#a8bccf');
  for (let i = 0; i < 3; i++) { const bx = (60 + t * 14 + i * 9) % (W + 20) - 10, by = 52 + Math.sin(t * 2 + i) * 3 + i * 2; R(c, bx, by, 2, 1, '#3a3a50'); R(c, bx + 2, by - 1, 2, 1, '#3a3a50'); }
  // toà nhà gạch đỏ có tháp đồng hồ
  R(c, 184, 60, 132, 56, '#b0503a'); R(c, 184, 60, 132, 3, '#c86a52');
  for (let i = 0; i < 9; i++) { const wx = 192 + i * 14; [70, 90].forEach(wy => { R(c, wx, wy, 8, 14, '#f6f1e0'); R(c, wx + 1, wy + 1, 6, 12, '#5a7aa0'); R(c, wx + 1, wy + 1, 6, 3, '#8ab0d8'); R(c, wx + 4, wy + 1, 1, 12, '#f6f1e0'); }); }
  R(c, 232, 26, 36, 36, '#b0503a'); R(c, 232, 26, 36, 2, '#c86a52');
  for (let y = 0; y < 16; y++) R(c, 250 - y, 10 + y, 1 + y * 2, 1, y % 4 === 3 ? '#2f6b5a' : '#3f7d6a');
  R(c, 240, 32, 20, 20, '#f6f1e0'); R(c, 241, 33, 18, 18, '#fff9ea');
  const ang = t * 0.5; R(c, 249, 42, 2, 2, '#2a1f33'); for (let k = 0; k < 7; k++) R(c, 250 + Math.cos(ang) * k, 42 + Math.sin(ang) * k, 1, 1, '#2a1f33'); for (let k = 0; k < 5; k++) R(c, 250, 42 - k, 1, 1, '#2a1f33');
  R(c, 236, 96, 28, 20, '#f6f1e0'); R(c, 240, 100, 20, 16, '#6b4a3a'); R(c, 249, 100, 2, 16, '#5a3a2a');
  // bãi cỏ, lối đi, cây
  R(c, 0, 114, W, 66, '#5aa648'); R(c, 0, 114, W, 2, '#7cc466');
  for (let y = 118; y < 180; y += 8) for (let xx = (y % 16 ? 0 : 4); xx < W; xx += 8) R(c, xx, y, 1, 2, '#4a9a3c');
  for (let y = 116; y < 180; y++) { const w = 24 + (y - 116) * 0.9; R(c, 250 - w / 2, y, w, 1, '#d8c89a'); if (y % 6 === 0) R(c, 250 - w / 2, y, w, 1, '#ccbb8a'); }
  [[118, 74], [160, 80]].forEach(p => { R(c, p[0] + 7, p[1] + 20, 4, 22, '#6b4a3a'); R(c, p[0], p[1], 18, 22, '#3f7d33'); R(c, p[0] + 2, p[1] - 4, 14, 6, '#5aa648'); R(c, p[0] + 3, p[1] + 2, 5, 3, '#7cc466'); });
  R(c, 196, 120, 22, 3, '#8a5a3a'); R(c, 198, 123, 2, 6, '#5a3a2a'); R(c, 214, 123, 2, 6, '#5a3a2a'); R(c, 196, 116, 22, 2, '#a8794f');
}
function bgNyClass(c, t) {
  R(c, 0, 0, W, 116, '#f2e6c8'); R(c, 0, 104, W, 12, '#d6c49a'); R(c, 0, 104, W, 1, '#e8d8b0');
  R(c, 0, 116, W, 64, '#9a7a5a'); for (let x = 0; x < W; x += 30) R(c, x, 116, 1, 64, '#86684c'); for (let y = 128; y < 180; y += 14) R(c, 0, y, W, 1, '#86684c');
  R(c, 84, 18, 152, 66, '#a6a1bc'); R(c, 88, 22, 144, 58, '#ffffff'); R(c, 88, 76, 144, 4, '#eceaf3');
  drawTextC(c, 'HELLO!', 160, 32, '#2f63b6', 2);
  drawTextC(c, 'NICE TO MEET YOU', 160, 56, '#d9473b'); R(c, 108, 68, 104, 1, '#43b36b');
  R(c, 120, 82, 10, 2, '#43b36b'); R(c, 134, 82, 10, 2, '#d9473b');
  for (let x = 0; x < W; x += 2) R(c, x, 6 + Math.round(Math.sin(x / 14) * 2), 1, 1, '#76768d');
  ['#d9473b', '#4384e3', '#f3c433', '#43b36b', '#ef8fb4', '#f39a3c'].forEach((col, i) => { for (let k = 0; k < 4; k++) { const fx = 8 + i * 13 + k * 80, fy = 7 + Math.round(Math.sin(fx / 14) * 2); R(c, fx, fy, 6, 5, col); R(c, fx + 1, fy + 5, 4, 1, col); R(c, fx + 2, fy + 6, 2, 1, col); } });
  R(c, 252, 24, 54, 36, '#7fc6f2'); R(c, 252, 24, 54, 2, '#a6a1bc'); [[258, 30, 10, 9], [272, 28, 9, 8], [284, 32, 14, 12], [262, 44, 6, 10], [288, 48, 8, 6]].forEach(m => R(c, m[0], m[1], m[2], m[3], '#5aa648'));
  R(c, 14, 30, 50, 74, '#a8794f'); for (let y = 44; y < 104; y += 15) { R(c, 16, y, 46, 2, '#6b4a3a'); ['#d9473b', '#4384e3', '#f3c433', '#43b36b', '#ef8fb4'].forEach((col, i) => R(c, 19 + i * 8, y - 11 + (i % 2), 6, 11 - (i % 2), col)); }
  R(c, 250, 70, 60, 34, '#cfe8f8'); R(c, 250, 70, 60, 2, '#a6a1bc'); R(c, 279, 70, 2, 34, '#a6a1bc'); cloud(c, 254 + (t * 3) % 40, 78, 1, '#ffffff', '#e8f4fc');
}
function bgNyTop(c, t) {
  bands(c, 0, 0, W, 96, ['#4a3a8a', '#6a4a9a', '#9a5aa0', '#d87a8a', '#f2946c', '#ffb87a', '#ffd690']);
  R(c, 50, 64, 22, 16, '#fff1c8'); R(c, 46, 68, 30, 8, '#fff1c8'); R(c, 52, 62, 18, 2, '#ffe4a3');
  cloud(c, (100 + t * 3) % (W + 60) - 40, 24, 1, '#f8b4a8', '#d88a90');
  const layer = (seed, base, minH, maxH, col, edge, win, dense) => {
    const r = rng(seed); let x = -4;
    while (x < W) { const w = 8 + r() * 14 | 0, top = base - (minH + r() * (maxH - minH)) | 0; R(c, x, top, w, 160 - top, col); R(c, x, top, 1, 160 - top, edge);
      for (let y = top + 3; y < 152; y += 4) for (let wx = x + 2; wx < x + w - 1; wx += 3) { const on = r() > dense; if (on && Math.sin(t * 0.8 + wx * 3.1 + y) > -0.85) R(c, wx, y, 1, 2, win); }
      x += w + 1; }
  };
  layer(7, 110, 10, 40, '#6a5a9a', '#7a6aaa', '#ffe0a0', 0.75);
  layer(31, 130, 14, 50, '#4a4670', '#5e5a88', '#ffd36e', 0.5);
  R(c, 196, 46, 24, 104, '#3a3660'); R(c, 200, 34, 16, 12, '#3a3660'); R(c, 204, 24, 8, 10, '#3a3660'); R(c, 207, 8, 2, 16, '#a3a3b8'); R(c, 196, 46, 1, 104, '#5e5a88');
  for (let y = 52; y < 148; y += 5) R(c, 199, y, 18, 1, Math.sin(t * 2 + y) > 0 ? '#ffd36e' : '#c9a24a');
  if (Math.floor(t * 2) % 2) R(c, 207, 7, 2, 2, '#ff6a5a');
  layer(55, 150, 6, 22, '#2e2a50', '#3e3a64', '#ffcf5a', 0.55);
  for (let i = 0; i < 4; i++) { const bx = (W - (t * 18 + i * 40) % (W + 40)), by = 40 + i * 6 + Math.sin(t * 3 + i) * 2; R(c, bx, by, 2, 1, '#2a1f33'); R(c, bx - 2, by - 1, 2, 1, '#2a1f33'); R(c, bx + 2, by - 1, 2, 1, '#2a1f33'); }
  // sàn ngắm cảnh và lan can
  R(c, 0, 112, W, 4, '#d6d6e2'); for (let x = 2; x < W; x += 10) { R(c, x, 112, 2, 20, '#a3a3b8'); R(c, x, 112, 1, 20, '#c8c8d8'); } R(c, 0, 122, W, 1, '#a3a3b8');
  R(c, 0, 128, W, 52, '#8a8aa6'); R(c, 0, 128, W, 2, '#b4b4cc'); for (let x = 0; x < W; x += 20) R(c, x, 130, 1, 50, '#76768d');
}

/* ---------- Đồ dùng chung cho bài 1 ---------- */
function stars(c, n, maxY, seed, t) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = r() * W | 0, y = r() * maxY | 0; if (Math.sin(t * 2.2 + i * 1.9) > -0.3) R(c, x, y, 1, 1, i % 5 ? '#c9c4ff' : '#fff6c8'); }
}
function moon(c, x, y, sky) { R(c, x, y, 12, 12, '#fff3c4'); R(c, x + 1, y - 1, 10, 1, '#fff3c4'); R(c, x + 5, y - 1, 9, 10, sky); }
function curtain(c, x0, w, h, t, sway) {          // màn nhung đỏ có nếp gấp, lay nhẹ
  for (let x = 0; x < w; x += 8) {
    const off = sway ? Math.round(Math.sin(t * 1.4 + x * 0.2) * 1) : 0;
    R(c, x0 + x + off, 0, 8, h, '#8a1f2c'); R(c, x0 + x + off, 0, 3, h, '#b0303c'); R(c, x0 + x + 7 + off, 0, 1, h, '#5a1420');
  }
  R(c, x0, 0, w, 6, '#6a1622'); for (let x = 0; x < w; x += 6) R(c, x0 + x, 6, 3, 2, '#d9a43a');
}
function heads(c, y, step, cols, seed, t, jump) {  // khán giả nhìn từ phía sau: đầu, vai
  const r = rng(seed);
  for (let x = -6; x < W; x += step) {
    const hx = x + (r() * 4 | 0), col = cols[r() * cols.length | 0], ph = r() * 6;
    const dy = jump ? (Math.sin(t * 9 + ph) > 0.2 ? -2 : 0) : (Math.sin(t * 1.2 + ph) > 0.92 ? -1 : 0);
    R(c, hx, y + 8 + dy, 16, 14, col); R(c, hx + 1, y + 8 + dy, 14, 1, mix(col, '#ffffff', 0.15));
    R(c, hx + 4, y + dy, 8, 9, '#241b2e'); R(c, hx + 3, y + 2 + dy, 10, 5, '#241b2e');
    if (jump && Math.sin(t * 9 + ph) > 0.2) { R(c, hx + 1, y - 4 + dy, 2, 6, '#f3bb92'); R(c, hx + 13, y - 4 + dy, 2, 6, '#f3bb92'); }
  }
}
function lightString(c, y0, t, n) {               // dây đèn màu nhấp nháy
  for (let x = 0; x < W; x += 2) R(c, x, y0 + Math.round(Math.sin(x / 18) * 4), 1, 1, '#5a5070');
  const cols = ['#ff7a63', '#ffd36e', '#7fe0b8', '#86b8ff'];
  for (let k = 0; k < (n || 20); k++) { const lx = 6 + k * 16, ly = y0 + 1 + Math.round(Math.sin(lx / 18) * 4), on = (k + Math.floor(t * 3)) % 4 !== 0;
    R(c, lx, ly, 3, 3, on ? cols[k % 4] : mix(cols[k % 4], '#1a1428', 0.6)); if (on) R(c, lx, ly, 1, 1, '#ffffff'); }
}
function tree(c, x, y) { R(c, x + 9, y + 22, 5, 26, '#5a3f30'); R(c, x, y, 24, 26, '#2f6b3a'); R(c, x + 3, y - 5, 18, 7, '#3f8a48'); R(c, x + 4, y + 3, 6, 4, '#5aa648'); R(c, x, y + 22, 24, 4, '#24552e'); }
function note(c, x, y, col) { R(c, x, y + 4, 3, 3, col); R(c, x + 2, y, 1, 5, col); R(c, x + 3, y, 2, 1, col); }

/* ---------- Nền bài 1: "The night I forgot the words" ---------- */
function bgSchoolNight(c, t) {
  bands(c, 0, 0, W, 112, ['#120e36', '#16123a', '#1f1a4d', '#2b2462', '#3a2f72', '#4a3a80']);
  stars(c, 60, 60, 7, t); moon(c, 272, 14, '#16123a');
  cloud(c, (30 + t * 3) % (W + 60) - 40, 30, 1, '#3e3a7a', '#2e2a62');
  // toà nhà trường: tường vàng nhạt, mái đỏ, cửa sổ sáng
  R(c, 40, 56, 240, 60, '#c9b98f'); R(c, 40, 56, 240, 4, '#e6d6a8'); R(c, 40, 112, 240, 4, '#a8986e');
  tiledRoof(c, 34, 46, 252, 10, '#a8402f', '#8a3226'); R(c, 34, 46, 252, 1, '#c85a46');
  for (let rw = 0; rw < 2; rw++) for (let k = 0; k < 12; k++) {
    const wx = 52 + k * 19, wy = 64 + rw * 24, lit = (k * 3 + rw) % 5 !== 0 && !((k + rw) % 7 === 3 && Math.floor(t * 0.7) % 2);
    R(c, wx - 1, wy - 1, 12, 16, '#8a7a58'); R(c, wx, wy, 10, 14, lit ? '#ffe08a' : '#4a4466'); if (lit) R(c, wx, wy, 10, 3, '#fff3c4');
  }
  R(c, 150, 92, 20, 24, '#6b4a3a'); R(c, 152, 94, 16, 22, '#7a5a42'); R(c, 159, 94, 1, 22, '#5a3a2a');
  // băng rôn bay nhẹ giữa hai cột
  [64, 254].forEach(x => { R(c, x, 8, 3, 108, '#6b5a4a'); R(c, x, 8, 1, 108, '#8a7a68'); R(c, x - 1, 6, 5, 3, '#ffd36e'); });
  for (let x = 67; x < 254; x++) { const off = Math.round(Math.sin(t * 3 - x * 0.06) * 1.5); R(c, x, 14 + off, 1, 22, (x % 24 < 2) ? '#c23a30' : '#e8473b'); R(c, x, 14 + off, 1, 2, '#ff7a63'); R(c, x, 34 + off, 1, 2, '#a83229'); }
  drawTextC(c, 'MUSIC FESTIVAL', 160, 22, '#fff3c4', 1, '#8a2a24');
  note(c, 82, 20, '#ffd36e'); note(c, 232, 20, '#7fe0b8');
  // sân
  R(c, 0, 116, W, 64, '#3d3a55'); R(c, 0, 116, W, 2, '#5b5878');
  for (let y = 124; y < 180; y += 10) for (let x = (y % 20 ? 0 : 10); x < W; x += 20) R(c, x, y, 12, 1, '#4a4766');
  tree(c, 8, 74); tree(c, 290, 78);
  lightString(c, 42, t, 20);
}
function bgLivingRoom(c, t) {
  bands(c, 0, 0, W, 124, ['#f2d9b0', '#ecd2a6', '#e6cb9c', '#e0c494']);
  for (let x = 0; x < W; x += 24) R(c, x, 0, 1, 118, '#e2c494');
  R(c, 0, 118, W, 6, '#a8794f'); R(c, 0, 118, W, 1, '#c99a6c');
  R(c, 0, 124, W, 56, '#c08a5a'); for (let x = 0; x < W; x += 40) R(c, x + ((x / 40) % 2 ? 20 : 0), 124, 1, 56, '#a8794f');
  for (let y = 136; y < 180; y += 14) R(c, 0, y, W, 1, '#a8794f');
  // cửa sổ trời đêm
  R(c, 22, 20, 80, 62, '#7a5a3f'); bands(c, 26, 24, 72, 54, ['#1f1a4d', '#2c3a7a', '#3a4c96']);
  const r = rng(3); for (let i = 0; i < 12; i++) { const x = 27 + r() * 70, y = 25 + r() * 50; if (Math.sin(t * 2 + i) > -0.2) R(c, x, y, 1, 1, '#fff3c4'); }
  moon(c, 78, 30, '#24205a');
  R(c, 61, 24, 3, 54, '#7a5a3f'); R(c, 26, 49, 72, 3, '#7a5a3f'); R(c, 18, 82, 88, 5, '#8a6a4e');
  R(c, 14, 16, 8, 72, '#d96a5a'); R(c, 102, 16, 8, 72, '#d96a5a'); R(c, 14, 16, 2, 72, '#f08a7a'); R(c, 102, 16, 2, 72, '#f08a7a');
  // đèn cây có quầng sáng
  R(c, 132, 50, 3, 70, '#5a4034'); R(c, 126, 118, 15, 3, '#5a4034');
  R(c, 122, 34, 24, 16, '#ffe08a'); R(c, 122, 34, 24, 3, '#fff3c4'); R(c, 124, 50, 20, 2, '#d9b860');
  const glow = 0.12 + Math.sin(t * 2) * 0.02;
  for (let rr = 0; rr < 3; rr++) for (let a = 0; a < 48; a++) { const ang = a / 48 * Math.PI * 2, d = 22 + rr * 8; if ((a + rr) % 2) R(c, 134 + Math.cos(ang) * d, 42 + Math.sin(ang) * d * 0.8, 1, 1, 'rgba(255,220,120,' + (glow - rr * 0.03) + ')'); }
  // ghế sofa
  R(c, 196, 80, 104, 34, '#6f8f6a'); R(c, 196, 80, 104, 4, '#8fb08a'); R(c, 188, 92, 14, 28, '#5a7656'); R(c, 294, 92, 14, 28, '#5a7656');
  R(c, 200, 100, 96, 14, '#7f9f7a'); R(c, 248, 100, 1, 14, '#5a7656'); R(c, 204, 120, 5, 6, '#5a4034'); R(c, 288, 120, 5, 6, '#5a4034');
  R(c, 212, 88, 14, 12, '#f3c433'); R(c, 270, 88, 14, 12, '#ef8fb4');
  // tranh treo và kệ
  R(c, 220, 30, 40, 30, '#ffffff'); R(c, 223, 33, 34, 24, '#7fc6f2'); R(c, 223, 47, 34, 10, '#5aa648'); R(c, 246, 37, 6, 6, '#fff3c4');
  R(c, 160, 26, 30, 3, '#8a6a4e'); ['#d9473b', '#4384e3', '#43b36b', '#f3c433'].forEach((col, i) => R(c, 162 + i * 6, 14 + (i % 2) * 2, 5, 12 - (i % 2) * 2, col));
}
function bgBackstage(c, t) {
  R(c, 0, 0, W, H, '#1a1428');
  R(c, 44, 0, 100, 140, '#241c36'); for (let y = 0; y < 140; y += 12) R(c, 44, y, 100, 1, '#2c2342');
  curtain(c, 0, 44, 140, t, true);
  // khe màn sáng ở giữa, bụi bay trong vệt sáng
  R(c, 144, 0, 64, 140, '#2a2140');
  const fl = Math.sin(t * 7) > 0.85 ? 1 : 0;
  R(c, 170, 0, 10, 140, fl ? '#fff6d0' : '#fff0b8'); R(c, 166, 0, 4, 140, '#d9c27a'); R(c, 180, 0, 4, 140, '#d9c27a');
  for (let y = 140; y < 172; y++) { const hw = 7 + (y - 140) * 1.2; R(c, 175 - hw, y, hw * 2, 1, 'rgba(255,240,184,.18)'); }
  for (let i = 0; i < 10; i++) { const ph = (t * 0.15 + i / 10) % 1; R(c, 168 + Math.sin(i * 3 + t) * 7, 136 - ph * 130, 1, 1, '#fff6d0'); }
  curtain(c, 208, 112, 140, t + 2, true);
  // áp phích chương trình trên tường
  R(c, 56, 52, 44, 56, '#f6f1e0'); R(c, 56, 52, 44, 2, '#ffffff'); R(c, 58, 104, 40, 4, '#ddd3b4');
  R(c, 60, 58, 36, 20, '#3a2f72'); note(c, 66, 62, '#ffd36e'); note(c, 80, 64, '#7fe0b8'); star4(c, 90, 62, '#ffffff');
  drawTextC(c, 'SHOW', 78, 82, '#d9473b'); drawTextC(c, '7 PM', 78, 92, '#2a1f33');
  R(c, 76, 49, 4, 4, '#d9473b');
  // sàn gỗ, thùng loa, dây cáp
  R(c, 0, 140, W, 40, '#3a2a22'); R(c, 0, 140, W, 2, '#5a4034'); for (let x = 0; x < W; x += 30) R(c, x, 142, 1, 38, '#2e221c');
  [[14, 112], [278, 118]].forEach(b => { R(c, b[0], b[1], 26, 28, '#4a4466'); R(c, b[0], b[1], 26, 2, '#6b6590'); R(c, b[0] + 7, b[1] + 6, 12, 12, '#2a2440'); R(c, b[0] + 10, b[1] + 9, 6, 6, '#3a3456'); R(c, b[0] + 11, b[1] + 21, 4, 4, '#2a2440'); });
  for (let x = 40; x < 280; x++) R(c, x, 168 + Math.round(Math.sin(x / 22) * 2), 1, 1, '#1a1210');
  R(c, 112, 118, 8, 22, '#5a4034'); R(c, 108, 116, 16, 3, '#7a5a42');   // ghế đẩu
}
function bgStageHall(c, t, st, s) {
  bands(c, 0, 0, W, 108, ['#0e0b1e', '#120e22', '#181230', '#1f183c']);
  // phông nền sân khấu có sao
  const r = rng(13); for (let i = 0; i < 30; i++) { const x = 50 + r() * 220, y = 10 + r() * 80; if (Math.sin(t * 2 + i) > 0) star4(c, x, y, '#3e3470'); }
  // cột đèn sân khấu từ trên chiếu xuống giữa
  const sway = Math.round(Math.sin(t * 0.8) * 3);
  for (let y = 0; y < 108; y++) { const hw = 10 + Math.floor(y * 0.32); for (let x = 160 + sway - hw; x < 160 + sway + hw; x++) if ((x + y) % 2 === 0) R(c, x, y, 1, 1, 'rgba(255,243,196,.10)'); }
  R(c, 150 + sway, 0, 20, 4, '#fff3c4');
  curtain(c, 0, 40, 108, t, false); curtain(c, 280, 40, 108, t + 1, false);
  R(c, 40, 0, 240, 8, '#6a1622'); for (let x = 40; x < 280; x += 6) R(c, x, 8, 3, 2, '#d9a43a');
  // sàn sân khấu
  R(c, 0, 108, W, 12, '#8a5a3a'); R(c, 0, 108, W, 2, '#b07a52'); for (let x = 0; x < W; x += 24) R(c, x, 110, 1, 10, '#6b4430');
  for (let x = 10; x < W; x += 20) R(c, x, 118, 6, 2, Math.floor(t * 2 + x) % 3 ? '#ffd36e' : '#c9a24a');
  R(c, 158, 86, 2, 24, '#76768d'); R(c, 154, 108, 10, 2, '#76768d'); R(c, 156, 82, 6, 5, '#3a3456');   // chân micro
  // khán giả (hơn 300 người): nhiều hàng đầu và vai
  R(c, 0, 120, W, 60, '#0f0b1c');
  const cheer = s && /lan-sing/.test(s.char || '');
  heads(c, 126, 18, ['#3a3456', '#46406a', '#2f2a48'], 11, t, cheer);
  heads(c, 142, 19, ['#2f2a48', '#3a3456', '#4a3a60'], 5, t, cheer);
  heads(c, 158, 18, ['#2a2440', '#352f50'], 17, t, cheer);
}
function bgFrontRow(c, t) {
  bands(c, 0, 0, W, 104, ['#14102a', '#181230', '#1f183c', '#272048']);
  for (let i = 0; i < 6; i++) { const on = Math.sin(t * 1.5 + i) > -0.7; R(c, 18 + i * 54, 8, 22, 3, on ? '#fff3c4' : '#c9b98f'); R(c, 18 + i * 54, 11, 22, 1, '#8a7a58'); }
  heads(c, 52, 20, ['#2f2a48', '#3a3456'], 3, t, false);
  heads(c, 72, 19, ['#2a2440', '#3a3456'], 9, t, false);
  R(c, 0, 104, W, 76, '#2a1f34');
  // hàng ghế đầu: lưng ghế đỏ phía sau các bạn
  for (let x = 20; x < W; x += 56) { R(c, x, 100, 40, 34, '#9a2e3a'); R(c, x, 100, 40, 4, '#c04652'); R(c, x + 2, 104, 1, 28, '#b03a46'); R(c, x + 2, 134, 4, 16, '#4a3046'); R(c, x + 34, 134, 4, 16, '#4a3046'); }
  R(c, 0, 150, W, 30, '#1f1628'); R(c, 0, 150, W, 1, '#3a2a48');
  for (let x = 0; x < W; x += 16) R(c, x, 164, 8, 1, '#2a1f34');
}
function bgAfterShow(c, t) {
  bands(c, 0, 0, W, 116, ['#2a2462', '#33296a', '#3a2f72', '#5a3f7e', '#8a5a86']);
  stars(c, 30, 46, 19, t);
  R(c, 0, 62, W, 54, '#c9b98f'); R(c, 0, 62, W, 3, '#e6d6a8'); tiledRoof(c, -4, 54, W + 8, 8, '#a8402f', '#8a3226');
  for (let k = 0; k < 14; k++) { const wx = 10 + k * 22; R(c, wx - 1, 73, 14, 20, '#8a7a58'); R(c, wx, 74, 12, 18, '#ffe08a'); R(c, wx, 74, 12, 4, '#fff3c4'); }
  R(c, 0, 112, W, 4, '#a8986e');
  lightString(c, 44, t, 20);
  // hoa giấy rơi
  const cols = ['#ff7a63', '#ffd36e', '#7fe0b8', '#86b8ff', '#ef8fb4'];
  for (let i = 0; i < 36; i++) { const ph = (t * 0.12 + i / 36) % 1, x = (i * 37 + Math.sin(t * 2 + i) * 6) % W, y = ph * 176; R(c, x, y, 2, Math.floor(t * 6 + i) % 2 ? 2 : 1, cols[i % 5]); }
  R(c, 0, 116, W, 64, '#4a4766'); R(c, 0, 116, W, 2, '#6b6890');
  for (let y = 126; y < 180; y += 10) for (let x = (y % 20 ? 0 : 12); x < W; x += 24) R(c, x, y, 14, 1, '#56537a');
  // bó hoa trong chậu hai bên
  [[22, 100], [280, 100]].forEach(p => { R(c, p[0], p[1] + 8, 18, 14, '#a8794f'); R(c, p[0] + 2, p[1] + 8, 14, 2, '#c99a6c'); [[3, 0, '#ff7a8a'], [9, -4, '#ffd36e'], [14, 1, '#ef8fb4']].forEach(f => { R(c, p[0] + f[0], p[1] + f[1], 5, 5, f[2]); R(c, p[0] + f[0] + 2, p[1] + f[1] + 5, 1, 4, '#43b36b'); }); });
}
function bgNewStage(c, t) {
  bands(c, 0, 0, W, 120, ['#140f3a', '#1a1446', '#241c5c', '#2e2470']);
  // ba đèn màu quét qua lại
  [[60, '#ff7a63', 0], [160, '#ffd36e', 2], [260, '#7fe0b8', 4]].forEach(sp => {
    const ang = Math.sin(t * 0.9 + sp[2]) * 0.35;
    for (let y = 4; y < 120; y += 3) { const cx = sp[0] + Math.tan(ang) * y, hw = 4 + Math.floor(y * 0.22); for (let x = Math.round(cx - hw); x <= cx + hw; x += 4) R(c, x + (y % 6 ? 2 : 0), y, 1, 1, mix(sp[1], '#2e2470', 0.35)); }
    R(c, sp[0] - 5, 0, 10, 5, '#ffffff'); R(c, sp[0] - 6, 5, 12, 2, '#76768d');
  });
  R(c, 0, 0, W, 4, '#3a3456');
  // sân khấu tím, đèn chân sân khấu
  R(c, 0, 120, W, 16, '#6b4ab0'); R(c, 0, 120, W, 2, '#9a78e0'); for (let x = 0; x < W; x += 32) R(c, x, 122, 1, 14, '#5a3a98');
  for (let x = 8; x < W; x += 16) R(c, x, 134, 8, 2, (Math.floor(t * 4) + x / 16) % 2 ? '#ffd36e' : '#fff3c4');
  R(c, 0, 136, W, 44, '#140f2a');
  // khán giả vẫy que sáng
  const r = rng(29);
  for (let x = -4; x < W; x += 15) { const hx = x + (r() * 4 | 0), ph = r() * 6, hy = 150 + (r() * 8 | 0);
    R(c, hx, hy + 6, 13, 30, '#241c3a'); R(c, hx + 3, hy, 7, 7, '#1c1630');
    const a = Math.sin(t * 4 + ph); R(c, hx + 11 + Math.round(a * 3), hy - 10, 2, 10, ['#ff7a8a', '#7fe0b8', '#ffd36e', '#86b8ff'][(r() * 4) | 0]); }
}

/* ---------- Đồ dùng cho bài 3 (làng quê xưa và nay) ---------- */
function thatchHouse(c, x, y, w) {          // nhà mái rạ, tường đất
  R(c, x + 4, y + 14, w - 8, 22, '#c9a074'); R(c, x + 4, y + 14, w - 8, 2, '#e0bc90'); R(c, x + 4, y + 34, w - 8, 2, '#a07a52');
  for (let r = 0; r < 14; r++) { const ww = w - 14 + r * 1; R(c, x + 7 - r / 2, y + r, ww, 1, r % 3 ? '#d9b860' : '#c49e3a'); }
  R(c, x + w / 2 - 4, y + 22, 8, 14, '#5a3a22'); R(c, x + 8, y + 20, 8, 6, '#3f2817'); R(c, x + w - 16, y + 20, 8, 6, '#3f2817');
}
function bamboo(c, x, y, h, t) {
  for (let k = 0; k < 4; k++) { const bx = x + k * 4, sway = Math.round(Math.sin(t * 1.3 + k) * 1.2);
    for (let yy = 0; yy < h; yy++) R(c, bx + (yy < h / 3 ? sway : 0), y + yy, 2, 1, yy % 9 === 0 ? '#3f7d33' : '#5aa648');
    R(c, bx - 3 + sway, y + 2 + k * 3, 4, 2, '#9fe08a'); R(c, bx + 2 + sway, y + 6 + k * 2, 4, 2, '#5aa648'); }
}
function riceRows(c, y0, y1, off, t) {
  R(c, 0, y0, W, y1 - y0, '#5aa648');
  for (let y = y0 + 2; y < y1; y += 4) { const sp = 6 + (y - y0) / 4; for (let x = -((off * (1 + (y - y0) / 30)) % sp); x < W; x += sp) R(c, x + Math.round(Math.sin(t * 2 + x * 0.1) * 0.6), y, 2, 2, (y / 4) % 2 ? '#9fe08a' : '#3f7d33'); }
}
function buffalo(c, x, y) { R(c, x, y, 22, 10, '#4a4466'); R(c, x + 18, y - 3, 8, 7, '#4a4466'); R(c, x + 24, y - 5, 4, 2, '#d6d6e2'); R(c, x + 17, y - 5, 3, 2, '#d6d6e2'); R(c, x + 2, y + 10, 2, 5, '#3a3456'); R(c, x + 16, y + 10, 2, 5, '#3a3456'); R(c, x + 2, y + 1, 18, 1, '#5d5680'); }
function laptopScreen(c, x, y, w, h, t) { R(c, x - 2, y - 2, w + 4, h + 4, '#2a2440'); R(c, x, y, w, h, '#dff2ff'); R(c, x, y, w, 2, '#ffffff'); if (Math.floor(t * 2) % 2) R(c, x + 3, y + 3, 4, 1, '#43b36b'); }

/* ---------- Nền bài 3: "Learning then and now" ---------- */
function bgVillageDawn(c, t) {
  bands(c, 0, 0, W, 96, ['#3a2f72', '#5a3f7e', '#8a5a86', '#d9707a', '#f39a6a', '#ffc88a']);
  const sy = 84 - Math.min(12, t * 0.6); R(c, 238, sy, 24, 12, '#fff3a6'); R(c, 241, sy - 3, 18, 3, '#fff3a6'); R(c, 245, sy - 5, 10, 2, '#fff3a6');
  mountains(c, 86, 14, 30, '#7a5a86', 1.3); mountains(c, 96, 9, 18, '#5a4a6e', 3.1);
  for (let i = 0; i < 3; i++) { const bx = (60 + i * 26 + t * 8) % (W + 40) - 20; R(c, bx, 30 + i * 6, 3, 1, '#3a2f52'); R(c, bx + 3, 29 + i * 6, 2, 1, '#3a2f52'); R(c, bx - 2, 29 + i * 6, 2, 1, '#3a2f52'); }
  riceRows(c, 96, 126, 0, t);
  bamboo(c, 8, 52, 46, t); bamboo(c, 290, 56, 42, t + 1);
  thatchHouse(c, 40, 62, 60); thatchHouse(c, 196, 66, 52);
  for (let k = 0; k < 4; k++) { const ph = (t * 0.3 + k / 4) % 1; R(c, 222 + Math.sin(t + k) * 3, 60 - ph * 30, 4 - ph * 2, 3, 'rgba(240,235,250,' + (0.6 - ph * 0.6) + ')'); }
  R(c, 0, 126, W, 54, '#b08a5c'); R(c, 0, 126, W, 2, '#c99f6c');
  for (let i = 0; i < 30; i++) { const r = rng(i + 3); R(c, r() * W, 130 + r() * 48, 2, 1, '#9a7550'); }
  R(c, 0, 126, W, 1, '#8a6a46');
}
function bgVillagePath(c, t, st) {
  st = st || {};
  if (st.moving) st.scroll = (st.scroll || 0) + Math.min(0.1, t - (st.lastT || t)) * 40;
  st.lastT = t;
  const sc = st.scroll || 0;
  bands(c, 0, 0, W, 90, ['#8fc4ec', '#a8d4f0', '#c4e4f4', '#e4f2f4', '#fff3d6']);
  mountains(c, 84, 12, 20, '#8aa6b8', 2 + sc * 0.0075);   // núi trôi chậm khi đi
  R(c, 0, 82, W, 8, '#9ab8a0');
  for (let k = -1; k < 6; k++) { const x = k * 70 - (sc * 0.5) % 70; bamboo(c, x + 20, 52, 40, t + k); }
  riceRows(c, 90, 132, sc, t);
  R(c, 0, 132, W, 48, '#b08a5c'); R(c, 0, 132, W, 2, '#c99f6c');
  for (let k = 0; k < 14; k++) { const x = ((k * 29 - sc) % (W + 30) + W + 30) % (W + 30) - 15; R(c, x, 150 + (k % 3) * 8, 5, 2, '#9a7550'); }
  if (st.done) {                             // tới trường: ngôi trường nhỏ hiện ra bên phải
    R(c, 230, 92, 80, 40, '#f0d898'); tiledRoof(c, 224, 84, 92, 8, '#a8402f', '#8a3226');
    for (let k = 0; k < 4; k++) R(c, 238 + k * 18, 102, 10, 12, '#7fc6f2');
    R(c, 264, 116, 12, 16, '#6b4a3a'); R(c, 300, 60, 2, 32, '#76768d'); flag(c, 302, 60, t);
  }
}
function bgOldClass(c, t) {
  bands(c, 0, 0, W, 132, ['#ecd9a0', '#e8d498', '#e2cc8c']);
  for (let x = 0; x < W; x += 3) if ((x * 7) % 11 === 0) R(c, x, 4 + (x % 50), 1, 6, '#d9c27a');
  // cửa sổ gỗ có nắng chiếu vào
  R(c, 14, 30, 44, 50, '#6b4a30'); R(c, 18, 34, 36, 42, '#bfe6ff'); R(c, 35, 34, 2, 42, '#6b4a30'); R(c, 18, 54, 36, 2, '#6b4a30');
  R(c, 6, 28, 8, 54, '#7a5a3a'); R(c, 58, 28, 8, 54, '#7a5a3a');
  for (let y = 80; y < 132; y++) { const a = 0.08 + Math.sin(t) * 0.02; R(c, 20 + (y - 80) * 0.8, y, 30, 1, 'rgba(255,243,196,' + a + ')'); }
  // bảng đen khung gỗ, phấn
  R(c, 96, 18, 144, 70, '#7a5a3a'); R(c, 100, 22, 136, 62, '#2f5a46'); R(c, 100, 22, 136, 2, '#3f7058');
  drawText(c, 'LESSON 5', 110, 30, '#f6f1e0');
  for (let k = 0; k < 4; k++) R(c, 110, 44 + k * 8, 70 + (k * 23) % 40, 1, '#c8d8c8');
  R(c, 120, 88, 100, 3, '#7a5a3a'); R(c, 132, 86, 6, 2, '#ffffff');
  // kệ chỉ có vài quyển sách giáo khoa
  R(c, 262, 52, 46, 4, '#7a5a3a'); [['#d9473b', 0], ['#4384e3', 6], ['#d9473b', 12]].forEach(b => R(c, 266 + b[1], 38, 5, 14, b[0]));
  R(c, 0, 132, W, 48, '#8a6a46'); R(c, 0, 132, W, 2, '#a8865c'); for (let x = 0; x < W; x += 34) R(c, x, 134, 1, 46, '#74583a');
  R(c, 0, 128, W, 4, '#c9b070');
}
function bgOldClassRow(c, t) {
  bands(c, 0, 0, W, 120, ['#ecd9a0', '#e8d498', '#e2cc8c']);
  R(c, 90, 10, 140, 52, '#7a5a3a'); R(c, 94, 14, 132, 44, '#2f5a46'); drawTextC(c, 'TAKE NOTES', 160, 24, '#f6f1e0');
  for (let k = 0; k < 2; k++) R(c, 112, 38 + k * 8, 96 - k * 30, 1, '#c8d8c8');
  R(c, 0, 120, W, 60, '#8a6a46'); R(c, 0, 120, W, 2, '#a8865c');
  // ghế băng gỗ dài phía sau các bạn
  for (let x = 14; x < W; x += 104) { R(c, x, 118, 88, 6, '#9a6a45'); R(c, x, 118, 88, 1, '#c49a72'); R(c, x + 4, 124, 4, 22, '#6b4a30'); R(c, x + 80, 124, 4, 22, '#6b4a30'); }
}
function bgVillageRoad(c, t) {
  bands(c, 0, 0, W, 96, ['#6fb0e8', '#86c0ec', '#a8d4f0', '#c8e4f4']);
  cloud(c, (40 + t * 4) % (W + 60) - 40, 22, 1, '#ffffff', '#dde8f4'); cloud(c, (190 + t * 3) % (W + 60) - 40, 40, 1, '#ffffff', '#dde8f4');
  mountains(c, 98, 10, 24, '#8aa6b8', 5);
  riceRows(c, 96, 180, 0, t);
  // con đường đất chạy xa tít về chân trời
  for (let y = 96; y < 180; y++) { const hw = 3 + (y - 96) * 0.9; R(c, 150 - hw, y, hw * 2, 1, y % 6 < 3 ? '#b08a5c' : '#a8825a'); }
  buffalo(c, 40, 120); bamboo(c, 288, 64, 36, t);
  // biển chỉ đường: hiệu sách cách 6 km
  R(c, 246, 98, 3, 52, '#6b4a30'); R(c, 222, 96, 64, 22, '#f6f1e0'); R(c, 222, 96, 64, 2, '#ffffff'); R(c, 286, 102, 6, 10, '#f6f1e0'); R(c, 292, 105, 2, 4, '#f6f1e0');
  drawTextC(c, 'BOOKSHOP', 254, 99, '#2a1f33'); drawTextC(c, '6 KM', 254, 108, '#d9473b');
}
function bgMaiRoom(c, t) {
  bands(c, 0, 0, W, 132, ['#cfe8f4', '#c6e2f0', '#bddcec']);
  R(c, 22, 22, 86, 62, '#ffffff'); bands(c, 26, 26, 78, 54, ['#8fc4ec', '#a8d4f0', '#c4e4f4']);
  R(c, 30, 56, 18, 24, '#f0d898'); R(c, 52, 48, 22, 32, '#d9e4f0'); R(c, 78, 52, 22, 28, '#f2c0a0');
  for (let x = 26; x < 104; x++) R(c, x, 40 + Math.round(Math.sin(x / 14) * 2), 1, 1, '#3a3456');
  R(c, 64, 26, 2, 54, '#ffffff'); R(c, 26, 52, 78, 2, '#ffffff');
  // bản đồ thế giới, kệ sách
  R(c, 132, 24, 56, 34, '#fff3c4'); R(c, 132, 24, 56, 2, '#ffffff'); R(c, 138, 30, 12, 9, '#5aa648'); R(c, 154, 28, 14, 14, '#5aa648'); R(c, 172, 34, 10, 8, '#5aa648'); R(c, 160, 44, 8, 8, '#5aa648');
  R(c, 132, 66, 56, 3, '#a8794f'); ['#d9473b', '#4384e3', '#43b36b', '#f3c433', '#ef8fb4', '#7a5ab0'].forEach((col, i) => R(c, 134 + i * 8, 52 + (i % 2) * 2, 6, 14 - (i % 2) * 2, col));
  // bàn học, máy tính xách tay đang sáng, bộ phát wifi nhấp nháy
  R(c, 208, 94, 100, 6, '#c08a5a'); R(c, 208, 94, 100, 1, '#e0aa7a'); R(c, 214, 100, 4, 32, '#8a6040'); R(c, 298, 100, 4, 32, '#8a6040');
  R(c, 232, 70, 42, 24, '#3a3456'); laptopScreen(c, 235, 73, 36, 18, t); R(c, 228, 92, 50, 3, '#a3a3b8');
  R(c, 286, 86, 16, 8, '#eceaf3'); R(c, 288, 80, 1, 6, '#76768d'); R(c, 299, 80, 1, 6, '#76768d');
  [0, 1, 2].forEach(k => R(c, 289 + k * 4, 89, 2, 2, Math.floor(t * 4 + k) % 3 ? '#43b36b' : '#1f6b3a'));
  R(c, 0, 132, W, 48, '#d9b88a'); for (let x = 0; x < W; x += 32) R(c, x, 132, 1, 48, '#c4a272'); R(c, 0, 132, W, 2, '#ecd0a2');
}
function bgOnline(c, t) {
  R(c, 0, 0, W, H, '#1f1a3a');
  R(c, 20, 8, 280, 150, '#3a3456'); R(c, 26, 14, 268, 138, '#f4f8fc');
  R(c, 26, 14, 268, 16, '#dfe6f2'); [0, 1, 2].forEach(k => R(c, 32 + k * 7, 20, 4, 4, ['#ff7a63', '#ffd36e', '#7fe0b8'][k]));
  // ô tìm kiếm đang gõ chữ
  R(c, 70, 36, 180, 14, '#ffffff'); R(c, 70, 36, 180, 1, '#a3a3b8'); R(c, 70, 49, 180, 1, '#a3a3b8');
  const q = 'HOW DO PLANTS GROW?', n = Math.min(q.length, Math.floor((t * 6) % (q.length + 12)));
  drawText(c, q.slice(0, n), 76, 40, '#2a1f33'); if (Math.floor(t * 2) % 2) R(c, 76 + textW(q.slice(0, n)), 39, 1, 8, '#2a1f33');
  R(c, 236, 39, 8, 8, '#4384e3'); R(c, 238, 41, 3, 3, '#ffffff');
  // ba nguồn học: tài liệu, video, chương trình
  const tiles = [[40, 'DOCS'], [126, 'CLIPS'], [212, 'TV SHOWS']];
  tiles.forEach((tl, i) => { const x = tl[0]; R(c, x, 62, 70, 60, '#ffffff'); R(c, x, 62, 70, 60, i === Math.floor(t / 1.5) % 3 ? '#fff6d0' : '#ffffff'); R(c, x, 62, 70, 1, '#c8c4d8'); R(c, x + 69, 62, 1, 60, '#c8c4d8'); R(c, x, 121, 70, 1, '#c8c4d8');
    drawTextC(c, tl[1], x + 35, 112, '#3a4682'); });
  R(c, 56, 68, 34, 40, '#f6f1e0'); for (let k = 0; k < 6; k++) R(c, 60, 74 + k * 5, 26 - (k % 3) * 5, 1, '#9aa0c0'); R(c, 78, 68, 12, 8, '#ddd3b4');
  R(c, 132, 68, 58, 34, '#2a2440'); R(c, 156, 78, 2, 12, '#ffffff'); R(c, 158, 79, 2, 10, '#ffffff'); R(c, 160, 81, 2, 6, '#ffffff'); R(c, 162, 83, 1, 2, '#ffffff');
  R(c, 132, 102, 58, 2, '#76768d'); R(c, 132, 102, Math.floor((t * 6) % 58), 2, '#d9473b');
  R(c, 220, 68, 54, 34, '#7a5ab0'); star4(c, 236, 76, '#ffd36e'); drawTextC(c, 'SCIENCE', 247, 88, '#ffffff');
  R(c, 26, 130, 268, 22, '#e8eef6'); drawText(c, 'ABOUT 1,000,000 RESULTS', 40, 138, '#76768d');
  R(c, 0, 160, W, 20, '#2a2440'); R(c, 120, 158, 80, 4, '#a3a3b8');
}
function bgSchoolLibrary(c, t) {
  bands(c, 0, 0, W, 130, ['#f2e6d0', '#ecdec4', '#e6d6b8']);
  // giá sách nhiều màu bên trái
  for (let s = 0; s < 4; s++) { R(c, 10, 18 + s * 26, 120, 3, '#8a6040'); const r = rng(s + 40);
    for (let x = 12; x < 128;) { const w = 4 + (r() * 4 | 0), h = 14 + (r() * 8 | 0); R(c, x, 18 + s * 26 - h, w, h, ['#d9473b', '#4384e3', '#43b36b', '#f3c433', '#ef8fb4', '#7a5ab0', '#f39a3c'][r() * 7 | 0]); x += w + 1; } }
  R(c, 6, 4, 4, 100, '#8a6040'); R(c, 130, 4, 4, 100, '#8a6040');
  drawTextC(c, 'LIBRARY', 70, 112, '#8a6040');
  // dãy máy tính bên phải
  R(c, 182, 96, 134, 5, '#c08a5a'); R(c, 182, 96, 134, 1, '#e0aa7a'); R(c, 188, 101, 4, 30, '#8a6040'); R(c, 306, 101, 4, 30, '#8a6040');
  [196, 236, 276].forEach((x, i) => { R(c, x, 66, 32, 24, '#3a3456'); R(c, x + 2, 68, 28, 20, Math.floor(t * 1.5 + i) % 4 ? '#7fc6f2' : '#a8dcff'); R(c, x + 4, 72, 14, 2, '#ffffff'); R(c, x + 4, 77, 20, 1, '#ffffff'); R(c, x + 14, 90, 4, 6, '#55556a'); R(c, x + 6, 94, 20, 2, '#a3a3b8'); });
  R(c, 0, 130, W, 50, '#b0c4d8'); for (let y = 130; y < 180; y += 10) for (let x = (y % 20 ? 0 : 10); x < W; x += 20) R(c, x, y, 10, 10, '#a3b8cc');
  R(c, 0, 130, W, 2, '#d6e2ec');
}
function bgPorch(c, t) {
  bands(c, 0, 0, W, 110, ['#2a2462', '#4a3a80', '#8a5a86', '#d9707a', '#f39a6a']);
  stars(c, 18, 36, 31, t);
  R(c, 28, 40, 264, 90, '#e8d6b0'); tiledRoof(c, 18, 28, 284, 14, '#a8402f', '#8a3226'); R(c, 18, 28, 284, 1, '#c85a46');
  R(c, 40, 42, 4, 88, '#8a6040'); R(c, 276, 42, 4, 88, '#8a6040');
  // cửa sổ có ánh ti vi nhấp nháy
  R(c, 196, 58, 60, 40, '#6b4a30'); const tv = ['#7fc6f2', '#86b8ff', '#a8dcff', '#8fe3a6'][Math.floor(t * 1.2) % 4]; R(c, 200, 62, 52, 32, '#ffe08a'); R(c, 214, 70, 24, 16, tv); R(c, 225, 86, 2, 4, '#3a3456');
  R(c, 70, 64, 30, 66, '#7a5a3a'); R(c, 72, 66, 26, 62, '#9a7050'); R(c, 92, 96, 2, 3, '#ffd36e');
  // đèn lồng đung đưa
  const sw = Math.sin(t * 1.6) * 3; R(c, 150, 42, 1, 14, '#5a4034'); R(c, 145 + sw, 56, 11, 13, '#e8473b'); R(c, 147 + sw, 58, 7, 9, '#ffb36a'); R(c, 146 + sw, 55, 9, 1, '#d9a43a'); R(c, 146 + sw, 69, 9, 1, '#d9a43a');
  for (let k = 0; k < 3; k++) R(c, 150 + sw + Math.cos(t + k * 2) * 12, 62 + Math.sin(t + k * 2) * 8, 1, 1, '#fff3a6');
  R(c, 0, 130, W, 50, '#a8794f'); R(c, 0, 130, W, 3, '#c99a6c'); for (let x = 0; x < W; x += 26) R(c, x, 133, 1, 47, '#8a6040');
  [[8, 116], [292, 116]].forEach(p => { R(c, p[0], p[1], 20, 16, '#c06040'); R(c, p[0] + 2, p[1] - 12, 16, 14, '#5aa648'); R(c, p[0] + 6, p[1] - 16, 8, 6, '#9fe08a'); });
}

/* ---------- Bảng nền: tên file -> hàm vẽ, mặt sàn (chân nhân vật), nhạc ---------- */
const BG = {
  // Bài 1
  'school-night':    { draw: bgSchoolNight, floor: 146, music: 'school' },
  'living-room':     { draw: bgLivingRoom,  floor: 146, music: 'school' },
  'backstage':       { draw: bgBackstage,   floor: 152, music: 'school' },
  'stage-hall':      { draw: bgStageHall,   floor: 112, music: 'stage' },
  'front-row':       { draw: bgFrontRow,    floor: 150, music: 'stage', find: { foot: 150, xs: [48, 104, 160, 216, 272] } },
  'after-show':      { draw: bgAfterShow,   floor: 146, music: 'stage' },
  'new-stage':       { draw: bgNewStage,    floor: 128, music: 'end' },
  // Bài 2
  'camp-dawn':       { draw: bgCampDawn, floor: 140, music: 'camp' },
  'camp-dorm':       { draw: (c, t, st) => bgDorm(c, t, false, !(st && st.done)), floor: 140, music: 'camp' },
  'camp-dorm-night': { draw: (c, t) => bgDorm(c, t, true, false), floor: 140, music: 'camp' },
  'camp-class':      { draw: bgCampClass, floor: 138, music: 'camp' },
  'camp-evening':    { draw: bgCampEvening, floor: 150, music: 'camp', find: { foot: 160, xs: [48, 104, 160, 216, 272] } },
  'ny-campus':       { draw: bgNyCampus, floor: 146, music: 'city' },
  'ny-class':        { draw: bgNyClass, floor: 140, music: 'city' },
  'ny-top':          { draw: bgNyTop, floor: 146, music: 'end' },
  // Bài 3
  'village-dawn':    { draw: bgVillageDawn, floor: 150, music: 'camp' },
  'village-path':    { draw: bgVillagePath, floor: 156, music: 'camp', moveAnim: true },
  'old-class':       { draw: bgOldClass, floor: 150, music: 'camp' },
  'old-class-row':   { draw: bgOldClassRow, floor: 150, music: 'camp', find: { foot: 152, xs: [48, 104, 160, 216, 272] } },
  'village-road':    { draw: bgVillageRoad, floor: 160, music: 'camp', charX: 112 },
  'mai-room':        { draw: bgMaiRoom, floor: 150, music: 'city', charX: 150 },
  'online':          { draw: bgOnline, floor: 178, music: 'city', charX: 296 },
  'school-library':  { draw: bgSchoolLibrary, floor: 152, music: 'city', charX: 156 },
  'porch':           { draw: bgPorch, floor: 152, music: 'end' }
};
const key = f => String(f || '').replace(/\.png$/, '');

/* ---------- Hiệu ứng nhỏ quanh nhân vật (theo tên ảnh nhân vật) ---------- */
const FX = {
  'duong-letter': (c, t, x, foot) => { for (let k = 0; k < 4; k++) { const ph = (t * 0.4 + k / 4) % 1; heart(c, x - 18 + k * 11 + Math.sin(t * 2 + k) * 3, foot - 46 - ph * 34, ph < 0.8 ? '#ff7a8a' : '#ffb0bc'); } },
  'akiko-top':    (c, t, x, foot) => { for (let k = 0; k < 5; k++) { const a = t * 1.5 + k * 1.26; star4(c, x + Math.cos(a) * 24, foot - 22 + Math.sin(a) * 18, k % 2 ? '#ffd36e' : '#ffffff'); } },
  'nam-confident':(c, t, x, foot) => { for (let k = 0; k < 3; k++) { const ph = (t * 0.5 + k / 3) % 1; note(c, x + 14 + k * 6 + Math.sin(t * 3 + k) * 3, foot - 40 - ph * 30, ['#ffd36e', '#7fe0b8', '#ff9fb4'][k]); } },
  'nam-lan-sing': (c, t, x, foot) => { for (let k = 0; k < 3; k++) { const ph = (t * 0.5 + k / 3) % 1; note(c, x - 6 + k * 14, foot - 44 - ph * 26, ['#ffd36e', '#7fe0b8', '#ff9fb4'][k]); } },
  'duong-sleepy': (c, t, x, foot, st) => { if (!(st && st.done)) zzz(c, x + 12, foot - 46, t); }
};

const charCache = {};
function charCanvas(file, frame) {
  const k = key(file) + ':' + frame;
  if (!(k in charCache)) charCache[k] = window.PixelArt ? window.PixelArt.char(file, frame) : null;
  return charCache[k];
}
const spriteCache2 = {};
function kid(id) { if (!(id in spriteCache2)) spriteCache2[id] = window.PixelArt && window.PixelArt.sprites[id] ? window.PixelArt.sprite(id) : null; return spriteCache2[id]; }
function shadow(c, x, foot, w) { R(c, x - w / 2, foot - 1, w, 2, 'rgba(0,0,0,.3)'); }

/* ---------- Vẽ một khung hình của cảnh ----------
   st: { done, talking, find: { wrongK, wrongT, rightK, hover } }  */
function render(c, s, t, st) {
  st = st || {};
  const b = BG[key(s.bg)];
  c.imageSmoothingEnabled = false;
  // Bài 3: ảnh Gemini (js/art-bai03.js); chưa tải được ảnh thì vẽ tranh pixel như cũ.
  if (window.RetroImg && window.RetroImg.render(c, s, t, st, () => { c.imageSmoothingEnabled = false; b.draw(c, t, st, s); })) return;
  b.draw(c, t, st, s);
  const PAc = window.PixelArt && window.PixelArt.chars;
  if (s.type === 'find' && b.find && s.targets) {
    const f = st.find || {}, foot = b.find.foot;
    s.targets.forEach((tg, k) => {
      const x = b.find.xs[k % b.find.xs.length], cv = kid(tg.sprite);
      let ox = 0, oy = 0;
      if (k === f.wrongK && t - f.wrongT < 0.4) ox = Math.round(Math.sin((t - f.wrongT) * 60) * 2);
      if (k === f.rightK) oy = Math.floor(t * 6) % 2 ? -2 : 0;
      if (k === f.hover && f.rightK == null) R(c, x - 14, foot - 2, 28, 3, '#ffd36e');
      shadow(c, x, foot, 18);
      if (cv) c.drawImage(cv, Math.round(x - cv.width / 2 + ox), Math.round(foot - cv.height + oy));
      if (k === f.wrongK && t - f.wrongT < 1.2) for (let d = -3; d <= 3; d++) { R(c, x + d, foot - 46 + d, 1, 1, '#ff5a4a'); R(c, x + d, foot - 46 - d, 1, 1, '#ff5a4a'); }
      if (k === f.rightK) for (let j = 0; j < 6; j++) { const a = t * 3 + j; star4(c, x + Math.cos(a) * 18, foot - 20 + Math.sin(a) * 22, j % 2 ? '#ffd36e' : '#ffffff'); }
    });
    return;
  }
  if (s.char) {
    const id = key(s.char), d = PAc && PAc[id];
    let frames = d && d.frames && !st.done && !st.still ? 2 : 1;
    if (b.moveAnim && !st.moving) frames = 1;          // đi bộ: chỉ bước khi đang giữ nút
    const frame = frames > 1 ? Math.floor(t * 3.8) % 2 : 0;
    const cv = charCanvas(s.char, frame);
    if (cv) {
      const CH = (window.PixelArt.size && window.PixelArt.size.char) || 46;
      const x = b.charX || 160, foot = b.floor;
      let bob = 0;
      if (b.moveAnim && st.moving) bob = Math.floor(t * 7.6) % 2 ? -1 : 0;
      else if (st.talking && !st.still) bob = Math.floor(t * 7) % 2 ? -1 : 0;
      else if (!st.still) bob = Math.floor(t * 1.6) % 2 ? -1 : 0;
      if (cv.height === CH) shadow(c, x, foot, Math.min(cv.width - 4, 40));
      c.drawImage(cv, Math.round(x - cv.width / 2), Math.round(foot - CH + bob));
      if (FX[id] && !st.still) FX[id](c, t, x, foot, st);
    }
  }
}

// Vị trí các bạn trong cảnh "find" (toạ độ 320x180) để đặt vùng chạm.
function findSpots(s) {
  if (window.RetroImg) { const sp = window.RetroImg.spots(s); if (sp) return sp; }
  const b = BG[key(s.bg)];
  if (!b || !b.find) return null;
  return s.targets.map((tg, k) => ({ x: b.find.xs[k % b.find.xs.length] - 15, y: b.find.foot - 44, w: 30, h: 48 }));
}

window.RetroArt = {
  W, H, bgs: BG,
  has: f => !!BG[key(f)],
  music: f => (BG[key(f)] || {}).music || null,
  render, findSpots, drawText, drawTextC, textW,
  // Cảnh dùng ảnh thì canvas gấp đôi (640x360) cho nét; toạ độ vẽ vẫn là 320x180.
  scale: s => (window.RetroImg && window.RetroImg.has(s) ? 2 : 1)
};
})();
