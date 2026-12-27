# Hoạt cảnh bài 46. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
ART={}
ART['bai-46']=dict(assets=[('livingRoomBg','living','Phòng khách của bà','Ảnh ngang 16:9'),('queueStreetBg','street','Phố xếp hàng thời bao cấp','Ảnh ngang 16:9')],bg=['livingRoomBg','queueStreetBg','livingRoomBg','queueStreetBg'],js='''const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, h * 0.2); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
const GY = 170, HY = 157;   // mặt đường: cảnh câu hỏi / cảnh giữ nút (chừa chỗ cho thanh tiến độ)
/* Viên gạch có ghi tên bà, đặt dưới đất */
function brick(g, x, by, h, name) {
  if (!okImg(SPR.brick)) return; const im = SPR.brick, w = im.width / im.height * h; shadow(g, x, by, w * 0.5); g.drawImage(im, x - w / 2, by - h, w, h);
  if (name) { g.fillStyle = '#fff6e0'; g.fillRect(x - w * 0.3, by - h * 0.44, w * 0.5, h * 0.3); g.fillStyle = '#5a1f14'; [0, 1, 2, 3, 4].forEach(k => g.fillRect(x - w * 0.25 + k * w * 0.085, by - h * (k % 2 ? 0.36 : 0.33), w * 0.05, h * 0.12)); }
}
/* Trời trước lúc mặt trời mọc: xanh đậm rồi sáng dần từ phía cửa hàng */
function dawn(g, q) {
  if (q < 1) { g.fillStyle = `rgba(16,22,66,${0.42 * (1 - q)})`; g.fillRect(0, 0, W, H); }
  if (q > 0) { g.save(); g.globalCompositeOperation = 'color-dodge'; const r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, `rgb(${[128, 100, 74].map(v => Math.round(v * q))})`); r.addColorStop(1, `rgb(${[96, 86, 74].map(v => Math.round(v * q))})`); g.fillStyle = r; g.fillRect(0, 0, W, H); g.restore(); }
}
function artTitle(g, I, t) { glow(g, BRICK[0], BRICK[1], 15 + (reduceMotion ? 0 : 3 * Math.sin(t / 420)), '255,214,120', 0.45); person(g, 'ba', 92, 176, 92, t); }
let okAt = 0;
function artAsk(g, I, t, st) {
  dawn(g, 0); person(g, 'hang', 214, GY, 72, t);
  if (st === 'askOk') { if (!okAt) okAt = t; const k = Math.min(1, (t - okAt) / 420), b = reduceMotion ? 0 : k < 1 ? (1 - k * k) * 70 : Math.max(0, 5 * Math.sin((t - okAt - 420) / 60) * Math.exp(-(t - okAt - 420) / 160)); brick(g, 142, GY + 3, 16, 1); person(g, 'batre', 74 - 14 * k, GY + 2, 78, t, -1); }
  else { okAt = 0; person(g, 'batre', 112, GY + 2, 78, t); }
}
/* Hàng người nhích dần về cửa hàng; trời sáng dần */
function artHold(g, I, t, p, moving) {
  dawn(g, Math.max(0, p - 0.12) / 0.88); const step = Math.floor(p * 6) + Math.min(1, (p * 6 % 1) * 1.8), q = Math.min(1, step / 6), mv = moving && (p * 6 % 1) < 0.56, x = 52 + 150 * q;
  const a = Math.max(0, 1 - Math.max(0, p - 0.72) / 0.2);   // mấy người phía trước mua xong thì đi khỏi
  if (a > 0) { g.save(); g.globalAlpha = a; person(g, 'hang', x + 78, HY, 66, t); g.restore(); }
  shadow(g, x, HY + 1, 14); if (mv && okImg(SPR.batre)) walkerSprite(g, SPR.batre, x, HY + 1, 71, t, true, 0, 0.8); else person(g, 'batre', x, HY + 1, 71, t);
  if (p < 0.98) brick(g, x - 30, HY + 3, 12, 1);
  if (p >= 1) sack(g, x + 28, HY + 3, t);
}
/* Bao gạo */
function sack(g, x, by, t) {
  shadow(g, x, by, 13); g.fillStyle = '#6a5030'; g.fillRect(x - 11, by - 24, 22, 24); g.fillStyle = '#e2cfa0'; g.fillRect(x - 10, by - 23, 20, 22); g.fillStyle = '#c8b080'; g.fillRect(x + 5, by - 22, 5, 21); for (let k = 0; k < 5; k++) g.fillRect(x - 10, by - 19 + k * 4, 20, 0.7);
  g.fillStyle = '#6a5030'; g.fillRect(x - 7, by - 29, 14, 6); g.fillStyle = '#f0e0b8'; g.fillRect(x - 6, by - 28, 12, 4); g.fillStyle = '#b03a2a'; g.fillRect(x - 8, by - 24, 16, 1.8);
  g.fillStyle = '#ffffff'; [[-3, -13], [0, -11], [3, -13], [-1, -15], [2, -9], [-4, -9]].forEach(([a, b]) => g.fillRect(x + a, by + b, 1.6, 2.6));
}
function artCards() {}
''')
