const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Hình nhỏ: 0 đồi thông Đà Lạt, 1 núi Phú Sĩ và hoa anh đào, 2 điện thoại, 3 bóng đá, 4 mi-crô, 5 sách và bút, 6 bảng gõ phim, 7 bút lông, 8 sách giáo khoa, 9 tờ giấy bốn ô màu, 10 người nổi tiếng, 11 giường và trăng */
const icon = (g, i, x, by, h, rot = 0, a = 1) => { g.save(); g.globalAlpha *= a; frame(g, SPR.icon, 12, i, x, by, h, 1, 0, rot); g.restore(); };
/* Bảng giấy đỏ viền vàng, thả xuống theo q (0..1); rows = [[chữ, màu, cỡ]] tự thu vừa bề ngang */
function sheet(g, x, y, w, rows, q = 1) {
  const h = rows.reduce((a, r) => a + r[2] * 0.9, 0) + 9, Y = y - (1 - ease(k01(q))) * 24; g.save(); g.globalAlpha = k01(q * 1.6); g.fillStyle = 'rgba(20,8,20,.35)'; g.fillRect(x - w / 2 + 2, Y + 3, w, h);
  g.fillStyle = '#c4202c'; g.fillRect(x - w / 2, Y, w, h); g.fillStyle = '#ffd24a'; g.fillRect(x - w / 2 + 2, Y + 2, w - 4, h - 4); g.fillStyle = '#fff6dc'; g.fillRect(x - w / 2 + 3, Y + 3, w - 6, h - 6);
  g.textAlign = 'center'; g.textBaseline = 'top'; let yy = Y + 4; rows.forEach(([s, c, z]) => { txt(g, s, x, yy, z, c, w - 12); yy += z * 0.9; }); g.restore();
}
/* Chữ giữa tại x, tự thu vừa bề ngang mw */
function txt(g, s, x, y, z, c, mw = 300) { g.font = FONT(z); g.textAlign = 'center'; g.textBaseline = 'top'; const f = Math.min(1, mw / g.measureText(s).width); g.save(); g.translate(x, y + (1 - f) * z * 0.4); g.scale(f, f); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); }
/* Bóng lời nói trên đầu */
function bubble(g, x, y, s, q = 1, c = '#1d2b53') {
  if (q <= 0) return; g.save(); g.globalAlpha = k01(q); g.font = FONT(11.5); const w = g.measureText(s).width + 12, X = Math.max(3, Math.min(W - w - 3, x - w / 2)); g.fillStyle = '#1d2b53'; g.fillRect(X - 1, y - 1, w + 2, 15); g.fillStyle = '#ffffff'; g.fillRect(X, y, w, 13); g.fillStyle = '#1d2b53'; g.fillRect(x - 3, y + 14, 6, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y + 12, 4, 3); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(s, X + w / 2, y + 1); g.restore();
}
function confetti(g, t, n = 30) {
  if (reduceMotion) n = 10; for (let k = 0; k < n; k++) { const tt = reduceMotion ? 3000 : t, y = (k * 41 + tt * (0.014 + (k % 4) * 0.004)) % 190 - 6, x = (k * 67 + Math.sin(tt / 700 + k) * 10) % 324 - 2; g.fillStyle = ['#ff6b9d', '#ffd23f', '#3fc98a', '#4aa8ff', '#ff9a4d'][k % 5]; g.fillRect(x, y, 1.4 + Math.abs(Math.sin(tt / 240 + k)) * 1.8, 2); }
}
/* Bụi nắng bay chậm trong lớp */
function dust(g, t, n = 12) { if (reduceMotion) return; for (let k = 0; k < n; k++) { const x = (20 + k * 29 + Math.sin(t / 1700 + k) * 12) % 320, y = 150 - ((t * 0.006 + k * 23) % 120); g.fillStyle = `rgba(255,244,190,${0.25 + 0.25 * Math.sin(t / 600 + k)})`; g.fillRect(x, y, 1.4, 1.4); } }
const state = (t, G) => ({ ok: G.okT ? t - G.okT : 0, ask: G.step === 'ask', bad: G.wrongT && t - G.wrongT < 1500, L: G.ln, a: t - G.lnT });
const jump = (t, k = 0, h = 5) => (reduceMotion ? 0 : Math.abs(Math.sin(t / 170 + k)) * h);
const COL = ['#d0282e', '#1f63c4', '#1f8a48', '#e07a10'], DIG = ['2', '0', '2', '7'];
/* Bốn chữ số viết bằng bút lông trên bảng: n = số chữ đã viết (số lẻ = đang viết dở) */
function code(g, x, y, gap, z, n = 4, t = 0, hop = 0) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  DIG.forEach((d, i) => { const q = k01(n - i); if (q <= 0) return; const X = x + (i - 1.5) * gap, Y = y - (hop ? jump(t, i * 0.9, hop) : 0); g.save(); g.beginPath(); g.rect(X - gap / 2, y - z, gap, z * 2 * q); g.clip(); g.font = FONT(z); g.fillStyle = 'rgba(30,40,70,.18)'; g.fillText(d, X + 1.2, Y + 1.4); g.fillStyle = COL[i]; g.fillText(d, X, Y); g.restore();
    if (i && n >= i + 0.2) { g.fillStyle = '#5a6478'; g.fillRect(X - gap / 2 - 0.7, y - z * 0.36, 1.4, z * 0.68); } }); g.restore();
}
const marks = (g, t, xs, y) => xs.forEach((x, i) => { const b = reduceMotion ? 0 : Math.sin(t / 260 + i * 1.7) * 2.5; g.font = FONT(19); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#5a0a14'; g.fillText('?', x + 1, y + b + 1); g.fillStyle = '#ffe34a'; g.fillText('?', x, y + b); });
/* Sách giáo khoa đóng, có dấu gạch chéo */
function noBook(g, x, y, q) { if (q <= 0) return; g.save(); g.globalAlpha = k01(q); icon(g, 8, x, y + 15, 30); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x - 13, y - 11); g.lineTo(x + 13, y + 13); g.moveTo(x + 13, y - 11); g.lineTo(x - 13, y + 13); g.stroke(); g.strokeStyle = '#d0282e'; g.lineWidth = 3; } g.restore(); }
/* Cả nhóm học sinh: Hiếu (cao, tròn người, không đeo kính, nốt ruồi nhỏ trên má), Mina, Ben */
function pupils(g, I, t, o = {}) {
  const j = o.hop || 0, d = o.up || 0; mate(g, 'mina', 136, 174 - d, 56, t, { happy: o.happy, hop: j ? jump(t, 1, j) : 0 }); mate(g, 'ben', 178, 175 - d, 57, t, { happy: o.happy, hop: j ? jump(t, 2, j) : 0 }); hieu(g, I, 88, 176 - d, 74, t, o.pose || 0, j ? jump(t, 0, j) : 0);
}
const BX = 159.5, BY = 77, BG = 34, BZ = 50;   // tâm bảng trắng trong ảnh lớp, khoảng cách và cỡ bốn chữ số
const nameTag = (g, x, s) => { g.font = FONT(10.5); const w = g.measureText(s).width + 7; g.fillStyle = 'rgba(16,18,50,.82)'; g.fillRect(x - w / 2, 169, w, 10.5); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#ffe98a'; g.fillText(s, x, 169); };
function artTitle(g, I, t, G) {
  drawBg(g, I, 0); dust(g, t); const p = reduceMotion ? 1 : 0.5 + 0.5 * Math.sin(t / 420); glow(g, BX, BY, 70, '255,226,120', 0.2 + 0.14 * p); code(g, BX, BY, BG, BZ, 4, t, 2); sparkles(g, t, BX, BY, 62, 12); confetti(g, t, 20);
  const h = Math.sin(t / 900); pupils(g, I, t, { pose: h > 0.3 ? 1 : 0, happy: h < -0.2, up: 7 }); teacher(g, I, 236, 168, 82, t, 0); [[88, 'Hiếu'], [136, 'Mina'], [178, 'Ben'], [236, 'Mr. Phong']].forEach(a => nameTag(g, a[0], a[1]));
}
/* Cảnh 1: thầy bước vào từ cửa, đi tới bảng, quay lưng viết bốn chữ số, cả lớp ngơ ngác */
function artBoard(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); dust(g, t); if (G.x === 200) G.x = 286;
  const goal = L === 1 && !all ? 246 : 236, mv = G.x > goal; G.x = near(G.x, goal, dt * 0.026);
  const n = all || L > 2 ? 4 : L === 2 ? k01((a - T2[0]) / 480) + k01((a - T2[1]) / 480) + k01((a - T2[2]) / 480) + k01((a - T2[3]) / 480) : 0;
  if (n) code(g, BX, BY, BG, BZ, n, t, ok ? 4 : 0);
  const puz = (L === 3 && !all) || ask, joy = !!ok || (L === 4 && !all), W0 = 1500, W1 = T2[0] - 350, hx = BX - 1.5 * BG - 19, ex = BX + 1.5 * BG - 19, say = () => teacher(g, I, G.x, 174, 80, t, ok ? 1 : ask || L === 4 ? 2 : 0, mv && L > 0 && !all, s.bad);
  if (L === 2 && !all && a > W0) {
    if (a < W1) { const q = (a - W0) / (W1 - W0), k = q * q * (3 - 2 * q); teacher(g, I, 236 + (hx - 236) * k, 174 - 26 * k, 80 - 2 * k, t, 0, true); }
    else { const u = Math.max(0, Math.min(3, n - 0.0001)), i = Math.floor(u), f = u - i, b = reduceMotion ? 0 : Math.sin(t / 55) * 1.6; teacherWrite(g, I, BX + (Math.min(3, i + (f > 0.9 && i < 3 ? (f - 0.9) * 10 : 0)) - 1.5) * BG + 3 + (n < 4 ? b : 0), 0, 148, t); }
  } else if (L === 3 && !all && a < 1500) { const q = a / 1500; teacher(g, I, ex + (236 - ex) * q, 148 + 26 * q, 78 + 2 * q, t, 0, true, false, -1); }
  if (L === 2 && !all && a > W0) pupils(g, I, t, { pose: 0 }); else { pupils(g, I, t, { pose: puz ? 2 : joy ? 1 : 0, happy: joy, hop: joy ? 4 : 0 }); if (!(L === 3 && !all && a < 1500)) say(); }
  if (!all) {
    if (L === 1) { sheet(g, BX, 57, 126, [['FIRST ENGLISH LESSON', '#7a3a10', 14], ['OF THE NEW YEAR', '#b01828', 16]], a / 500); if (a > 2700) noBook(g, 209, 118, (a - 2700) / 350); }
    if (L === 3) { marks(g, t, [136, 178], 101); if (a > 2200) bubble(g, 96, 88, 'A SECRET MATHS TEST?!', (a - 2200) / 300, '#b01828'); else marks(g, t, [88], 86); }
    if (L === 4) { confetti(g, t, 26); bubble(g, 88, 87, 'WOW!', a / 300, '#1f63c4'); if (a > 1500) bubble(g, 156, 101, 'THE COOLEST WARM-UP!', (a - 1500) / 300, '#1f8a48'); }
  }
  if (ask) { marks(g, t, [136, 178], 101); marks(g, t, [88], 86); sheet(g, BX, 4, 128, [['WE THOUGHT IT WAS...', '#7a3a10', 14], ['? ? ?', '#b01828', 19]], 1); }
  if (ok) { confetti(g, t, 34); sheet(g, BX, 4, 146, [['A MATHS TEST? NO!', '#7a3a10', 14], ['IT’S A WARM-UP!', '#c4202c', 20]], ok / 400); }
}
/* Cảnh 2: bảng phóng to, giải mã từng chữ số */
const CX = [56, 124, 192, 260], LAB = ['2 PLACES', '1 BAD HABIT', '2 FAMOUS PEOPLE', '7 WORDS'], ON = { 6: 0, 7: 0, 8: 1, 9: 1, 10: 2, 11: 2, 12: 3 };
const cap = (g, s, x, y, c = '#1d2b53', z = 12) => txt(g, s, x, y, z, c, 84);
function star(g, x, y, z, c) { g.fillStyle = c; g.fillRect(x - z / 2, y - z * 1.5, z, z * 3); g.fillRect(x - z * 1.5, y - z / 2, z * 3, z); g.fillRect(x - z, y - z, z * 2, z * 2); }
const WORDS7 = ['BRAVE', 'CREATIVE', 'HEALTHY', 'HOPEFUL', '?', '?', '?'];
/* Thanh thói quen xấu tụt về 0 */
function meter(g, x, y, w, v) { g.fillStyle = '#1d2b53'; g.fillRect(x, y, w, 11); g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 1, w - 2, 9); g.fillStyle = v > 0.5 ? '#e0383e' : v > 0.15 ? '#f0a020' : '#2aa85a'; g.fillRect(x + 2, y + 2, (w - 4) * v, 7); txt(g, Math.round(v * 100) + '%', x + w / 2, y - 0.5, 12, '#1d2b53', w); }
function artDigits(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok, on = all ? 1 : ON[L] == null ? -1 : ON[L]; drawBg(g, I, 1);
  DIG.forEach((d, i) => { const act = i === on, seen = all || (L >= 5 && on >= i), z = act ? 46 : 36, y = 42 - (L === 5 && !all ? jump(t, i * 0.8, 4) : 0); if (act) { glow(g, CX[i], 43, 28, '255,214,80', 0.55 + (reduceMotion ? 0 : 0.2 * Math.sin(t / 260))); }
    g.save(); g.globalAlpha = on < 0 || act ? 1 : 0.42; g.font = FONT(z); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COL[i]; g.fillText(d, CX[i], y); g.restore(); if (i) { g.fillStyle = '#9aa4b8'; g.fillRect(CX[i] - 34.5, 28, 1.2, 38); }
    if (seen && (i !== 1 || !ask)) { g.save(); g.globalAlpha = act ? 1 : 0.5; txt(g, LAB[i], CX[i], 57, 11.5, '#1d2b53', 62); g.restore(); } });
  if (!all) {
    const p = d => ease(k01((a - d) / 420));
    if (L === 5) sheet(g, 160, 73, 170, [['EACH DIGIT = A CHALLENGE', '#b01828', 17]], a / 500);
    if (L === 6) sheet(g, 160, 73, 190, [['TWO PLACES WE WANT TO VISIT', '#b01828', 17]], a / 500);
    if (L === 7) { [[0, 112, 'DA LAT', 500], [1, 208, 'TOKYO', 1300]].forEach(([i, x, n, d]) => { const q = p(d); if (q > 0) { icon(g, i, x, 102 + (1 - q) * 8, 31, 0, q); g.save(); g.globalAlpha = q; cap(g, n, x, 102); g.restore(); } }); if (a > 2600) cap(g, '♥', 160, 78, '#e0383e', 22); }
    if (L === 8) sheet(g, 160, 73, 190, [['ONE BAD HABIT TO STOP DOING', '#b01828', 17]], a / 500);
    if (L === 9) { const v = 1 - ease(k01((a - 3300) / 2300)), sh = reduceMotion || v < 0.02 ? 0 : Math.sin(t / 50) * 0.05 * v; if (v > 0.02) icon(g, 2, 98, 113, 41, sh); else icon(g, 11, 98, 113, 41, 0, k01((a - 4900) / 300)); cap(g, 'STAYING UP LATE', 188, 73, '#1d2b53', 14); cap(g, 'SCROLLING...', 188, 84, '#1d2b53', 14); meter(g, 142, 101, 92, v); if (v < 0.02) sparkles(g, t, 98, 92, 26, 8); }
    if (L === 10) { sheet(g, 160, 79, 132, [['TWO FAMOUS PEOPLE', '#b01828', 16]], a / 500); if (a > 700) { g.save(); g.globalAlpha = p(700); const b = reduceMotion ? 0 : Math.sin(t / 300) * 1.2; icon(g, 10, 75, 107 + b, 34); icon(g, 10, 245, 107 - b, 34); g.restore(); } }
    if (L === 11) { [[3, 96, 700], [4, 128, 1700], [5, 196, 3600], [6, 230, 4500]].forEach(([i, x, d]) => { const q = p(d); if (q > 0) icon(g, i, x, 101 + (1 - q) * 8, 29, 0, q); }); if (a > 600) cap(g, 'MY DESKMATE', 112, 102, '#1f8a48'); if (a > 3500) cap(g, 'ME (HIEU)', 213, 102, '#1f63c4'); g.fillStyle = '#9aa4b8'; g.fillRect(161, 72, 1.2, 42); }
    if (L === 12) WORDS7.forEach((w, i) => { const q = p(i < 4 ? 3300 + i * 620 : 6000 + (i - 4) * 160); if (q <= 0) return; const r = i < 4 ? 0 : 1, x = r ? 118 + (i - 4) * 42 : 64 + i * 64, y = r ? 97 : 76; g.save(); g.globalAlpha = q; const ww = r ? 34 : 58; g.fillStyle = r ? '#8a94a8' : COL[i % 4]; g.fillRect(x - ww / 2, y + (1 - q) * 6, ww, 16); txt(g, w, x, y + 1.5 + (1 - q) * 6, 13.5, '#ffffff', ww - 6); g.restore(); });
  }
  if (ask) sheet(g, 160, 73, 150, [['0  =  ? ? ?', '#1f63c4', 26]], 1);
  if (ok) { sheet(g, 160, 71, 196, [['ONE BAD HABIT TO STOP DOING', '#1f63c4', 16], ['STOP + V-ING: STOP STAYING UP LATE!', '#c4202c', 14]], ok / 400); if (!reduceMotion) sparkles(g, t, 124, 43, 28, 10); }
  const joy = !!ok; mate(g, 'ben', 84, 177, 52, t, { happy: joy || L === 11, hop: joy ? jump(t, 2, 4) : 0 }); hieu(g, I, 36, 178, 68, t, ok ? 1 : ask ? 2 : L === 7 || L === 11 ? 1 : L === 9 ? 2 : L === 12 ? 3 : 0, joy ? jump(t, 0, 4) : 0); teacher(g, I, 284, 177, 70, t, ok ? 1 : 2, false, s.bad);
}
/* Cảnh 3: đổi bài với bạn, giới thiệu mục tiêu của bạn, cả lớp vui vẻ ra về */
const sheetOf = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); icon(g, 9, 0, 13, 26); g.restore(); };
function artShare(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); dust(g, t); code(g, BX, BY, BG, BZ, 4, t, ok || (L === 14 && !all) ? 4 : 0); if (ok) fireworks(g, t, G.okT + 200);
  const joy = !!ok || (L === 14 && !all), sw = L === 13 && !all;
  mate(g, 'mina', 62, 172, 55, t, { happy: joy, hop: joy ? jump(t, 1, 4) : 0 }); hieu(g, I, 114, 176, 74, t, joy ? 1 : ask ? 2 : sw && a > 3900 ? 3 : 0, joy ? jump(t, 0, 5) : 0); mate(g, 'ben', 190, 175, 58, t, { happy: joy || sw, hop: joy ? jump(t, 2, 5) : 0 }); teacher(g, I, 246, 174, 80, t, ok ? 1 : ask ? 2 : 0, false, s.bad);
  if (sw) { sheet(g, BX, 4, 120, [['SWAP PAPERS!', '#c4202c', 20]], a / 500); const q = reduceMotion ? 0.5 : (t / 1900) % 1, e = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q); if (a < 4200 || q < 0.02) { sheetOf(g, 128 + 56 * e, 134 - Math.sin(e * 3.14) * 22, e * 6.283); sheetOf(g, 184 - 56 * e, 140 + Math.sin(e * 3.14) * 9, -e * 6.283); } else bubble(g, 114, 87, 'MY FRIEND’S GOAL IS...', (a - 4200) / 300, '#1f63c4'); }
  if (L === 14 && !all) { confetti(g, t, 30); sheet(g, BX, 4, 136, [['READY FOR 2027!', '#c4202c', 21]], a / 500); if (a < 3600) icon(g, 7, 216, 124 + (reduceMotion ? 0 : Math.sin(t / 260) * 3), 30, 0, k01(a / 400)); }
  if (ask) sheet(g, BX, 4, 132, [['AFTER WRITING, THEY...', '#7a3a10', 14], ['? ? ?', '#b01828', 19]], 1);
  if (ok) { sheet(g, BX, 4, 150, [['HAPPY NEW YEAR 2027!', '#c4202c', 20]], ok / 400); confetti(g, t, 40); }
}
const ART = [artBoard, artDigits, artShare];
