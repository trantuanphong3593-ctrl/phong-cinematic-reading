/* ========================= TRANH PIXEL BÀI 40 ========================= */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);
const SEA_Y = { def: 96, fb: 118 };   // mép trên mặt biển (ảnh mặc định đo trên ảnh Gemini / tranh tự vẽ)
// Ảnh Gemini: bờ cát chéo từ (132, 100) xuống (0, 160) — sóng chỉ vẽ ở phía biển (bên phải đường bờ)
const SHORE_DEF = y => 132 - (y - 100) * 2.2;
const seaY = I => (isDef(I.phuQuocBeachBg, 'phuQuocBeachBg') ? SEA_Y.def : SEA_Y.fb);
const shoreOf = I => (isDef(I.phuQuocBeachBg, 'phuQuocBeachBg') ? SHORE_DEF : null);

/* --- Bãi biển Phú Quốc (dự phòng): trời xanh, đồi rừng, dừa, bãi cát trắng, biển xanh ngọc --- */
function drawBeach(p) {
  const { R, disc } = p;
  p.sky(0, 100, '#5ab4f0', '#d8f2ff');
  disc(60, 30, 18, 6, '#fff'); disc(78, 27, 12, 5, '#fff'); disc(240, 22, 20, 6, '#fff');
  for (let x = 0; x < W; x += 4) { const h = 26 + Math.sin(x / 40) * 10 + Math.sin(x / 13) * 3; R(x, 100 - h, 4, h, x % 8 ? '#3a8a4a' : '#2e7a40'); }
  p.sky(100, 118, '#f6e8c0', '#e8d4a0');
  p.sky(118, H, '#4ad0d8', '#1a7ab0');
  [[30, 100], [62, 104], [262, 100], [292, 103]].forEach(([x, y]) => { R(x, y - 34, 3, 34, '#8a5a32'); for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.55; for (let d = 2; d < 14; d += 2) R(x + 1 + Math.cos(a) * d, y - 34 + Math.sin(a) * d * 0.6 + d * 0.15, 3, 2, '#3aa84a'); } });
  R(200, 124, 14, 3, '#8a5a32'); R(206, 114, 1, 10, '#6a4a2a'); R(207, 114, 7, 6, '#fff');
}
/* --- Chợ đêm (dự phòng): trời đêm, dãy sạp mái bạt, dây đèn lồng --- */
function drawMarket(p) {
  const { R, disc } = p;
  p.sky(0, 110, '#0a0a2a', '#3a2a5a');
  for (let i = 0; i < 30; i++) R(hash(i, 1) * W, hash(1, i) * 60, 1, 1, '#fff6c0');
  const C = ['#e83a4a', '#f8a020', '#3aa8d8', '#5ab85a', '#c84ad8'];
  for (let i = 0; i < 6; i++) { const x = i * 54 - 4; R(x, 70, 50, 50, '#3a2a2a'); for (let k = 0; k < 5; k++) R(x + k * 10, 62, 10, 10, k % 2 ? '#fff' : C[i % 5]); R(x + 4, 92, 42, 8, '#8a5a32'); for (let k = 0; k < 4; k++) disc(x + 9 + k * 10, 90, 3, 2, C[(i + k) % 5]); }
  for (let x = 0; x < W; x += 16) disc(x + 8, 52 + Math.sin(x / 30) * 4, 3, 3, x % 32 ? '#ffd84a' : '#ff6a4a');
  R(0, 120, W, 60, '#2a2430'); for (let x = 0; x < W; x += 20) R(x, 140, 10, 1, '#4a4050');
}
// Đèn lồng trong ảnh chợ đêm Gemini (đo trên ảnh, khung 320x180) / trong tranh tự vẽ
const LANTERNS_DEF = [[19, 20], [49, 27], [77, 30], [108, 80], [182, 38], [201, 36], [222, 32], [245, 29], [270, 25], [299, 16]];
const LANTERNS_FB = Array.from({ length: 20 }, (_, k) => [k * 16 + 8, 52 + Math.sin((k * 16) / 30) * 4]);
function beachBg(p, I) { if (I.phuQuocBeachBg) cover(p.g, I.phuQuocBeachBg, 0, 0, W, H); else bgDraw(p.g, 'beach', drawBeach); }
function marketBg(p, I) { if (I.nightMarketBg) cover(p.g, I.nightMarketBg, 0, 0, W, H); else bgDraw(p.g, 'market', drawMarket); }
function waves(g, t, y0, shore) {
  if (reduceMotion) return;
  for (let y = y0 + 3; y < H; y += 6) {
    const sp = 10 + (y - y0) * 0.3, off = (t / (1000 - (y - y0) * 4)) * sp % 36, x0 = shore ? Math.max(0, shore(y) + 6) : 0;
    for (let x = -36 + off + (y % 12) * 2; x < W; x += 36) { if (x < x0) continue; g.fillStyle = `rgba(255,255,255,${0.16 + (y - y0) / 320})`; g.fillRect(x, y, 8 + (y - y0) / 7, 1); }
  }
  const s = (Math.sin(t / 900) + 1) / 2;
  if (shore) {   // bọt sóng vỗ theo đường bờ chéo
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * s})`;
    for (let y = 100; y < H; y += 2) g.fillRect(shore(y) + 1 + s * 3, y, 3, 2);
  } else { g.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * s})`; g.fillRect(0, y0 - 1 + s * 2, W, 1); }   // mép sóng vỗ bờ
}
/* --- Ảnh dải N ô bằng nhau; k = ô thứ mấy --- */
function cellS(g, im, n, k, cx, by, h) {
  const cw = im.naturalWidth / n, ch = im.naturalHeight, r = h / ch;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, by - ch * r, cw * r, ch * r); g.imageSmoothingEnabled = false;
}
/* Đồ lặn / bình nước / biển báo sứa (dự phòng) */
function drawGear(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-12, -26, 24, 10, '#2a6ad8'); R(-10, -24, 9, 6, '#bfe8ff'); R(1, -24, 9, 6, '#bfe8ff'); R(10, -30, 3, 14, '#f8c840'); R(-14, -10, 12, 10, '#f8c840'); R(2, -10, 12, 10, '#f8c840'); }
  else if (k === 1) { R(-5, -30, 10, 4, '#2a6ad8'); R(-7, -26, 14, 26, '#bfe8ff'); R(-6, -18, 12, 17, '#5ac0f0'); R(-4, -24, 2, 20, '#fff'); }
  else { R(-1, -14, 2, 14, '#888'); R(-12, -30, 24, 18, '#f8d040'); R(-10, -28, 20, 14, '#f8e070'); R(-5, -26, 10, 5, '#f07ab0'); for (let i = 0; i < 4; i++) R(-4 + i * 3, -21, 1, 5, '#f07ab0'); }
}
function gearS(g, I, k, cx, by, h) { if (I.beachGearSprite) cellS(g, I.beachGearSprite, 3, k, cx, by, h); else drawGear(g, k, cx, by, h); }
/* Mâm hải sản / quà lưu niệm (dự phòng) */
function drawFood(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-20, -8, 40, 8, '#b8864a'); R(-18, -14, 36, 7, '#4ab84a'); R(-14, -20, 10, 7, '#e8402a'); R(-2, -18, 10, 5, '#f8905a'); R(8, -20, 8, 6, '#e8e0c8'); R(-8, -24, 6, 5, '#e8402a'); }
  else { for (let i = 0; i < 7; i++) R(-14 + i * 4, -18 + Math.abs(3 - i), 3, 3, '#fff6f0'); R(-12, -10, 10, 8, '#f0c8a0'); R(2, -10, 8, 8, '#e8a0c0'); R(10, -14, 4, 12, '#8a5a32'); }
}
function foodS(g, I, k, cx, by, h) { if (I.seafoodSouvenirSprite) cellS(g, I.seafoodSouvenirSprite, 2, k, cx, by, h); else drawFood(g, k, cx, by, h); }
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* ---------- CẢNH LẶN: 3 bối cảnh (rạn san hô → thảm cỏ biển → vòm đá) ----------
   Nền là ảnh src/img/lan-*.webp (tranh pixel vẽ bằng tools/gen-lan-bien.html; thay bằng ảnh Gemini thì giữ nguyên tên file). Mỗi khung chỉ vẽ thêm sinh vật + bọt khí nên nhẹ máy. */
