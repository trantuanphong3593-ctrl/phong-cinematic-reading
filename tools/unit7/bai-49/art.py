# Hoạt cảnh bài 49. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
ART={}
ART['bai-49']=dict(assets=[('filmSetBg','room','Phòng khách làm phim trường','Ảnh ngang 16:9'),('schoolHallBg','hall','Hội trường chiếu phim','Ảnh ngang 16:9')],bg=['filmSetBg','filmSetBg','schoolHallBg','filmSetBg'],js='''const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, SPR[k].width / SPR[k].height * h * 0.42); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
const GY = 160, HY = 146;   // sàn nhà: cảnh câu hỏi / cảnh giữ nút (chừa chỗ cho thanh tiến độ)
/* Đường vụn bánh mì có sẵn trong ảnh nền; lit = số cụm đã sáng lên */
const CRUMB = [[112, 149], [136, 147], [160, 145], [184, 144.5], [208, 143.5], [230, 142], [249, 140]];
function crumbs(g, t, lit = 0) {
  CRUMB.forEach(([x, y], i) => { if (i >= lit) return; glow(g, x, y, 11, '255,236,130', reduceMotion ? 0.75 : 0.6 + 0.25 * Math.sin(t / 160 + i));
    for (let k = 0; k < 5; k++) { const a = hash(i, k) * 6.3, r = 1 + hash(k, i + 9) * 5; g.fillStyle = '#6a3c18'; g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.45 + 0.6, 2, 1.4); g.fillStyle = k % 2 ? '#f2cf8a' : '#dca75c'; g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.45, 2, 1.4); } });
}
function sandwich(g, x, by, h) { if (okImg(SPR.banh)) sprite(g, SPR.banh, x, by, h, 1, 0, 0); }
function artTitle(g, I, t) { crumbs(g, t); person(g, 'dd', 62, 172, 88, t); person(g, 'khoa', 166, 164, 86, t); person(g, 'bong', 258, 152, 38, t); }
let okAt = 0;
function artAsk(g, I, t, st) {
  if (st === 'askOk') { if (!okAt) okAt = t; } else okAt = 0;
  const k = okAt ? Math.min(1, (t - okAt) / 2600) : 0; crumbs(g, t, okAt ? Math.ceil(k * CRUMB.length + 0.01) : 0);   // chọn đúng: lần theo vụn bánh tới chú chó
  if (k > 0.75) sandwich(g, 292, 141, 13);
  person(g, 'bong', 258, 152, 40, t); const x = 84 + 118 * k;
  if (k > 0 && k < 1 && !reduceMotion && okImg(SPR.khoa)) { shadow(g, x, GY, 14); walkerSprite(g, SPR.khoa, x, GY, 86, t, true); } else person(g, 'khoa', x, GY, 86, t);
  if (k > 0.85) { g.save(); g.fillStyle = '#000'; g.fillRect(250, 87, 12, 19); g.fillStyle = '#ffd23f'; g.fillRect(251, 88, 10, 17); g.fillStyle = '#b01818'; g.fillRect(254.5, 90, 3, 8); g.fillRect(254.5, 100, 3, 3); g.restore(); }   // dấu chấm than
}
/* Quay phim 12 lần: khung ngắm điện thoại, đèn REC, bảng clapper sập giữa hai lần quay; Khoa cứ nhìn chú chó là bật cười */
function artHold(g, I, t, p, moving) {
  const take = Math.min(12, 1 + Math.floor(p * 11.999)), q = (p * 12) % 1, fun = moving && !reduceMotion && q > 0.45 && p < 1;
  crumbs(g, t); person(g, 'bong', 236, HY - 1, 42, t);
  const hop = fun ? Math.abs(Math.sin(t / 70)) * 2.4 : 0; if (okImg(SPR.khoa)) { shadow(g, 158, HY, 15); sprite(g, SPR.khoa, 158, HY - hop, 82, 1, fun ? Math.sin(t / 90) * 0.045 : 0, breathe(t, 158)); }
  person(g, 'dd', 48, HY + 6, 86, t);
  if (fun) { g.save(); g.font = "bold 17px VT323, monospace"; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = '#1a1020'; [['HA', 180, 74], ['HA!', 193, 60]].forEach(([w, x, y], i) => { const d = Math.sin(t / 90 + i * 2) * 2; g.strokeText(w, x, y + d); g.fillStyle = i ? '#ffe14a' : '#ffffff'; g.fillText(w, x, y + d); }); g.restore(); }
  // khung ngắm
  g.save(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; const L = 92, T = 36, R2 = 306, B2 = 143, c = 12; g.beginPath(); [[L, T, 1, 1], [R2, T, -1, 1], [L, B2, 1, -1], [R2, B2, -1, -1]].forEach(([x, y, a, b]) => { g.moveTo(x + a * c, y); g.lineTo(x, y); g.lineTo(x, y + b * c); }); g.stroke();
  if (moving ? (reduceMotion || Math.floor(t / 400) % 2 === 0) : false) { g.fillStyle = '#ff2b2b'; g.beginPath(); g.arc(L + 9, T + 9, 3.2, 0, 7); g.fill(); }
  g.font = "13px VT323, monospace"; g.textBaseline = 'middle'; const lb = 'TAKE ' + take + ' / 12', lw = g.measureText(lb).width; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(L + 16, T + 2, lw + 8, 14); g.fillStyle = '#ffffff'; g.fillText(lb, L + 20, T + 9.5); g.restore();
  // bảng clapper sập
  if (moving && q < 0.4 && p < 1) { const a = q < 0.2 ? -0.5 * (1 - q / 0.2) : 0; g.save(); g.translate(206, 118); g.fillStyle = '#11131c'; g.fillRect(-17, -15, 34, 22); g.fillStyle = '#e8e8f0'; g.fillRect(-14, -9, 28, 1); g.fillRect(-14, -3, 28, 1); g.fillRect(-2, -9, 1, 13); g.translate(-17, -16); g.rotate(a); g.fillStyle = '#11131c'; g.fillRect(0, -6, 34, 6); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(3 + i * 8, 0); g.lineTo(7 + i * 8, 0); g.lineTo(10 + i * 8, -6); g.lineTo(6 + i * 8, -6); g.fill(); } g.restore(); }
}
/* Chiếu phim ở hội trường: màn hình sáng nhấp nháy, trên màn là Khoa và Bông */
function artCards(g, I, t) { const f = reduceMotion ? 0.5 : 0.42 + 0.12 * Math.sin(t / 90) * Math.sin(t / 370); glow(g, 160, 68, 110, '200,220,255', f * 0.6); g.save(); g.globalAlpha = 0.95; if (okImg(SPR.khoa)) sprite(g, SPR.khoa, 143, 90, 48, 1, reduceMotion ? 0 : Math.sin(t / 160) * 0.03, 0); if (okImg(SPR.bong)) sprite(g, SPR.bong, 183, 90, 24, 1, 0, 0); g.restore(); }
''')
