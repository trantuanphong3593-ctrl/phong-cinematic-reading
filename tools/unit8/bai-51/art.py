# Hoạt cảnh bài 51. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
ART={}
ART['bai-51']=dict(assets=[('mangroveBg','rung','Rừng ngập mặn Cần Giờ buổi sớm','Ảnh ngang 16:9'),('mudBankBg','bun','Bãi bùn lúc nước ròng','Ảnh ngang 16:9')],bg=['mangroveBg','mudBankBg','mangroveBg','mangroveBg'],js='''const person = (g, k, x, by, h, t, flip = 1, sh = true) => { if (!okImg(SPR[k])) return; if (sh) shadow(g, x, by, SPR[k].width / SPR[k].height * h * 0.42); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
/* Vòng sóng loang quanh vật đứng dưới nước */
function wake(g, x, y, w, t) { g.save(); g.lineWidth = 0.8; for (let k = 0; k < 2; k++) { const q = reduceMotion ? 0.4 + k * 0.3 : ((t / 2400 + k / 2) % 1); g.strokeStyle = `rgba(255,248,225,${0.55 * (1 - q)})`; g.beginPath(); g.ellipse(x, y, w * (0.5 + q), w * 0.16 * (0.5 + q), 0, 0, 7); g.stroke(); } g.restore(); }
function shimmer(g, t, y0, y1, n = 16) { if (reduceMotion) return; for (let k = 0; k < n; k++) { const a = Math.sin(t / 500 + k * 1.9); if (a < 0.2) continue; g.fillStyle = `rgba(255,240,205,${0.38 * a})`; g.fillRect(hash(k, 3) * 300 + Math.sin(t / 1300 + k) * 5, y0 + hash(k, 7) * (y1 - y0), 5 + hash(k, 5) * 11, 0.8); } }
function egret(g, x, by, h, t, flip = 1) { if (!okImg(SPR.co)) return; wake(g, x, by - 1, h * 0.42, t); sprite(g, SPR.co, x, by, h, flip, reduceMotion ? 0 : Math.max(0, Math.sin(t / 1100 + x)) * 0.05 * flip, 0); }
function monkey(g, x, by, h, t, flip = 1) { if (okImg(SPR.khi)) sprite(g, SPR.khi, x, by - (reduceMotion ? 0 : Math.max(0, Math.sin(t / 700)) * 1.2), h, flip, 0, breathe(t, x) * 2); }
/* Xuồng gỗ chở bạn học sinh và bác kiểm lâm */
function boat(g, x, y, t) {
  const b = reduceMotion ? 0 : Math.sin(t / 700) * 1.3, r = reduceMotion ? 0 : Math.sin(t / 900) * 0.012; wake(g, x, y + 11, 74, t); g.save(); g.translate(x, y + b); g.rotate(r); g.fillStyle = 'rgba(30,20,20,.3)'; g.beginPath(); g.ellipse(0, 13, 66, 4.5, 0, 0, 7); g.fill();
  person(g, 'bac', 24, 10, 66, t, 1, false); person(g, 'ban', -22, 10, 60, t, 1, false);
  g.fillStyle = '#3c2212'; g.beginPath(); g.moveTo(-74, -9); g.quadraticCurveTo(-60, 14, -42, 14); g.lineTo(42, 14); g.quadraticCurveTo(60, 14, 76, -11); g.quadraticCurveTo(46, -1, 0, -1); g.quadraticCurveTo(-46, -1, -74, -9); g.fill();
  g.fillStyle = '#8a5428'; g.beginPath(); g.moveTo(-71, -7); g.quadraticCurveTo(-57, 7, -40, 7.5); g.lineTo(40, 7.5); g.quadraticCurveTo(57, 7, 73, -9); g.quadraticCurveTo(46, 1, 0, 1); g.quadraticCurveTo(-46, 1, -71, -7); g.fill();
  g.strokeStyle = '#c98a4a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-72, -8); g.quadraticCurveTo(-46, 0, 0, 0); g.quadraticCurveTo(46, 0, 74, -10); g.stroke(); g.strokeStyle = 'rgba(60,34,18,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-58, 3); g.quadraticCurveTo(0, 6, 60, 2.4); g.stroke(); g.restore();
}
function artTitle(g, I, t) { shimmer(g, t, 128, 176); boat(g, 168, 153, t); monkey(g, 40, 122, 27, t, -1); egret(g, 288, 170, 40, t, -1); }
/* Tấm hình núi đá khô: đáp án sai ở câu hỏi */
function mountain(g, x, y, a) {
  if (a <= 0) return; const w = 92, h = 62; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x + 3, y + 3, w - 6, h - 6); g.clip();
  const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#f0b45c'); s.addColorStop(1, '#fbe6b0'); g.fillStyle = s; g.fillRect(x, y, w, h); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x + 73, y + 15, 6, 0, 7); g.fill();
  const P = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([a1, b1], i) => (i ? g.lineTo(x + a1, y + b1) : g.moveTo(x + a1, y + b1))); g.fill(); };
  P('#b98a62', [[0, 46], [16, 27], [27, 37], [44, 20], [62, 40], [78, 28], [92, 42], [92, 62], [0, 62]]); P('#8a5a3c', [[8, 62], [36, 14], [44, 24], [50, 19], [80, 62]]); P('#6a412c', [[44, 24], [50, 19], [80, 62], [52, 62]]); P('#a8734c', [[36, 14], [30, 36], [22, 62], [8, 62]]);
  g.fillStyle = '#5a3a28'; [[14, 57], [60, 56], [82, 58], [34, 59]].forEach(([a1, b1]) => g.fillRect(x + a1, y + b1, 5, 2.4)); g.restore();
}
let okAt = 0;
function artAsk(g, I, t, st) {
  if (st === 'askOk') { if (!okAt) okAt = t; } else okAt = 0;
  const e = okAt ? t - okAt : 0, k = Math.min(1, e / 700), m = Math.max(0, Math.min(1, (e - 1100) / 1900));   // chọn đúng: hình núi mờ đi; rồi khu rừng mất dần, chỉ còn bãi đất trống
  shimmer(g, t, 128, 176); if (m < 1) { egret(g, 158, 168, 42, t); monkey(g, 40, 122, 27, t, -1); }
  if (m > 0) { g.save(); g.globalAlpha = m; drawBg(g, I, 'mudBankBg'); g.fillStyle = 'rgba(92,72,52,.5)'; g.fillRect(0, 0, W, H); const s = g.createLinearGradient(0, 40, 0, 84); s.addColorStop(0, 'rgba(150,130,104,0)'); s.addColorStop(0.45, 'rgba(150,130,104,.86)'); s.addColorStop(1, 'rgba(150,130,104,0)'); g.fillStyle = s; g.fillRect(0, 40, W, 44);
    [[34, 118, 10], [92, 112, 7], [150, 134, 13], [214, 116, 8], [262, 142, 15], [300, 114, 7]].forEach(([x, y, h]) => { const p = (c, q) => { g.fillStyle = c; g.beginPath(); q.forEach(([a, b], i) => (i ? g.lineTo(x + a * h, y + b * h) : g.moveTo(x + a * h, y + b * h))); g.fill(); };
      p('#2f231a', [[-0.95, 0.06], [-0.4, -0.22], [-0.3, -0.62], [-0.12, -0.5], [0.02, -0.74], [0.16, -0.52], [0.3, -0.58], [0.4, -0.2], [0.95, 0.06], [0.35, -0.02], [0.05, 0.1], [-0.3, -0.02]]); p('#5a4636', [[-0.24, -0.5], [-0.1, -0.42], [-0.12, -0.1], [-0.28, -0.12]]); }); g.restore(); }   // gốc cây trơ
  mountain(g, 216, 58, 1 - k);
}
/* Cây trồng thành 5 hàng, hàng xa nhỏ, hàng gần lớn: [x, y, cao] theo thứ tự trồng */
const ROWS = [[106, 13, 11], [114, 17, 9], [124, 22, 8], [136, 28, 7], [149, 35, 5]], TREES = [];
ROWS.forEach(([y, h, n], r) => { for (let i = 0; i < n; i++) { const j = r % 2 ? n - 1 - i : i, x0 = r > 2 ? 74 : 44, x1 = 306; TREES.push([x0 + (x1 - x0) * (j + 0.5) / n + (hash(r, j) - 0.5) * 6, y + (hash(j, r) - 0.5) * 2, h]); } });
function artHold(g, I, t, p, moving) {
  const N = TREES.length, q = p * N, tide = Math.max(0, Math.min(1, (p - 0.74) / 0.26)), wy = 98 + 36 * tide;
  if (tide > 0) { const s = g.createLinearGradient(0, 92, 0, wy + 1); s.addColorStop(0, 'rgba(96,160,196,.0)'); s.addColorStop(0.25, 'rgba(92,154,190,.82)'); s.addColorStop(1, 'rgba(120,164,176,.72)'); g.fillStyle = s; g.beginPath(); g.moveTo(0, 92); g.lineTo(W, 92); for (let x = W; x >= 0; x -= 8) g.lineTo(x, wy + Math.sin(x / 26 + (reduceMotion ? 0 : t / 600)) * 1.6); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.1; g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = wy + Math.sin(x / 26 + (reduceMotion ? 0 : t / 600)) * 1.6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); shimmer(g, t, 100, wy - 3, 12); }
  const i = Math.min(N - 1, Math.floor(q)), T = TREES[i], hP = p >= 1 ? 62 : T[2] * 1.15 + 23, px = p >= 1 ? 262 : T[0] - hP * 0.22, py = p >= 1 ? 155 : T[1] + 1, dir = p >= 1 ? -1 : (T[1] < 110 || (T[1] > 120 && T[1] < 130) || T[1] > 143 ? 1 : -1);
  let drawn = false; const me = () => { drawn = true; const dig = moving && !reduceMotion && p < 1 ? Math.abs(Math.sin(t / 120)) * 1.8 : 0; person(g, 'ban', px, py + dig, hP, t, dir); };
  TREES.forEach(([x, y, h], n) => { const a = Math.max(0, Math.min(1, q - n)); if (!drawn && y > py) me(); if (a <= 0 || !okImg(SPR.cay)) return; const s = p >= 1 && !reduceMotion ? 1 + Math.sin(t / 500 + n) * 0.02 : 1; if (y < wy - 1 && tide > 0) wake(g, x, y, h * 0.34, t + n * 300); else shadow(g, x, y, h * 0.24); sprite(g, SPR.cay, x, y + 1, h * s * (a < 1 ? 0.35 + 0.65 * a : 1), 1, 0, 0); });
  if (!drawn) me();
  person(g, 'bac', 34, 156, 66, t); if (p >= 1) egret(g, 206, 122, 30, t, -1);
  g.save(); g.font = "15px VT323, monospace"; g.textBaseline = 'middle'; const lb = Math.round(p * 200) + ' trees', lw = g.measureText(lb).width; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(W - lw - 18, 22, lw + 10, 15); g.fillStyle = '#b8f58a'; g.fillText(lb, W - lw - 13, 30); g.restore();
}
/* Muông thú trở về: cò lội nước, khỉ trên rễ cây, cá nhảy */
function artCards(g, I, t) {
  shimmer(g, t, 150, 178); egret(g, 268, 178, 34, t, -1); wake(g, 52, 176, 22, t); g.fillStyle = '#3a2416'; g.beginPath(); g.ellipse(52, 175, 27, 3.6, 0, 0, 7); g.fill(); g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(52, 174, 26, 2.4, 0, 0, 7); g.fill(); monkey(g, 52, 175, 24, t, -1);   // khỉ ngồi trên khúc gỗ nổi
  if (!reduceMotion) for (let k = 0; k < 2; k++) { const q = ((t / 2600 + k * 0.5) % 1) / 0.42, x = 118 + k * 62; if (q > 1) { if (q < 1.7) wake(g, x + 22, 176, 9, t); continue; } const a = q * 3.1416, y = 178 - Math.sin(a) * 24; g.save(); g.translate(x + q * 22, y); g.rotate(-Math.cos(a) * 0.9); g.fillStyle = '#4a6a86'; g.beginPath(); g.ellipse(0, 0, 5.4, 2.4, 0, 0, 7); g.fill(); g.fillStyle = '#cfe4ee'; g.beginPath(); g.ellipse(0.4, 0.9, 4.2, 1.3, 0, 0, 7); g.fill(); g.fillStyle = '#4a6a86'; g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(-8.4, -2.8); g.lineTo(-8.4, 2.8); g.fill(); g.fillStyle = '#111'; g.fillRect(3, -0.9, 1, 1); g.restore(); }
}
''')