const DIVE = [0.2, 0.82];   // đoạn đang lặn của thanh tiến độ
const DIVE_SPOTS = [
  { key: 'reef', en: 'Coral reef', vi: 'Rạn san hô', m: [2, 6], fog: '30,150,190' },
  { key: 'grass', en: 'Seagrass & sea turtle', vi: 'Thảm cỏ biển & rùa biển', m: [6, 10], fog: '20,130,150' },
  { key: 'arch', en: 'Deep rock arch', vi: 'Vòm đá biển sâu', m: [10, 16], fog: '10,60,130' }
];
const UWK = 2;   // mỗi điểm vẽ = nửa điểm khung 320 (lưới 640x360) cho nét mịn
function uwPen(g) {
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * UWK) / UWK, Math.round(y * UWK) / UWK, w, h); };
  const ball = (cx, cy, rx, ry, C) => {   // khối tròn 4 sắc độ, sáng từ trên trái
    for (let y = -ry; y <= ry; y += 0.5) for (let x = -rx; x <= rx; x += 0.5) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d > 1) continue;
      const l = (-x / rx - y / ry * 1.3) * 0.5 + (((x * 2 + y * 2) & 1) ? 0.07 : -0.07);
      px(cx + x, cy + y, 0.5, 0.5, d > 0.86 && l < 0.25 ? C[0] : l > 0.42 ? C[3] : l > 0.02 ? C[2] : C[1]);
    }
  };
  return { px, ball };
}
/* --- Sinh vật: vẽ sẵn mỗi con vài dáng vào canvas nhỏ (1 lần), sau đó chỉ dán ảnh --- */
function critter(key, w, h, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const q = c.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); fn(uwPen(q), q); c.cw = w; c.ch = h; return (CACHE[key] = c);
}
const FISH = {
  clown: { C: ['#7a2a0a', '#e85f12', '#ff8a2a', '#ffc070'], fin: '#d84a0a', st: (x, y, L) => Math.abs(x - L * 0.36) < 1.2 || Math.abs(x + L * 0.05) < 1.4 || Math.abs(x + L * 0.42) < 0.9 ? '#ffffff' : 0, L: 9, h: 4.6 },
  butter: { C: ['#8a6a08', '#e8b818', '#ffde40', '#fff6a8'], fin: '#e8a810', st: (x, y, L) => Math.abs(x - L * 0.55) < 1 || Math.abs(x + L * 0.62) < 0.8 ? '#20243a' : 0, L: 7.5, h: 6 },
  tang: { C: ['#0a1c5a', '#1c4ad0', '#3a7af4', '#8ac0ff'], fin: '#ffd020', st: (x, y, L) => y < 0.6 && y > -2.4 && x < L * 0.4 && x > -L * 0.7 && !(Math.abs(y + 0.9) < 0.7 && x > -L * 0.3 && x < 0) ? '#101a48' : 0, L: 9, h: 5.4 },
  silver: { C: ['#2a5a80', '#7ab0d0', '#c0e4f4', '#ffffff'], fin: '#5a90b4', st: (x, y) => Math.abs(y) < 0.4 ? '#ffe070' : 0, L: 5, h: 1.9 },
  rose: { C: ['#6a1a5a', '#c03a9a', '#f06ac0', '#ffc0e8'], fin: '#ffa030', st: (x, y, L) => x < -L * 0.1 ? '#ffb83a' : 0, L: 6, h: 3.2 }
};
function fishImg(kind, f) {
  const F = FISH[kind], w = Math.ceil(F.L * 2 + 12), h = Math.ceil(F.h * 2 + 8);
  return critter('fish-' + kind + f, w, h, u => {
    const cx = w / 2 + 2, cy = h / 2, tw = [2.4, 1.5, 2.9][f];
    for (let i = 0; i < 5.5; i += 0.5) { const hh = 0.8 + i * 0.75 * (tw / 2.4); u.px(cx - F.L - i, cy - hh - 0.5, 0.5, hh * 2 + 1, F.C[0]); u.px(cx - F.L - i, cy - hh, 0.5, hh * 2, F.fin); }   // đuôi
    for (let i = -F.L * 0.5; i < F.L * 0.35; i += 0.5) { const q = 1 - Math.abs(i + 0.5) / (F.L * 0.55); if (q > 0) { u.px(cx + i, cy - F.h - q * 2, 0.5, q * 2 + 1.5, F.fin); u.px(cx + i, cy + F.h - 1.5, 0.5, q * 1.6 + 1.5, F.fin); } }   // vây
    for (let y = -F.h; y <= F.h; y += 0.5) for (let x = -F.L; x <= F.L; x += 0.5) {
      const ry = F.h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / F.L, 2.1)), 0.62); if (Math.abs(y) > ry) continue;
      const s = F.st(x, y, F.L), e = Math.abs(y) > ry - 0.6; u.px(cx + x, cy + y, 0.5, 0.5, e ? F.C[0] : s || (y < -ry * 0.3 ? F.C[3] : y < ry * 0.35 ? F.C[2] : F.C[1]));
    }
    u.px(cx - F.L * 0.08, cy + 0.5, 2.5, 1.5 + (f === 1 ? 0.5 : 0), F.fin);
    if (kind !== 'silver') { u.px(cx + F.L * 0.62 - 0.5, cy - 1.8, 2, 2, '#fff'); u.px(cx + F.L * 0.62 + 0.5, cy - 1.3, 1, 1, '#0a0a20'); } else u.px(cx + F.L * 0.6, cy - 0.5, 0.5, 0.5, '#0a0a20');
  });
}
function turtleImg(f) {
  return critter('turtle' + f, 56, 44, u => {
    const cx = 26, cy = 21, G = ['#1c3a20', '#4a7a3a', '#78a850', '#b8d880'], S = ['#3a2410', '#7a5220', '#a87a30', '#dcb060'], a = [-0.9, -0.1, 0.75][f];
    const flip = (x, y, L, w, an, C) => { for (let d = 0; d < L; d += 0.5) { const q = d / L, ww = w * Math.sin(Math.PI * (0.18 + q * 0.8)), X = x + Math.cos(an + q * 0.5) * d, Y = y + Math.sin(an + q * 0.5) * d; u.px(X - ww / 2 - 0.5, Y - 0.5, ww + 1, 1.5, C[0]); } for (let d = 0; d < L - 1; d += 0.5) { const q = d / L, ww = w * Math.sin(Math.PI * (0.18 + q * 0.8)), X = x + Math.cos(an + q * 0.5) * d, Y = y + Math.sin(an + q * 0.5) * d; u.px(X - ww / 2, Y, ww, 0.5, (d * 2 | 0) % 4 ? C[2] : C[3]); } };
    flip(cx - 13, cy + 2, 10, 4.5, 2.7 + a * 0.3, G);
    u.ball(cx + 19, cy - 1, 6, 4.6, G); u.px(cx + 20.5, cy - 3, 2, 2, '#fff'); u.px(cx + 21.5, cy - 2.5, 1, 1.5, '#0a0a20'); u.px(cx + 22, cy + 1.5, 3, 0.5, G[0]); u.px(cx + 12, cy - 1.5, 4, 4, G[1]);
    u.ball(cx, cy + 2, 15, 6, ['#6a5a30', '#d8c880', '#e8dca0', '#f8f0c8']); u.ball(cx, cy - 1, 16, 8.5, S);
    for (let i = -2; i <= 2; i++) { const x = cx + i * 5.6; for (let y = -6; y < 5; y += 0.5) u.px(x + Math.sin(y / 1.8 + i) * 1.1, cy + y, 0.5, 0.5, S[0]); } for (let x = -14; x < 14; x += 0.5) u.px(cx + x, cy - 1 + Math.sin(x / 2.8) * 0.8, 0.5, 0.5, S[0]);
    flip(cx + 8, cy + 4, 17, 6.5, 1.9 + a, G);
  });
}
function rayImg(f) {
  return critter('ray' + f, 76, 40, u => {
    const cx = 40, cy = 20, s = [-9, 0, 8][f], C = ['#1c2c50', '#5a7299', '#86a0c4', '#c8dcf0'];
    for (let d = 0; d < 26; d += 0.5) u.px(cx - 14 - d, cy + 1 + Math.sin(d / 7 + f) * 1.4, 1, 1, C[0]);
    for (const sd of [-1, 1]) for (let q = 0; q <= 1; q += 0.02) { const L = 15 * (1 - q) * (1 - q * 0.3) + 1, X = cx - 1 - q * 7, Y = cy + (sd < 0 ? -1 : 1) * q * 5 + s * q * q * (sd < 0 ? 1 : 1.15) + (sd < 0 ? -q * 5 : q * 3); u.px(X - L, Y - 1, L * 1.9, 2, C[0]); u.px(X - L + 1, Y - 0.5, L * 1.9 - 2, 1, sd < 0 ? C[1] : C[2]); }
    u.ball(cx, cy, 15, 4.8, C); u.px(cx - 8, cy + 2.5, 18, 1, '#d8e6f0'); u.px(cx + 13, cy - 2.5, 5, 1.5, C[1]); u.px(cx + 13, cy + 1.5, 5, 1.5, C[1]); u.px(cx + 10.5, cy - 1.5, 1.5, 1.5, '#fff'); u.px(cx + 11, cy - 1, 1, 1, '#0a0a20');
  });
}
function jellyImg(f) {
  return critter('jelly' + f, 26, 40, (u, q) => {
    const w = [9, 10, 8][f], h = [8, 7, 9][f]; q.globalAlpha = 0.85;
    for (let y = -h; y <= 1; y += 0.5) { const r = w * Math.sqrt(Math.max(0, 1 - (y * y) / (h * h))); u.px(13 - r, 11 + y, r * 2, 0.5, y < -h * 0.55 ? '#eafcff' : y < -1 ? '#b4e6ff' : '#7ab8f0'); u.px(13 - r, 11 + y, 0.5, 0.5, '#f4ffff'); u.px(13 + r, 11 + y, 0.5, 0.5, '#5a90d8'); }
    for (let k = -3; k <= 3; k++) for (let y = 12; y < 26 + (k % 2 ? 8 : 4); y += 0.5) u.px(13 + k * 2.4 + Math.sin(y / 3 + f * 2.1 + k) * 1.2, y, 0.5, 0.5, y > 24 ? '#8ac4f4' : '#d4f2ff');
    for (let k = -1; k <= 1; k++) u.px(12 + k * 3.4, 6.5, 1.8, 2, '#8cb8ff');
  });
}
/* Ảnh sinh vật giáo viên gửi (dải 6 ô): clownfish, butterflyfish, blue tang, turtle, manta ray, jellyfish */
const LIFE = ['clown', 'butter', 'tang', 'turtle', 'ray', 'jelly'];
function swimmer(g, t, kind, x, y, h, dir, ph = 0) {
  const I = DIVE_IMGS.life, k = LIFE.indexOf(kind), f = reduceMotion ? 0 : [0, 1, 2, 1][Math.floor(t / (kind === 'turtle' || kind === 'ray' ? 230 : kind === 'jelly' ? 260 : 110) + ph) % 4];
  g.save(); g.translate(x, y); g.scale(dir, 1);
  if (I && I.naturalWidth && k >= 0) {
    const cw = I.naturalWidth / 6, ch = I.naturalHeight, s = h / ch, sw = reduceMotion ? 0 : Math.sin(t / (kind === 'turtle' || kind === 'ray' ? 420 : 160) + ph);
    g.imageSmoothingEnabled = true; g.rotate(sw * 0.05); g.scale(1, kind === 'turtle' || kind === 'ray' || kind === 'jelly' ? 1 + sw * 0.05 : 1); g.drawImage(I, k * cw, 0, cw, ch, -cw * s / 2, -h / 2, cw * s, h);
  } else { const im = kind === 'turtle' ? turtleImg(f) : kind === 'ray' ? rayImg(f) : kind === 'jelly' ? jellyImg(f) : fishImg(kind, f), s = h / im.ch; g.imageSmoothingEnabled = false; g.drawImage(im, -im.cw * s / 2, -h / 2, im.cw * s, h); }
  g.restore(); g.imageSmoothingEnabled = false;
}
const across = (t, sp, ph, dir, m = 40) => { const L = W + m * 2, q = ((reduceMotion ? 0 : t * sp) + ph * L) % L; return dir > 0 ? q - m : W + m - q; };
function school(g, t, kind, n, x, y, h, dir) { for (let k = 0; k < n; k++) swimmer(g, t, kind, x + (hash(k, 7) - 0.5) * 62, y + (hash(7, k) - 0.5) * 26 + (reduceMotion ? 0 : Math.sin(t / 500 + k) * 1.5), h, dir, k); }
function kelp(g, t, x, y, h, c, c2, k) {   // cỏ biển đung đưa
  for (let i = 0; i < h; i += 2) { const s = reduceMotion ? 0 : Math.sin(t / 900 + k * 0.7 + i / 12) * (i / h) * 4; g.fillStyle = i % 6 < 2 ? c2 : c; g.fillRect(x + s, y - i, i > h - 4 ? 1 : 2, 2); }
}
const GRASS = Array.from({ length: 46 }, (_, k) => ({ x: k * 7.1 + hash(k, 2) * 5, y: 166 + hash(3, k) * 18, h: 16 + hash(k, 9) * 20 })).filter(b => b.x < 118 || b.x > 196 || b.y > 176);
function sunRays(g, t, a, c) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) { const x = 20 + k * 66 + (reduceMotion ? 0 : Math.sin(t / 1400 + k * 1.3) * 12), w = 10 + (k % 3) * 8, q = a * (0.6 + 0.4 * Math.sin(t / 1100 + k * 2)); const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, `rgba(${c},${q})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 44, 150); g.lineTo(x + 18, 150); g.fill(); }
  g.restore();
}
function bubbles(g, t, n, seed) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) { const q = (t / (3600 + (k % 4) * 700) + hash(k, seed)) % 1, x = hash(seed, k) * W + Math.sin(t / 380 + k) * 3, y = H - q * (H + 10), r = 1 + (k % 3); g.fillStyle = 'rgba(210,245,255,.28)'; g.fillRect(x - r, y - r + 0.5, r * 2, r * 2 - 1); g.fillRect(x - r + 0.5, y - r, r * 2 - 1, r * 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - r + 0.5, y - r + 0.5, 1, 1); }
}
const loadImg = src => { const i = new Image(); i.src = src; return i; };
const DIVE_IMGS = { reef: loadImg(IMG_REEF), grass: loadImg(IMG_GRASS), arch: loadImg(IMG_ARCH) };   // sau này thêm life: dải 6 sinh vật · diver: dải 3 dáng người lặn
/* Vẽ 1 bối cảnh dưới nước. i: thứ tự; q: 0→1 trong bối cảnh (nền trôi ngang nhẹ như đang bơi tới) */
function diveSpot(p, i, t, q) {
  const g = p.g, key = DIVE_SPOTS[i].key, im = DIVE_IMGS[key], z = 1.1, dx = reduceMotion ? 0 : -(W * (z - 1)) * q, dy = -(H * (z - 1)) * 0.75;
  if (im && im.naturalWidth) { g.imageSmoothingEnabled = im.naturalWidth > 700; g.drawImage(im, dx, dy, W * z, H * z); g.imageSmoothingEnabled = false; } else { g.fillStyle = `rgb(${DIVE_SPOTS[i].fog})`; g.fillRect(0, 0, W, H); }
  if (key === 'reef') {
    sunRays(g, t, 0.34, '190,250,255');
    school(g, t, 'silver', 12, across(t, 0.026, 0.1, -1, 60), 62, 6, -1);
    swimmer(g, t, 'tang', across(t, 0.03, 0.62, 1), 88, 19, 1); swimmer(g, t, 'tang', across(t, 0.03, 0.55, 1), 99, 16, 1, 2);
    swimmer(g, t, 'butter', across(t, 0.02, 0.3, -1), 116, 21, -1); swimmer(g, t, 'butter', across(t, 0.02, 0.36, -1), 106, 18, -1, 1);
    [0, 1, 2].forEach(k => swimmer(g, t, 'clown', 148 + k * 13 + Math.sin(t / 700 + k * 2) * 9, 148 + k * 5 + Math.sin(t / 420 + k) * 2, 15 - k, Math.cos(t / 700 + k * 2) > 0 ? 1 : -1, k));
  } else if (key === 'grass') {
    sunRays(g, t, 0.28, '210,255,220');
    school(g, t, 'rose', 7, across(t, 0.024, 0.7, 1, 60), 74, 11, 1);
    swimmer(g, t, 'turtle', 118 + q * 96, 104 + Math.sin(t / 700) * 4, 54, 1); swimmer(g, t, 'turtle', 46 + q * 60, 76 + Math.sin(t / 800 + 2) * 3, 28, 1, 1);
    GRASS.forEach((b, k) => kelp(g, t, b.x, b.y, b.h, k % 3 ? '#2f9a5a' : '#48b868', k % 3 ? '#1f7a48' : '#2f9a5a', k));
    swimmer(g, t, 'butter', across(t, 0.018, 0.85, -1), 138, 17, -1);
  } else {
    glow(g, 160, 84, 60 + (reduceMotion ? 0 : Math.sin(t / 900) * 5), '190,245,255', 0.3); sunRays(g, t, 0.16, '130,210,255');
    school(g, t, 'silver', 16, 160 + Math.sin(t / 1300) * 34, 80, 6, Math.cos(t / 1300) > 0 ? 1 : -1);
    swimmer(g, t, 'ray', -10 + q * 300, 116 - q * 34 + Math.sin(t / 600) * 3, 58, 1);
    [[48, 74, 34], [272, 62, 40], [236, 118, 26]].forEach(([x, y, h], k) => { glow(g, x, y, h * 0.6, '150,220,255', 0.28); swimmer(g, t, 'jelly', x + Math.sin(t / 1500 + k) * 5, y - ((reduceMotion ? 0 : t / 260) + k * 9) % 22 + 11, h, 1, k); });
    swimmer(g, t, 'tang', across(t, 0.026, 0.15, -1), 134, 16, -1);
  }
  bubbles(g, t, 16, i + 2);
}
/* Người lặn: dải 3 dáng (đạp chân 1, đạp chân 2, vẫy tay). Chưa có ảnh thì không vẽ người. */
function diver(g, t, x, y, h, wave) {
  const im = DIVE_IMGS.diver; if (!im || !im.naturalWidth) return;
  const k = wave ? 2 : reduceMotion ? 0 : Math.floor(t / 260) % 2, cw = im.naturalWidth / 3, s = h / im.naturalHeight;
  g.save(); g.translate(x, y + (reduceMotion ? 0 : Math.sin(t / 420) * 2)); g.rotate(reduceMotion ? 0 : Math.sin(t / 700) * 0.05); g.imageSmoothingEnabled = true; g.drawImage(im, k * cw, 0, cw, im.naturalHeight, -cw * s / 2, -h / 2, cw * s, h); g.restore(); g.imageSmoothingEnabled = false;
  if (!reduceMotion) for (let i = 0; i < 4; i++) { const q = (t / 1300 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${0.8 * (1 - q)})`; g.fillRect(x + cw * s * 0.36 + Math.sin(t / 200 + i) * 2, y - h * 0.3 - q * 34, 2, 2); }
}
/* q0: 0→1 suốt đoạn lặn; a: độ hiện (chìm xuống / ngoi lên bằng mặt nước dâng) */
function underwater(p, t, q0, a) {
  const g = p.g, n = DIVE_SPOTS.length, s = Math.min(n - 1e-6, Math.max(0, q0) * n), i = Math.floor(s), q = s - i, line = (1 - a) * (H + 14) - 10;
  g.save();
  if (a < 1) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, line + Math.sin(x / 16 + t / 160) * 3); g.lineTo(W, H); g.clip(); }
  diveSpot(p, i, t, q);
  if (q > 0.86 && i < n - 1) {   // chuyển bối cảnh: màn bọt khí quét ngang
    const e = (q - 0.86) / 0.14; g.save(); g.beginPath(); g.moveTo(W, 0); for (let y = 0; y <= H; y += 4) g.lineTo(W + 24 - e * (W + 48) + Math.sin(y / 11 + t / 120) * 7, y); g.lineTo(W, H); g.clip(); diveSpot(p, i + 1, t, 0); g.restore();
    for (let k = 0; k < 40; k++) { const y = hash(k, 5) * H, x = W + 24 - e * (W + 48) + Math.sin(y / 11 + t / 120) * 7 + (hash(5, k) - 0.5) * 26, r = 1 + hash(k, k) * 3.5; g.fillStyle = k % 3 ? 'rgba(235,252,255,.9)' : 'rgba(150,225,245,.9)'; g.fillRect(x - r, y - r + 0.5, r * 2, r * 2 - 1); g.fillRect(x - r + 0.5, y - r, r * 2 - 1, r * 2); }
  }
  diver(g, t, 96 + Math.sin(q0 * 9) * 14, 84 + Math.sin(q0 * 12) * 12, 58, i === 1 && q > 0.35 && q < 0.75);
  g.restore();
  if (a < 1 && a > 0) { g.fillStyle = 'rgba(255,255,255,.9)'; for (let x = 0; x <= W; x += 3) g.fillRect(x, line + Math.sin(x / 16 + t / 160) * 3 - 1, 3, 2); }   // mặt nước
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Phu Quoc Island', v: 'v1', en: 'Phu Quoc is a large and beautiful island in Vietnam. It has [clear blue waters], [sandy beaches], and [green forests]. Many people visit to enjoy nature, relax, or have fun.', vi: 'Phú Quốc là một hòn đảo lớn và đẹp ở Việt Nam. Đảo có [nước biển trong xanh], [bãi cát] và [rừng xanh]. Nhiều người đến đây để tận hưởng thiên nhiên, thư giãn hoặc vui chơi.' },
  go: { who: 'TripXL', v: 'n0', en: 'Welcome to Phu Quoc! Let’s [plan your trip] with TripXL!', vi: 'Chào mừng đến Phú Quốc! Cùng [lên kế hoạch chuyến đi] với TripXL nhé!' },
  q1: { who: 'Things to do', v: 'n1', en: 'Hold the button to [swim], [dive] and [rest on the beach]!', vi: 'Nhấn giữ nút để [bơi], [lặn] và [nằm nghỉ trên bãi biển]!' },
  a1: { who: 'Things to do', v: 'v2', en: 'There are many things to do, like [swimming], [diving], or [resting on the beach]. The weather is [warm], and the island has a [peaceful] feeling.', vi: 'Có rất nhiều việc để làm như [bơi], [lặn] hoặc [nằm nghỉ trên bãi biển]. Thời tiết [ấm áp] và hòn đảo mang cảm giác [yên bình].' },
  a2: { who: 'Night markets', v: 'v3', en: '[Fresh seafood] is very popular, and people can try different local dishes. Explore [night markets] for delicious seafood and [unique souvenirs].', vi: '[Hải sản tươi] rất được ưa chuộng và mọi người có thể thử nhiều món địa phương. Hãy khám phá [chợ đêm] để thưởng thức hải sản ngon và mua [quà lưu niệm độc đáo].' },
  q2: { who: 'Tips for travellers', v: 'n2', en: 'Tips for travellers! Visiting [temples and villages] — what should you do?', vi: 'Lời khuyên cho du khách! Khi đến [chùa chiền và làng mạc] — em nên làm gì?' },
  w0: { who: 'Gợi ý', v: 'w1', en: 'Not swimwear! [Dress modestly] at temples and villages.', vi: 'Không mặc đồ bơi! Hãy [ăn mặc kín đáo] khi đến chùa và làng.' },
  a3: { who: 'Tip 1 · Local customs', v: 'v4', en: 'Respect [local customs] by [dressing modestly] when visiting temples and villages.', vi: 'Tôn trọng [phong tục địa phương] bằng cách [ăn mặc kín đáo] khi đến chùa chiền và làng mạc.' },
  q3: { who: 'Tips for travellers', v: 'n3', en: 'At the beach in [certain seasons] — what should you do?', vi: 'Ở bãi biển vào [một số mùa nhất định] — em nên làm gì?' },
  w1: { who: 'Gợi ý', v: 'w2', en: 'No! Always follow the [safety guidelines] at beaches.', vi: 'Không được! Luôn tuân theo [hướng dẫn an toàn] ở bãi biển.' },
  a4: { who: 'Tip 2 · Safety', v: 'v5', en: 'Be [cautious of jellyfish] during certain seasons and follow [safety guidelines] at beaches.', vi: 'Hãy [cẩn thận với sứa biển] vào một số mùa và tuân theo [hướng dẫn an toàn] ở bãi biển.' },
  q4: { who: 'Tips for travellers', v: 'n4', en: 'The tropical climate is [humid] — what should you do?', vi: 'Khí hậu nhiệt đới rất [ẩm] — em nên làm gì?' },
  w2: { who: 'Gợi ý', v: 'w3', en: 'No! [Drink plenty of water] in the humid climate.', vi: 'Không được! Hãy [uống nhiều nước] trong khí hậu ẩm.' },
  a5: { who: 'Tip 3 · Climate', v: 'v6', en: 'The tropical climate can be [humid], so [drink plenty of water] while exploring the island.', vi: 'Khí hậu nhiệt đới có thể rất [ẩm], vì vậy hãy [uống nhiều nước] khi khám phá hòn đảo.' },
  fin: { who: 'TripXL postcard', v: 'v7', en: 'This island is full of [hidden beauty] waiting to be discovered. Plan your trip today with TripXL and experience the best of Phu Quoc!', vi: 'Hòn đảo đầy [vẻ đẹp ẩn giấu] đang chờ được khám phá. Hãy lên kế hoạch chuyến đi cùng TripXL và trải nghiệm những điều tuyệt vời nhất của Phú Quốc!' },
  fin2: { who: 'TripXL postcard', v: 'n5', en: 'Great! Your [Phu Quoc trip] is ready. Let’s go to the lesson game!', vi: 'Tuyệt! Chuyến đi [Phú Quốc] của em đã sẵn sàng. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const ACTS = [{ q: 0, en: 'Swimming', icon: '🏊' }, { q: DIVE[0], en: 'Diving', icon: '🤿' }, { q: DIVE[1], en: 'Resting on the beach', icon: '🏖️' }];
const TIPS = [
  { place: '🛕 Temples & villages', ok: 'DRESS MODESTLY', bad: 'WEAR SWIMWEAR', ask: 'q2', wrong: 'w0', sub: 'a3', tag: '👕 Dress modestly — respect local customs', gear: -1 },
  { place: '🏖️ At beaches in certain seasons', ok: 'BE CAUTIOUS OF JELLYFISH', bad: 'IGNORE SAFETY GUIDELINES', ask: 'q3', wrong: 'w1', sub: 'a4', tag: '🪼 Be cautious of jellyfish — follow safety guidelines', gear: 2 },
  { place: '☀️ Humid tropical climate', ok: 'DRINK PLENTY OF WATER', bad: 'SKIP WATER ALL DAY', ask: 'q4', wrong: 'w2', sub: 'a5', tag: '💧 Drink plenty of water', gear: 1 }
];
const POSTCARD = [
  { icon: '🏝️', en: 'Nature', vi: 'nước trong xanh, bãi cát, rừng xanh · ấm áp, yên bình' },
  { icon: '🤿', en: 'Things to do', vi: 'bơi, lặn, nằm nghỉ trên bãi biển · khách sạn & khu nghỉ dưỡng' },
  { icon: '🦀', en: 'Night markets', vi: 'hải sản tươi, món địa phương, quà lưu niệm độc đáo' },
  { icon: '🛡️', en: 'Tips for travellers', vi: 'ăn mặc kín đáo · cẩn thận sứa · uống nhiều nước' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, marketT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('dive');   // explore: dive → dived → market → done | tips: 0, 1, 2 → done
  const [tip, setTip] = useState(0);
  const [okTips, setOkTips] = useState([]);
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const [sub, setSub] = useState(SUBS.t1);
  const chain = (list, done) => { let t = 0; list.forEach(s => { later(t, () => say(s)); t += (s.v ? (DUR[s.v] || 1800) : 1500) + 300; }); if (done) later(t, done); };
  const go = useCallback(name => { clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'explore') { g.prog = 0; g.holding = false; g.fullT = 0; g.marketT = 0; setPct(0); setStep('dive'); setLocked(false); chain([SUBS.q1]); }
    if (scene === 'tips') { g.okT = 0; setTip(0); setOkTips([]); setStep('0'); setLocked(false); setWrong(''); chain([SUBS.q2]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin, SUBS.fin2]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, lastT = 0, lastPct = -1, bub = 0, surf = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'explore' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 11000);
        bub += dt; if (bub > 520) { bub = 0; Sound.play(g.prog > DIVE[0] && g.prog < DIVE[1] ? 'bubble' : 'splash'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) {
          g.holding = false; g.fullT = now; Sound.play('sparkle'); setStep('dived'); setLocked(true);
          chain([SUBS.a1], () => { g.marketT = performance.now(); Sound.play('unlock'); setStep('market'); chain([SUBS.a2], () => { setLocked(false); setStep('done'); }); });
        }
      }
      if (g.prog === 0) lastPct = -1;
      surf += dt; if ((S === 'title') && started.current && surf > 3200) { surf = 0; Sound.play('seaWave'); }
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || (S === 'explore' && !g.marketT) || S === 'tips') {
        const under = S === 'explore' && g.prog > DIVE[0] + 0.05 && g.prog < DIVE[1] - 0.05;   // đang ở hẳn dưới nước: khỏi vẽ bãi biển phía sau
        if (!under) { ctx.save(); ctx.translate(sh, 0); beachBg(p, I); ctx.restore();
        waves(ctx, now, seaY(I), shoreOf(I)); softClouds(ctx, now, [14, 30, 22], 0.35); }
        if (S === 'explore') {
          const q = g.prog, dive = q > DIVE[0] && q < DIVE[1] ? Math.min(1, (q - DIVE[0]) / 0.05, (DIVE[1] - q) / 0.05) : 0;
          if (dive > 0) underwater(p, now, (q - DIVE[0]) / (DIVE[1] - DIVE[0]), dive);
          if (!dive) gearS(ctx, I, 0, 290, 172, 26);
          if (g.fullT) sparkles(ctx, now, 160, 100, 50, 10);
        } else if (S === 'tips') {
          ctx.fillStyle = 'rgba(8,20,30,.35)'; ctx.fillRect(0, 0, W, H);
          const T = TIPS[st === 'done' ? 2 : Math.min(2, Number(st) || 0)];
          if (T && T.gear >= 0) { glow(ctx, 270, 130, 40, '255,240,170', 0.35); gearS(ctx, I, T.gear, 270, 168 + (reduceMotion ? 0 : Math.sin(now / 500)), 56); }
          if (g.okT && now - g.okT < 1800) sparkles(ctx, now, 160, 90, 50, 10);
        }
      } else if (S === 'explore') {   // chợ đêm mở khoá
        marketBg(p, I);
        const a = Math.min(1, (now - g.marketT) / 700);
        const LP = isDef(I.nightMarketBg, 'nightMarketBg') ? LANTERNS_DEF : LANTERNS_FB;   // đèn lồng lung linh đúng chỗ đèn trong ảnh
        if (!reduceMotion) LP.forEach(([x, y], k) => { const q = (now / 1200 + k * 0.29) % 1; glow(ctx, x, y, 7 + 3 * Math.sin(q * 6.28), '255,200,110', 0.35); });
        ctx.fillStyle = `rgba(8,6,20,${0.35 * a})`; ctx.fillRect(0, 110, W, H - 110);
        glow(ctx, 110, 140, 44 * a, '255,220,140', 0.45 * a); glow(ctx, 220, 140, 40 * a, '255,200,230', 0.45 * a);
        foodS(ctx, I, 0, 110, 172 - (1 - a) * 8, 56 * a); foodS(ctx, I, 1, 222, 172 - (1 - a) * 8, 50 * a);
        if (!reduceMotion) for (let k = 0; k < 4; k++) { const q = ((now / 1500) + k / 4) % 1; ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; ctx.fillRect(100 + k * 6 + Math.sin(now / 300 + k) * 2, 128 - q * 22, 2, 3); }   // khói hải sản nướng
        sparkles(ctx, now, 166, 140, 70, 8);
      } else if (S === 'finish') {
        marketBg(p, I); ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H);
      }
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; }
        const q = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade));
        ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < q) ctx.fillRect(x, y, 8, 8);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickTip = ok => {
    touch(); if (locked) return; clearLater(); const T = TIPS[tip];
    if (!ok) { G.current.wrongT = performance.now(); setWrong(T.bad); Sound.play('wrong'); say(SUBS[T.wrong]); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setOkTips(o => [...o, tip]); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS[T.sub]], () => {
      setLocked(false);
      if (tip < 2) { setTip(tip + 1); setStep(String(tip + 1)); say(SUBS[TIPS[tip + 1].ask]); } else setStep('done');
    });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-cyan-800 text-white shadow-[inset_-3px_-3px_0_#083344,inset_3px_3px_0_#67e8f9,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const tagS = okTag.replace('absolute ', '');
  const actOn = q => (step === 'dive' ? pct / 100 : 1) >= q;
  const dq = (pct / 100 - DIVE[0]) / (DIVE[1] - DIVE[0]) * DIVE_SPOTS.length, di = Math.floor(dq), spot = dq > 0.05 && dq < DIVE_SPOTS.length ? { ...DIVE_SPOTS[di], depth: Math.round(DIVE_SPOTS[di].m[0] + (DIVE_SPOTS[di].m[1] - DIVE_SPOTS[di].m[0]) * (dq - di)) } : null;   // nơi đang lặn + độ sâu

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: lên kế hoạch chuyến đi Phú Quốc — lặn biển, chợ đêm và lời khuyên cho du khách" />
        {scene === 'title' && <div className="absolute left-[14%] right-[14%] top-[6%] bg-black/60 border-4 border-cyan-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#0e7490]" style={{ fontSize: 'min(4.4vw, 34px)' }}>PHU QUOC ISLAND</p>
          <p className="text-cyan-200" style={{ fontSize: 'min(3vw, 22px)' }}>— TRIPXL GUIDE —</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.3vw, 16px)' }} lang="en">🌊 Clear blue waters · 🏖️ Sandy beaches · 🌴 Green forests · 🕊️ Peaceful feeling</p>
        </div>}
        {scene === 'explore' && <div className="absolute left-[3%] top-[4%] flex flex-col gap-1 items-start pointer-events-none font-pixel" data-acts style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          {ACTS.map(a => <span key={a.en} data-act={a.en} data-on={actOn(a.q) ? 1 : 0} className={`px-2 border-2 leading-tight ${actOn(a.q) ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800/80 text-slate-300 border-slate-500'}`}>{a.icon} {a.en}</span>)}
        </div>}
        {scene === 'explore' && (step === 'dive' || step === 'dived') && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={step === 'dive' ? pct : 100} style={{ right: '3%', top: '4%', fontSize: 'min(2.4vw, 17px)' }} lang="en">🤿 EXPLORE · {step === 'dive' ? pct : 100}%</p>}
        {scene === 'explore' && step === 'dive' && spot && <p className="absolute left-[3%] bottom-[4%] font-pixel text-white bg-slate-900/80 border-2 border-cyan-300 px-2 py-0.5 pointer-events-none leading-tight" data-spot={spot.key} style={{ fontSize: 'min(2.8vw, 20px)' }}><b className="text-yellow-300 font-normal" lang="en">🌊 {spot.en}</b> <span className="text-cyan-100">· {spot.vi} · {spot.depth} m</span></p>}
        {scene === 'explore' && (step === 'market' || step === 'done') && <p className={`${okTag} right-[3%] top-[4%] max-w-[56%]`} data-tag="market" style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">🦀 Night Markets: Fresh seafood & unique souvenirs</p>}
        {scene === 'tips' && <div className="absolute left-[3%] top-[4%] right-[3%] flex flex-col gap-1 items-start pointer-events-none" data-tips>
          <p className={`${tagS} bg-white`} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🧳 TIPS FOR TRAVELLERS · {step === 'done' ? 3 : tip + 1}/3</p>
          {step !== 'done' && <p className={`${tagS} bg-cyan-200 text-cyan-950`} data-place style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">{TIPS[tip].place}</p>}
          {okTips.map(i => <p key={i} className={tagS} data-tag={'tip' + i} style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">✅ {TIPS[i].tag}</p>)}
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] border-4 border-slate-900 shadow-[4px_4px_0_#000] pointer-events-none font-pixel" data-board
            style={{ backgroundImage: 'repeating-linear-gradient(45deg,#0891b2 0 8px,#fffaf0 8px 16px,#f59e0b 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-cyan-800" style={{ fontSize: 'min(3.2vw, 24px)' }} lang="en">📮 Full of hidden beauty</p>
              <p className="text-center leading-none text-amber-700" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">Experience the best of Phu Quoc with TripXL!</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
                {POSTCARD.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b><br /><span className="text-slate-600">{it.vi}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-cyan-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-cyan-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('seaWave'); go('explore'); })}>PLAN YOUR TRIP 🏝️</button>}
          {scene === 'explore' && step === 'dive' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để lặn và khám phá">
              <span className="relative">HOLD TO DIVE & EXPLORE 🤿 · {pct}%</span>
            </button>)}
          {scene === 'explore' && step === 'done' && <button className={gold} onClick={click(() => go('tips'))}>TIPS FOR TRAVELLERS 🧳 ▶</button>}
          {scene === 'tips' && step !== 'done' && !locked && [[TIPS[tip].ok, true], [TIPS[tip].bad, false]].sort((a, b) => (tip % 2 ? (a[1] ? 1 : -1) : (a[1] ? -1 : 1))).map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickTip(ok)}>{label}</button>)}
          {scene === 'tips' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}
