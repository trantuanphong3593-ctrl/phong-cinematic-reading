# Hoạt cảnh bài 48. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
ART={}
ART['bai-48']=dict(assets=[('bakeryStreetBg','street','Khu phố buổi sáng, tiệm bánh','Ảnh ngang 16:9'),('crossroadsBg','cross','Ngã tư, cổng trường','Ảnh ngang 16:9')],bg=['bakeryStreetBg','crossroadsBg','crossroadsBg','bakeryStreetBg'],js='''const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, SPR[k].width / SPR[k].height * h * 0.42); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
const GY = 153;   // vỉa hè trước tiệm bánh
/* Một người (hoặc một hàng học sinh) đang đi bộ: nhún nhẹ, chân đong đưa */
function walk(g, k, x, by, h, t, on, ph = 0) { if (!okImg(SPR[k])) return; shadow(g, x, by, SPR[k].width / SPR[k].height * h * 0.42); if (on && !reduceMotion) walkerSprite(g, SPR[k], x, by, h, t, true, 0.6, ph); else sprite(g, SPR[k], x, by, h, 1, 0, breathe(t, x)); }
/* Cả "xe buýt đi bộ": chú Bình đi cuối, học sinh ở giữa, cô Thu đi đầu; ban = số bạn đã nhập thêm */
function team(g, x, by, s, t, on, ban = 0) {
  const j = Math.min(1, ban); walk(g, 'binh', x - (62 + 46 * j) * s, by, 66 * s, t, on, 1.4); if (ban > 0) { g.save(); g.globalAlpha = Math.min(1, ban); walk(g, 'ban', x - 63 * s, by + 1, 50 * s, t, on, 2.2); g.restore(); }
  walk(g, 'nhom', x + 6 * s, by + 1, 54 * s, t, on, 0); walk(g, 'thu', x + 56 * s, by, 65 * s, t, on, 0.7);
}
function artTitle(g, I, t) { team(g, 172, 156, 0.98, t, false, 1); }
let okAt = 0;
function artAsk(g, I, t, st) {
  if (st === 'askOk') { if (!okAt) okAt = t; } else okAt = 0;
  const k = okAt ? Math.min(1, (t - okAt) / 1600) : 0, bx = 236 + 180 * k * k;   // chọn đúng: xe buýt thật chạy đi, cả nhóm nhảy lên mừng
  const hop = okAt && !reduceMotion && t - okAt < 1800 ? Math.abs(Math.sin((t - okAt) / 170)) * 7 * (1 - (t - okAt) / 1800) : 0;
  team(g, 76, GY - hop, 0.88, t, false, 0);
  if (okImg(SPR.bus) && bx < 415) { const h = 70, w = SPR.bus.width / SPR.bus.height * h, b = k && !reduceMotion ? Math.sin(t / 40) * 0.6 : 0; shadow(g, bx, 178, w * 0.46); sprite(g, SPR.bus, bx, 178 + b, h, 1); }
}
/* Đi từ tiệm bánh (nền 1) sang ngã tư, tới cổng trường (nền 2): nền trôi ngang rồi cả nhóm đi qua vạch */
function artHold(g, I, t, p, moving) {
  const q = Math.min(1, p / 0.55), e = q * q * (3 - 2 * q), off = Math.round(W * e * 2) / 2;
  const LAP = 48, A = I.bakeryStreetBg, B = I.crossroadsBg;   // hai nền chồng nhau LAP rồi hoà dần vào nhau
  if (B && off > 0) cover(g, B, W - off, 0, W, H);
  if (A && off < W) { g.save(); g.beginPath(); g.rect(0, 0, off > 0 ? Math.max(0, W - off) : W, H); g.clip(); cover(g, A, off > 0 ? LAP * Math.min(1, off / LAP) - off : 0, 0, W, H); g.restore();
    if (off > 0) for (let k = 0; k < 24; k++) { g.save(); g.globalAlpha = 1 - (k + 0.5) / 24; g.beginPath(); g.rect(W - off + k * LAP * Math.min(1, off / LAP) / 24, 0, LAP * Math.min(1, off / LAP) / 24 + 0.25, H); g.clip(); cover(g, A, LAP * Math.min(1, off / LAP) - off, 0, W, H); g.restore(); } }
  const v = Math.max(0, (p - 0.55) / 0.45), x = 112 + 122 * v, by = GY - 4 - 14 * Math.min(1, v * 3) - 13 * Math.max(0, (v - 0.7) / 0.3), s = 0.84 - 0.12 * v;   // xuống lòng đường, đi trên vạch rồi vào cổng trường
  const ban = Math.max(0, Math.min(1, (p - 0.2) / 0.1)); if (ban > 0 && ban < 1 && !reduceMotion) glow(g, x - 52, by - 22, 26, '255,240,150', 0.6 * (1 - ban));   // các bạn nhập thêm dọc đường
  if (off > W * 0.7 && !reduceMotion) glow(g, W - off + 45.5, 72, 12 + 3 * Math.sin(t / 200), '90,255,150', 0.5);   // đèn xanh cho người đi bộ
  team(g, x, by, s, t, moving, ban);
}
/* Ba thẻ: cả nhóm nhỏ xíu đi ngang phía dưới */
function artCards(g, I, t) { const x = reduceMotion ? 160 : ((t / 42) % 460) - 70; team(g, x, 177, 0.42, t, true, 1); }
''')
