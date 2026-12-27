# Hoạt cảnh bài 47. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
ART={}
ART['bai-47']=dict(assets=[('mirrorBg','mirror','Cánh đồng muối mùa mưa (tấm gương)','Ảnh ngang 16:9'),('drySaltBg','dry','Cánh đồng muối mùa khô','Ảnh ngang 16:9')],bg=['mirrorBg','drySaltBg','mirrorBg','drySaltBg'],js='''const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, h * 0.2); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
/* Người / chim đứng trên mặt nước: có bóng lộn ngược và vòng sóng dưới chân */
function onWater(g, k, x, by, h, t, flip = 1) {
  const im = SPR[k]; if (!okImg(im)) return; const w = im.width / im.height * h, rh = Math.min(h, H - by) ;
  g.save(); g.beginPath(); g.rect(0, by, W, H - by); g.clip(); g.globalAlpha = 0.38; g.translate(x, by); g.scale(flip, -1); g.drawImage(im, -w / 2, -h, w, h); g.restore();
  g.save(); g.globalAlpha = 0.5; g.fillStyle = '#eaf6ff'; const m = reduceMotion ? 0 : t / 700;
  for (let y = 2; y < rh; y += 5) g.fillRect(x - w * 0.55 + Math.sin(m + y) * 2, by + y, w * 1.1, 0.6);
  g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; for (let i = 0; i < 2; i++) { const q = reduceMotion ? 0.5 + i * 0.3 : (t / 2600 + i / 2) % 1; g.globalAlpha = 0.55 * (1 - q); g.beginPath(); g.ellipse(x, by, w * (0.25 + 0.5 * q), w * (0.05 + 0.1 * q), 0, 0, 7); g.stroke(); }
  g.restore(); sprite(g, im, x, by, h, flip, 0, breathe(t, x));
}
const GY = 166, HY = 156;   // mặt đất: cảnh câu hỏi / cảnh giữ nút (chừa chỗ cho thanh tiến độ)
function artTitle(g, I, t) { [[214, 116, 17], [234, 120, 20], [262, 117, 18]].forEach(([x, y, h], i) => onWater(g, 'hac', x, y, h, t + i * 900, i === 1 ? -1 : 1)); onWater(g, 'rosa', 92, 158, 84, t); }
/* Hồ nước xưa bốc hơi, để lại muối */
let okAt = 0;
function artAsk(g, I, t, st) {
  hill(g, 278, 1);
  if (st === 'askOk') {
    if (!okAt) okAt = t; const k = Math.min(1, (t - okAt) / 3600), a = k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88, top = 93 + 60 * Math.max(0, k - 0.12);
    if (a > 0) { g.save(); g.globalAlpha = 0.62 * a; g.fillStyle = '#3f9fdc'; g.fillRect(0, top, W, H - top); g.globalAlpha = 0.5 * a; g.fillStyle = '#d8f2ff'; for (let i = 0; i < 26; i++) { const y = top + 3 + hash(i, 3) * (H - top); g.fillRect((hash(i, 7) * W + (reduceMotion ? 0 : t / 60)) % W, y, 6 + (y - top) * 0.2, 1); } g.restore(); }
    if (!reduceMotion && k < 1) { g.save(); g.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const q = (t / 1700 + hash(i, 1)) % 1, x = hash(i, 5) * W + Math.sin(t / 400 + i) * 4; g.globalAlpha = 0.55 * (1 - q) * Math.min(1, k * 5) * (1 - k * 0.6); const r = 2 + q * 4; g.fillRect(Math.round(x - r / 2), Math.round(top + 26 + hash(i, 9) * 40 - q * 70), r, r); } g.restore(); }
    if (k > 0.55) { g.save(); for (let i = 0; i < 24; i++) { const z = reduceMotion ? 1 : (Math.sin(t / 260 + i * 2.1) + 1) / 2; g.globalAlpha = (k - 0.55) / 0.45 * z; g.fillStyle = '#ffffff'; const x = hash(i, 21) * W, y = 104 + hash(i, 22) * 72; g.fillRect(x - 1.5, y, 4, 1); g.fillRect(x, y - 1.5, 1, 4); } g.restore(); }
  } else okAt = 0;
  person(g, 'rosa', 78, GY, 82, t);
}
/* Ngọn đồi Incahuasi phía chân trời; z = độ lớn (xe chạy tới gần thì đồi lớn dần) */
const HZ = 91.6;
function hill(g, x, z) { const im = SPR.doi; if (!okImg(im)) return; const h = 14 * z, w = im.width / im.height * h; g.save(); g.imageSmoothingEnabled = true; g.drawImage(im, x - w / 2, HZ - h + 0.6, w, h); g.fillStyle = 'rgba(110,120,150,.35)'; g.fillRect(x - w * 0.46, HZ + 0.4, w * 0.92, 0.5 + z * 0.35); g.restore(); }
/* Xe chạy qua cánh đồng muối tới đồi Incahuasi: bụi muối bay sau xe, vệt đất trôi ngược lại */
function artHold(g, I, t, p, moving) {
  const x = 52 + 74 * p, h = 48, by = HY, run = moving && !reduceMotion, w = okImg(SPR.jeep) ? SPR.jeep.width / SPR.jeep.height * h : 84, b = run ? Math.sin(t / 45) * 0.6 : 0;
  hill(g, 278 - 42 * p, 1 + 2.5 * p * p);
  g.save(); if (run) { g.fillStyle = 'rgba(120,134,170,.45)'; for (let i = 0; i < 12; i++) { const d = hash(i, 11), y = 104 + d * 62, v = 0.05 + d * 0.16, q = (hash(i, 12) * 420 - t * v) % 420; g.fillRect((q + 420) % 420 - 50, y, 14 + d * 26, 0.8 + d * 0.8); } }
  g.fillStyle = 'rgba(120,130,160,.4)'; if (p > 0.01) { g.fillRect(0, by - 2.5, x - w * 0.28, 1); g.fillRect(0, by + 0.6, x - w * 0.28, 1.2); }   // vết bánh xe
  if (run) { g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { const q = (t / 700 + hash(i, 2)) % 1, r = 2 + q * 7; g.globalAlpha = 0.85 * (1 - q); g.fillRect(x - w * 0.42 - q * 44, by - 2 - q * 14 * hash(i, 4) - r / 2, r, r); } }
  g.restore(); shadow(g, x, by, w * 0.44); if (okImg(SPR.jeep)) sprite(g, SPR.jeep, x, by + b, h, 1, 0, 0);
  if (p >= 1) person(g, 'rosa', x + w * 0.5 + 17, HY + 1, 62, t);
}
/* Ba thẻ: đàn hồng hạc thấp thoáng phía sau */
function artCards(g, I, t) { [[24, 176, 25], [46, 178, 27], [108, 177, 25], [214, 178, 27], [276, 176, 25], [299, 178, 27]].forEach(([x, y, h], i) => person(g, 'hac', x, y, h, t + i * 700, i % 2 ? -1 : 1)); }
''')
