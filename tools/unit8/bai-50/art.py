# Hoạt cảnh bài 50. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
ART={}
ART['bai-50']=dict(assets=[('grasslandBg','steppe','Thảo nguyên Mông Cổ mùa hè','Ảnh ngang 16:9'),('insideGerBg','trong','Trong lều buổi tối, bếp lửa ấm','Ảnh ngang 16:9')],bg=['grasslandBg','grasslandBg','insideGerBg','grasslandBg'],js='''const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, SPR[k].width / SPR[k].height * h * 0.42); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
const GH = 84;   // chiều cao căn lều trên màn (khung 320x180)
/* Vẽ lều (khung gỗ hoặc lều xong), chỉ hiện phần từ mặt đất lên tới tỉ lệ up (0..1) */
function hut(g, k, x, by, h, up = 1) { const im = SPR[k]; if (!okImg(im) || up <= 0) return; const w = im.width / im.height * h; g.save(); if (up < 1) { g.beginPath(); g.rect(x - w / 2 - 4, by - h * up, w + 8, h * up + 4); g.clip(); } sprite(g, im, x, by, h, 1, 0, 0); g.restore(); }
function hutShadow(g, x, by, h) { if (okImg(SPR.leu)) shadow(g, x, by - 1, SPR.leu.width / SPR.leu.height * h * 0.52); }
/* Khói bếp bay lên từ đỉnh lều */
function smoke(g, x, y, t) { if (reduceMotion) return; for (let k = 0; k < 6; k++) { const q = ((t / 2600 + k / 6) % 1), r = 2 + q * 6; g.fillStyle = `rgba(245,245,250,${0.42 * (1 - q)})`; g.beginPath(); g.arc(x + Math.sin(q * 5 + k) * 3 + q * 12, y - q * 34, r, 0, 7); g.fill(); } }
/* Dê gặm cỏ: đứng yên, lâu lâu cúi đầu */
function goat(g, x, by, h, t, ph = 0, flip = 1) { if (!okImg(SPR.de)) return; const c = reduceMotion ? 0 : Math.max(0, Math.sin(t / 900 + ph)) * 0.05; shadow(g, x, by, SPR.de.width / SPR.de.height * h * 0.4); sprite(g, SPR.de, x, by, h, flip, -c * flip, 0); }
/* Nhà gạch cao: đáp án sai ở câu hỏi */
function brickHouse(g, x, by, a) {
  if (a <= 0) return; const w = 50, h = 104, L = Math.round(x - w / 2), T = by - h; g.save(); g.globalAlpha = a; shadow(g, x, by, 32);
  g.fillStyle = '#7d2f22'; g.fillRect(L, T, w, h); g.fillStyle = '#b4503a'; g.fillRect(L + 1.5, T + 1.5, w - 3, h - 3);
  for (let r = 0; r < 25; r++) { g.fillStyle = '#8f3a2b'; g.fillRect(L + 1.5, T + 1.5 + r * 4, w - 3, 0.7); for (let c = 0; c < 7; c++) g.fillRect(L + 4 + c * 7 + (r % 2) * 3.5, T + 1.5 + r * 4, 0.7, 4); }
  g.fillStyle = 'rgba(40,10,20,.22)'; g.fillRect(x + w / 2 - 10, T, 10, h);
  g.fillStyle = '#4a3a44'; g.fillRect(L - 3, T - 5, w + 6, 7); g.fillStyle = '#6a5866'; g.fillRect(L - 3, T - 5, w + 6, 2);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const X = L + 8 + c * 21, Y = T + 9 + r * 20; g.fillStyle = '#f0e6d2'; g.fillRect(X - 1.5, Y - 1.5, 16, 14); g.fillStyle = '#5a9bc8'; g.fillRect(X, Y, 13, 11); g.fillStyle = '#a8d8f0'; g.fillRect(X, Y, 5, 5); g.fillStyle = '#f0e6d2'; g.fillRect(X + 6, Y, 1.2, 11); }
  g.fillStyle = '#3b2418'; g.fillRect(x - 6, by - 17, 12, 17); g.fillStyle = '#6b4128'; g.fillRect(x - 4.5, by - 15.5, 9, 15.5); g.fillStyle = '#f2c14e'; g.fillRect(x + 2, by - 8, 1.6, 1.6); g.restore();
}
function artTitle(g, I, t) { hutShadow(g, 116, 153, GH); hut(g, 'leu', 116, 153, GH); smoke(g, 116, 153 - GH + 2, t); person(g, 'tuya', 206, 163, 62, t); person(g, 'ban', 238, 165, 62, t, -1); goat(g, 284, 156, 30, t); goat(g, 34, 168, 30, t, 2, -1); }
let okAt = 0;
function artAsk(g, I, t, st) {
  if (st === 'askOk') { if (!okAt) okAt = t; } else okAt = 0;
  const k = okAt ? Math.min(1, (t - okAt) / 900) : 0, hop = okAt && !reduceMotion && t - okAt < 1500 ? Math.abs(Math.sin((t - okAt) / 190)) * 6 * (1 - (t - okAt) / 1500) : 0;
  hutShadow(g, 88, 152, GH); if (k > 0) glow(g, 88, 112, 74, '255,240,170', 0.45 * k); hut(g, 'leu', 88, 152 - hop * 0.3, GH); smoke(g, 88, 152 - GH + 2, t);
  brickHouse(g, 252, 152 + k * 10, 1 - k);   // chọn đúng: toà nhà gạch mờ đi, còn lại căn lều
  person(g, 'ban', 176, 166 - hop, 62, t, okAt || Math.sin(t / 1400) > 0 ? -1 : 1); if (k > 0) { g.save(); g.globalAlpha = k; goat(g, 262, 156, 30, t); g.restore(); }
}
/* Dựng lều: khung gỗ mọc lên trước, rồi phủ vải nỉ từ dưới lên; trời ngả chiều dần, xong thì bếp đỏ lửa */
function artHold(g, I, t, p, moving) {
  const a = Math.min(1, p / 0.45), b = Math.max(0, Math.min(1, (p - 0.5) / 0.48)), X = 160, by = 148;
  if (p > 0) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, `rgba(255,120,60,${0.26 * p})`); s.addColorStop(0.55, `rgba(255,190,90,${0.3 * p})`); s.addColorStop(1, `rgba(120,50,60,${0.16 * p})`); g.fillStyle = s; g.fillRect(0, 0, W, H); }
  goat(g, 292, 138, 25, t, 1); goat(g, 268, 143, 27, t, 3);
  if (a > 0) hutShadow(g, X, by, GH);
  if (b < 1) hut(g, 'khung', X, by, GH, a); hut(g, 'leu', X, by, GH, b);
  if (b > 0 && b < 1) { const w = okImg(SPR.leu) ? SPR.leu.width / SPR.leu.height * GH : 120, y = by - GH * b, r = b < 0.55 ? 1 : 1 - (b - 0.55) / 0.45 * 0.8; g.fillStyle = '#b9ab90'; g.fillRect(X - w * r / 2, y - 1.6, w * r, 3.2); g.fillStyle = '#fff8e6'; g.fillRect(X - w * r / 2, y - 1.6, w * r, 1.3); }   // mép cuộn vải nỉ
  if (moving && !reduceMotion && p < 1) for (let k = 0; k < 5; k++) { const q = ((t / 520 + k / 5) % 1); g.fillStyle = `rgba(226,206,150,${0.6 * (1 - q)})`; g.beginPath(); g.arc(X + (k % 2 ? 1 : -1) * (60 + q * 16 + k * 2), by - q * 9, 1.5 + q * 3, 0, 7); g.fill(); }
  const n = moving && !reduceMotion && p < 1 ? 1 : 0, u = n * Math.abs(Math.sin(t / 130)) * 3, v = n * Math.abs(Math.sin(t / 130 + 1.6)) * 3;
  person(g, 'tuya', 66, by + 6 - u, 60, t); person(g, 'ban', 246, by + 7 - v, 60, t, -1);
  if (p >= 1) { glow(g, X, by - 20, 26, '255,190,90', reduceMotion ? 0.5 : 0.45 + 0.1 * Math.sin(t / 160)); smoke(g, X, by - GH + 2, t); }
}
/* Trong lều buổi tối: ánh bếp lập loè, nốt nhạc bay lên */
function artCards(g, I, t) {
  glow(g, STOVE[0], STOVE[1], 46, '255,170,70', reduceMotion ? 0.35 : 0.32 + 0.1 * Math.sin(t / 120) * Math.sin(t / 310));
  person(g, 'tuya', 106, 179, 30, t); person(g, 'ban', 208, 179, 30, t, -1);
  if (!reduceMotion) { g.save(); g.font = 'bold 13px VT323, monospace'; g.textAlign = 'center'; for (let k = 0; k < 4; k++) { const q = ((t / 3200 + k / 4) % 1); g.globalAlpha = Math.sin(q * 3.14); g.fillStyle = k % 2 ? '#ffe27a' : '#9be7ff'; g.fillText(k % 2 ? '♪' : '♫', 60 + k * 66 + Math.sin(q * 7 + k) * 6, 88 - q * 52); } g.restore(); }
}
const STOVE = [157, 156];
''')
