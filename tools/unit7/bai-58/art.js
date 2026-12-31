const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Hình nhỏ: 0 đồng hồ bấm giờ, 1 ít xu, 2 chồng xu cao, 3 biển dừng, 4 bản đồ, 5 thẻ tàu, 6 đèn đỏ, 7 ngón cái */
const icon = (g, i, x, by, h, rot = 0, a = 1) => { g.save(); g.globalAlpha *= a; frame(g, SPR.icon, 8, i, x, by, h, 1, 0, rot); g.restore(); };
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
const marks = (g, t, xs, y) => xs.forEach((x, i) => { const b = reduceMotion ? 0 : Math.sin(t / 260 + i * 1.7) * 2.5; g.font = FONT(19); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#5a0a14'; g.fillText('?', x + 1, y + b + 1); g.fillStyle = '#ffe34a'; g.fillText('?', x, y + b); });
/* Xe cộ: ảnh vẽ quay sang phải, fl = -1 thì quay sang trái. x = tâm, by = mặt đường, w = bề ngang */
function xe(g, k, x, by, w, fl = 1, t = 0, run = false) { const im = SPR[k]; if (!okImg(im)) { g.fillStyle = { taxi: '#d0282e', tram: '#1f7a50', bus: '#c4302c', tau: '#b8c0cc' }[k]; g.fillRect(x - w / 2, by - w * 0.36, w, w * 0.34); return; } frame(g, im, 1, 0, x, by - (run && !reduceMotion ? Math.abs(Math.sin(t / 90 + w)) * 0.7 : 0), w * im.naturalHeight / im.naturalWidth, fl); }
const pop = (a, d) => ease(k01((a - d) / 380));
/* Khung trắng viền xanh (biển nhà ga) hiện dần theo q */
function board(g, x, y, w, h, q = 1, c = '#0f7a84') { g.globalAlpha *= k01(q); g.fillStyle = 'rgba(10,20,40,.3)'; g.fillRect(x + 2, y + 3, w, h); g.fillStyle = '#12304a'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); g.fillStyle = '#fbfdff'; g.fillRect(x + 3.5, y + 3.5, w - 7, h - 7); }
function card(g, k, x, y, w, h, s, q, cw) { if (q <= 0) return; g.save(); g.translate(0, (1 - q) * -10); board(g, x - w / 2, y, w, h, q); xe(g, k, x, y + h - 14, cw); txt(g, s, x, y + h - 14, 11.5, '#12304a', w - 8); g.restore(); }
const BAD = [[0, 'FAST'], [7, 'EASY'], [1, 'CHEAP']];
function badges(g, y, qs) { BAD.forEach(([i, s], k) => { const q = qs[k]; if (q <= 0) return; const x = 98 + k * 62; g.save(); board(g, x - 29, y + (1 - q) * 6, 58, 27, q, '#e0a010'); icon(g, i, x - 16, y + 23 + (1 - q) * 6, 18); txt(g, s, x + 9, y + 6 + (1 - q) * 6, 14, '#b01828', 34); g.restore(); }); }
/* Dòng xe chạy thong thả ngang phố, từ phải sang trái */
function traffic(g, t, sp = 0.024) { [['tram', 62, 178], ['taxi', 48, 176], ['bus', 74, 178], ['taxi', 48, 176]].forEach(([k, w, by], i) => { const x = reduceMotion ? 170 + i * 80 : 400 - ((t * sp + i * 130) % 520); xe(g, k, x, by, w, -1, t, true); }); }
const pair = (g, I, t, a, b, o = {}) => { mate(g, 'mina', a[0], a[1], a[2], t, { happy: o.happy, hop: o.hop ? jump(t, 1, o.hop) : 0 }); ken(g, I, b[0], b[1], b[2], t, o.pose || 0, { fl: o.fl, hop: o.hop ? jump(t, 0, o.hop) : 0 }); };
function artTitle(g, I, t, G) { drawBg(g, I, 0); pair(g, I, t, [186, 158, 56], [128, 158, 66], { pose: Math.sin(t / 900) > 0.4 ? 2 : 0, happy: Math.sin(t / 900) < -0.3 }); traffic(g, t); }
/* Cảnh 1: phố Hồng Kông; bốn cách đi lại, vì sao thích tàu điện ngầm, đường kẹt xe */
function artStreet(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); if (G.x === 200) G.x = 14; const mv = G.x < 106; G.x = near(G.x, 106, dt * 0.04);
  const pose = s.bad ? 3 : ok ? 2 : mv && !all ? 4 : all || L === 3 ? 0 : 1, jam = L === 3 && !all;
  if (jam) icon(g, 6, 136, 157, 46);
  pair(g, I, t, [mv && !all ? G.x - 46 : 58, 158, 55], [all ? 106 : G.x, 158, 64], { pose, fl: pose === 1 ? -1 : 1, happy: !!ok || (L === 2 && !all), hop: ok ? 4 : 0 });
  if (!jam) traffic(g, t, all ? 0.02 : 0.026);
  if (!all) {
    if (L === 1) [['taxi', 'BY TAXI', 2350, 40], ['tram', 'BY TRAM', 2950, 34], ['bus', 'BY BUS', 3550, 42], ['tau', 'UNDERGROUND', 4250, 46]].forEach(([k, n, d, w], i) => card(g, k, 76 + i * 57, 20, 53, 44, n, pop(a, d), w));
    if (L === 2) { const q = pop(a, 100); g.save(); board(g, 92, 18, 136, 50, q); xe(g, 'tau', 153, 55, 104); txt(g, 'THE UNDERGROUND', 160, 54, 12, '#12304a', 120); g.restore(); const b = reduceMotion ? 1 : 1 + 0.12 * Math.sin(t / 170); if (a > 700) { g.save(); g.translate(214, 33); g.scale(b, b); txt(g, '♥', 0, -9, 21, '#e0383e', 30); g.restore(); } badges(g, 72, [pop(a, 1850), pop(a, 2500), pop(a, 3000)]); }
    if (L === 3) {   // xe nối đuôi nhau: nhích một chút rồi lại dừng
      const go = reduceMotion ? 0 : Math.floor(a / 1500) * 7 + ease(k01(((a % 1500) - 950) / 450)) * 7, x0 = 330 * (1 - ease(k01(a / 1500))); [['bus', 74, 178, 196], ['taxi', 46, 176, 260], ['tram', 62, 178, 318], ['bus', 74, 178, 392], ['taxi', 46, 176, 456], ['tram', 62, 178, 514]].forEach(([k, w, by, x]) => xe(g, k, x + x0 - go, by, w, -1, t));
      sheet(g, 164, 18, 178, a > 2850 ? [['SO MANY TRAMS AND BUSES!', '#7a3a10', 14], [a > 5000 ? 'STOP... GO... STOP... GO...' : 'CARS CANNOT GO QUICKLY', '#b01828', 16]] : [['SO MANY TRAMS AND BUSES!', '#7a3a10', 15]], a / 500);
      if (!reduceMotion && (a % 1500) < 620 && a > 1400) bubble(g, 178, 118, 'BEEP!', 1, '#b01828');
    }
  }
  if (ask) sheet(g, 164, 18, 176, [['I PREFER THE UNDERGROUND BECAUSE', '#7a3a10', 14], ['IT IS  ? ? ?', '#b01828', 20]], 1);
  if (ok) { confetti(g, t, 34); sheet(g, 164, 18, 170, [['FAST, EASY AND CHEAP!', '#c4202c', 21]], ok / 400); badges(g, 52, [pop(ok, 300), pop(ok, 600), pop(ok, 900)]); }
}
/* Cảnh 2: sân ga; đua tốc độ, tìm xe buýt, so giá tiền */
function artPlatform(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 1); txt(g, 'UNDERGROUND', 160, 29, 12.5, '#12304a', 100);
  const tx = L === 4 && !all ? 218 - 460 * (1 - ease(k01((a - 200) / 2400))) : 218, mv = L === 4 && !all && a < 2300; [0, 1].forEach(k => xe(g, 'tau', tx - k * 187, 134, 192, 1, t, mv));
  if (!all) {
    if (L === 4) {   // đua ba làn: tàu điện ngầm về đích trước
      const q = pop(a, 500); g.save(); board(g, 58, 44, 204, 62, q); for (let y = 0; y < 14; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#12304a' : '#ffffff'; g.fillRect(246 + x * 4, 48 + y * 4, 4, 4); }
      const r = k01((a - 900) / 2100), e = r * r * (3 - 2 * r); [['tau', 40, 1], ['taxi', 28, 0.66], ['bus', 32, 0.5]].forEach(([k, w, v], i) => { g.fillStyle = '#d5dde6'; g.fillRect(62, 65 + i * 18.5, 182, 1.2); xe(g, k, 84 + 140 * e * v, 65 + i * 18.5, w, 1, t, r > 0 && r < 1); }); if (r >= 1) { txt(g, 'QUICKER!', 150, 48, 16, '#c4202c', 90); sparkles(g, t, 224, 57, 16, 7); } g.restore();
    }
    if (L === 5) {
      const q = pop(a, 100); g.save(); board(g, 58, 44, 204, 62, q); [1, 7, 12, 25, 40, 88].forEach((n, i) => { const x = 94 + (i % 3) * 66, y = 72 + (i > 2 ? 28 : 0), p = pop(a, 300 + i * 260); if (p <= 0) return; g.save(); g.globalAlpha *= p; xe(g, 'bus', x, y - 1, 44); g.fillStyle = '#12304a'; g.fillRect(x - 7, y - 13.5, 14, 8.5); txt(g, String(n), x, y - 14, 10.5, '#ffe34a', 13); g.restore(); }); g.restore();
      if (a > 2500) sheet(g, 160, 17, 132, [['WHICH BUS?', '#b01828', 20]], (a - 2500) / 400); marks(g, t, [46], 96);
    }
    if (L === 6) {
      const q = pop(a, 100); g.save(); board(g, 58, 42, 204, 66, q); [['tau', 'UNDERGROUND', 46, 94], ['bus', 'BUS', 38, 160], ['taxi', 'TAXI', 38, 226]].forEach(([k, n, w, x], i) => { const p = pop(a, [2900, 3700, 1500][i]); xe(g, k, x, 93, w); txt(g, n, x, 93, 11, i === 2 ? '#b01828' : '#12304a', 62); if (p > 0) icon(g, i === 2 ? 2 : 1, x, i === 2 ? 78 : 77, (i === 2 ? 31 : 15) * p); if (i) { g.fillStyle = '#d5dde6'; g.fillRect(x - 33.5, 48, 1.2, 54); } }); g.restore();
    }
  }
  if (ask) { sheet(g, 160, 50, 150, [['WHICH ONE IS', '#7a3a10', 14], ['MORE EXPENSIVE?', '#b01828', 22]], 1); }
  if (ok) { g.save(); board(g, 82, 58, 156, 50, pop(ok, 200)); xe(g, 'taxi', 134, 101, 78); icon(g, 2, 204, 104, 40 * pop(ok, 500)); g.restore(); sheet(g, 160, 22, 170, [['TAXI: MORE EXPENSIVE!', '#c4202c', 20]], ok / 400); confetti(g, t, 30); }
  const pose = s.bad ? 3 : ok ? 2 : L === 4 && !all && a < 700 ? 0 : 1; pair(g, I, t, [44, 175, 60], [284, 175, 70], { pose, happy: !!ok || (L === 4 && !all && a > 2900), hop: ok ? 4 : 0 }); if (ask) marks(g, t, [44], 94);
}
/* Cảnh 3: bản đồ tàu điện ngầm (tên ga là tên minh hoạ, vẽ bằng mã) */
const LINE = [['#d0282e', [[80, 42], [122, 42], [160, 63], [204, 63], [240, 63]]], ['#1f63c4', [[80, 90], [122, 90], [160, 63], [198, 40], [240, 40]]], ['#1f8a48', [[160, 63], [160, 92], [204, 92], [240, 92]]]];
const GA = [[80, 42, 'PARK', 80, 28], [122, 42, 'MARKET', 122, 28], [198, 40, 'GARDEN', 200, 26], [240, 40, 'BEACH', 240, 26], [160, 63, 'CITY', 159, 47], [204, 63, 'MUSEUM', 204, 67], [240, 63, 'ZOO', 240, 67], [122, 90, 'HARBOUR', 134, 94], [204, 92, 'SCHOOL', 204, 95.5], [240, 92, 'TEMPLE', 240, 95.5]];   // x, y, tên, chỗ đặt chữ
const WAY = [[80, 90], [122, 90], [160, 63], [204, 63]];
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
function along(g, P, q, c, w) { let r = P.slice(1).reduce((a, p, i) => a + len(P[i], p), 0) * q, e = P[0]; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length && r > 0; i++) { const d = len(P[i - 1], P[i]), k = Math.min(1, r / d); e = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; g.lineTo(e[0], e[1]); r -= d; } g.stroke(); return e; }
function metro(g, t, ql, qn, qw) {
  g.save(); board(g, 58, 10, 204, 100, 1); g.fillStyle = '#cfe8f4'; g.beginPath(); g.moveTo(62, 66); g.quadraticCurveTo(110, 58, 138, 74); g.quadraticCurveTo(180, 84, 258, 74); g.lineTo(258, 82); g.quadraticCurveTo(180, 92, 134, 82); g.quadraticCurveTo(108, 70, 62, 76); g.closePath(); g.fill(); txt(g, 'UNDERGROUND MAP', 160, 13, 13, '#0f7a84', 150);
  LINE.forEach(([c, P]) => along(g, P, ql, c, 4)); if (qw > 0) { const e = along(g, WAY, qw, '#ffd23f', 2.4), b = reduceMotion ? 0 : Math.sin(t / 130) * 1; g.fillStyle = '#12304a'; g.beginPath(); g.arc(e[0], e[1], 4.6 + b, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(e[0], e[1], 3 + b, 0, 7); g.fill(); }
  if (ql >= 1) [[80, 90, ''], ...GA].forEach(([x, y, n, u, v], i) => { g.fillStyle = '#12304a'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = i ? '#ffffff' : '#e0383e'; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); const q = i ? k01(qn * GA.length - i + 1) : 1; if (n && q > 0) { g.save(); g.globalAlpha *= q; txt(g, n, u, v, 10, '#12304a', 46); g.restore(); } }); if (ql >= 1) txt(g, 'YOU ARE HERE', 87, 94, 10, '#c4202c', 46); g.restore();
}
function artMap(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 2); const r = L === 7 && !all; metro(g, t, r ? ease(k01((a - 200) / 1700)) : L < 0 ? 0 : 1, r ? k01((a - 2500) / 1300) : 1, all ? 1 : r ? k01((a - 4000) / 1900) : 0);
  if (ok) fireworks(g, t, G.okT + 200);
  const pose = s.bad ? 3 : ok ? 2 : 1, joy = !!ok || (r && a > 5900); pair(g, I, t, [38, 176, 60], [288, 176, 70], { pose, happy: joy, hop: ok ? 5 : 0 });
  if (r && a > 5900) { icon(g, 7, 86, 172, 33 * pop(a, 5900)); bubble(g, 86, 120, 'IT’S EASY!', (a - 5900) / 300, '#1f8a48'); }
  if (ask) { sheet(g, 160, 46, 150, [['FIND YOUR WAY WITH...', '#7a3a10', 14], ['? ? ?', '#b01828', 20]], 1); marks(g, t, [38], 95); }
  if (ok) { sheet(g, 160, 44, 150, [['GOOD MAPS!', '#c4202c', 23], ['EASY TO FIND YOUR WAY', '#7a3a10', 14]], ok / 400); confetti(g, t, 40); }
}
const ART = [artStreet, artPlatform, artMap];
