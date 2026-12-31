const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Đồ vật: 0 bao gạo, 1 túi muối, 2 bát cơm, 3 đồng hồ nửa đêm, 4 bao lì xì. Người: 0 bố mẹ, 1 ông bà cầm lì xì. Thú: 0 chó, 1 mèo */
const prop = (g, i, x, by, h, rot = 0) => frame(g, SPR.prop, 5, i, x, by, h, 1, 0, rot);
const folk = (g, i, x, by, h, t, hop = 0) => { shadow(g, x, by, h * 0.42); frame(g, SPR.folk, 2, i, x, by - (reduceMotion ? 0 : Math.abs(Math.sin(t / 190 + i * 1.3)) * hop), h, 1, breathe(t, i * 2)); };
const pet = (g, i, x, by, h, t, hop = 0) => { shadow(g, x, by, h * 0.36); frame(g, SPR.pet, 2, i, x, by - (reduceMotion ? 0 : Math.abs(Math.sin(t / 170 + i)) * hop), h, 1, breathe(t, i * 3)); };
/* Bảng giấy đỏ viền vàng, thả xuống theo q (0..1); rows = [[chữ, màu, cỡ]] tự thu vừa bề ngang */
function sheet(g, x, y, w, rows, q = 1) {
  const h = rows.reduce((a, r) => a + r[2] * 0.9, 0) + 9, Y = y - (1 - ease(k01(q))) * 24; g.save(); g.globalAlpha = k01(q * 1.6); g.fillStyle = 'rgba(20,8,20,.35)'; g.fillRect(x - w / 2 + 2, Y + 3, w, h);
  g.fillStyle = '#c4202c'; g.fillRect(x - w / 2, Y, w, h); g.fillStyle = '#ffd24a'; g.fillRect(x - w / 2 + 2, Y + 2, w - 4, h - 4); g.fillStyle = '#fff6dc'; g.fillRect(x - w / 2 + 3, Y + 3, w - 6, h - 6);
  g.textAlign = 'center'; g.textBaseline = 'top'; let yy = Y + 4; rows.forEach(([s, c, z]) => { g.font = FONT(z); const m = g.measureText(s).width, f = Math.min(1, (w - 12) / m); g.save(); g.translate(x, yy + (1 - f) * z * 0.4); g.scale(f, f); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); yy += z * 0.9; }); g.restore();
}
/* Bóng lời chúc trên đầu người nói */
function bubble(g, x, y, s, q = 1, c = '#1d2b53') {
  if (q <= 0) return; g.save(); g.globalAlpha = k01(q); g.font = FONT(11.5); const w = g.measureText(s).width + 12, X = Math.max(3, Math.min(W - w - 3, x - w / 2)); g.fillStyle = '#1d2b53'; g.fillRect(X - 1, y - 1, w + 2, 15); g.fillStyle = '#ffffff'; g.fillRect(X, y, w, 13); g.fillStyle = '#1d2b53'; g.fillRect(x - 3, y + 14, 6, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y + 12, 4, 3); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(s, X + w / 2, y + 1); g.restore();
}
/* Cánh mai vàng, đào hồng bay */
function petals(g, t, n = 22) {
  if (reduceMotion) n = 8; for (let k = 0; k < n; k++) { const tt = reduceMotion ? 4000 : t, sp = 0.012 + (k % 5) * 0.003, y = (k * 37 + tt * sp) % 190 - 6, x = (k * 61 + Math.sin(tt / 900 + k) * 14 + tt * 0.006) % 330 - 5, z = 1.6 + (k % 3) * 0.6; g.fillStyle = k % 2 ? '#ffd94a' : '#ff9fc0'; g.fillRect(x, y, z, z); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, z / 2, z / 2); }
}
const heart = (g, x, y, z, c) => { g.fillStyle = c; g.fillRect(x - 2 * z, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x + z / 2, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x - 2 * z, y, 4 * z, z); g.fillRect(x - z, y + z, 2 * z, z); };
const hop = ok => (ok && ok < 1700 && !reduceMotion ? Math.abs(Math.sin(ok / 150)) * 5 : 0);
const state = (t, G) => ({ ok: G.okT ? t - G.okT : 0, ask: G.step === 'ask', bad: G.wrongT && t - G.wrongT < 1500, L: G.ln, a: t - G.lnT });
const pose = s => (s.ok ? 2 : s.bad ? 3 : s.ask ? 1 : 0);

/* Giấy màu bay trong đêm giao thừa */
function confetti(g, t, n = 30) {
  if (reduceMotion) n = 10; for (let k = 0; k < n; k++) { const tt = reduceMotion ? 3000 : t, y = (k * 41 + tt * (0.014 + (k % 4) * 0.004)) % 190 - 6, x = (k * 67 + Math.sin(tt / 700 + k) * 10) % 324 - 2; g.fillStyle = ['#ff6b9d', '#ffd23f', '#7dffb0', '#7dc8ff', '#ff9a4d'][k % 5]; g.fillRect(x, y, 1.4 + Math.abs(Math.sin(tt / 240 + k)) * 1.8, 2); }
}
/* Pháo hoa vòm trời: chùm nổ giữa hai dãy nhà cao tầng */
const FWS = [[124, 34, '#ffd23f'], [196, 30, '#ff6b9d'], [160, 58, '#7dffb0'], [108, 62, '#7dc8ff'], [212, 60, '#ff9a4d'], [58, 30, '#c79aff'], [268, 28, '#8af0ff']];
function skyFire(g, t, t0) {
  if (t < t0) return; if (t0) { g.fillStyle = `rgba(8,6,30,${0.22 * Math.min(1, (t - t0) / 500)})`; g.fillRect(0, 0, W, H); }
  FWS.forEach(([x, y, c], k) => { const q = (t - t0) / 1500 - k * 0.17; if (q < 0) return; const p = reduceMotion ? 0.6 : q % 1; if (p < 0.22) { g.fillStyle = '#fff6d0'; g.fillRect(x - 1, 126 - (126 - y) * (p / 0.22), 2, 6); return; }
    const e = (p - 0.22) / 0.78, r = 38 * (1 - (1 - e) * (1 - e) * (1 - e)); g.globalAlpha = Math.max(0, 1 - e * e * e); if (e < 0.4) glow(g, x, y, 28, '255,246,210', 0.55 * (1 - e / 0.4));
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = r * (i % 3 === 0 ? 0.42 : i % 2 ? 1 : 0.72), z = 3.2 - e * 1.4; g.fillStyle = i % 3 === 0 ? '#ffffff' : c; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d + e * e * 9), z, z); } g.globalAlpha = 1; });
}
const BOARD = [[10, 74, 26, '255,120,220'], [40, 86, 22, '140,200,255'], [72, 90, 20, '255,180,200'], [160, 80, 18, '255,214,130'], [230, 100, 20, '180,190,255'], [266, 84, 26, '190,170,255'], [306, 70, 26, '255,200,110']];
function squareBg(g, I, t) {   // bảng đèn nhấp nháy, quả cầu pha lê toả sáng
  drawBg(g, I, 0); if (!isDef(I.timesSquareBg, 'timesSquareBg')) return; const m = reduceMotion ? 0 : 1; BOARD.forEach(([x, y, r, c], i) => { const v = m ? Math.sin(t / 700 + i * 2.4) : 0.5; if (v > 0.25) glow(g, x, y, r * 0.8, c, 0.34 * v); });   // mỗi lúc chỉ vài bảng sáng lên cho nhẹ máy glow(g, 160, 30, 20, '255,246,200', 0.5 + 0.2 * m * Math.sin(t / 260)); if (m) sparkles(g, t, 160, 30, 13, 6);
}
const note = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 4, 3); g.fillRect(x + 3, y - 8, 1.4, 10); g.fillRect(x + 3, y - 8, 4, 2); };
function artTitle(g, I, t, G) {
  squareBg(g, I, t); if (!reduceMotion) skyFire(g, t, 0); confetti(g, t, 24);
  ['mina', 'ben'].forEach((k, i) => { const x = i ? 230 : 90; if (!reduceMotion) glow(g, x, 134, 30, '255,235,150', 0.2 + 0.1 * Math.sin(t / 300 + i * 3)); kid(g, k, x, 171, 68, t, { win: 1, happy: Math.sin(t / 900 + i * 2) > 0.3 }); });
  leo(g, I, 160, 175, 78, t, Math.sin(t / 1300) > 0.55 ? 2 : 0);
}
/* Cảnh 1: đêm giao thừa ở quảng trường. Cả nhà đi tới, đồng hồ đếm 3-2-1, nửa đêm pháo hoa nổ */
function artSquare(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; squareBg(g, I, t); if (G.x === 200) G.x = -34;
  if (ok) skyFire(g, t, G.okT + 200); else if (L === 3 && !ask) skyFire(g, t, 0); else if (L === 2 && !ask) skyFire(g, t, G.lnT + 2700);
  confetti(g, t, L >= 3 || ok ? 44 : 16);
  const mv = G.x < 60; G.x = near(G.x, 60, dt * 0.045); const j = ok || (L === 3 && !ask) ? 6 : 0;
  folk(g, 0, G.x + 62, 170, 66, t, j || (mv ? 2 : 0)); kid(g, G.who, G.x, 173, 60, t, { win: 1, walk: mv, happy: !!ok || L === 3, hop: j && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0 }); leo(g, I, 254, 175, 74, t, pose(s));
  if (!all) {
    if (L === 1) sheet(g, 160, 52, 150, [['WELCOME', '#b01828', 20], ['THE NEW YEAR!', '#7a3a10', 15]], a / 500);
    if (L === 2) {
      const n = 3 - Math.floor(a / 800), z = reduceMotion ? 1 : 1 + 0.35 * Math.max(0, 1 - (a % 800) / 260);
      if (a < 2700 || a < 5200) { const q = k01(a / 300), big = a < 2700; g.save(); g.globalAlpha = big ? q : k01((5200 - a) / 500); glow(g, 190, 103, 40, '255,236,170', 0.5); prop(g, 3, 190, 133, 60, reduceMotion || !big ? 0 : Math.sin(t / 90) * 0.03); g.restore(); }
      if (n > 0 && !reduceMotion) { g.save(); g.translate(112, 76); g.scale(z, z); g.font = FONT(56); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a0a14'; g.fillText(n, 2, 3); g.fillStyle = '#ffe34a'; g.fillText(n, 0, 0); g.restore(); } else sheet(g, 160, a < 5200 ? 30 : 48, 150, [['MIDNIGHT!', '#c4202c', 24], ['FIREWORKS LIGHT UP THE SKY', '#7a3a10', 12.5]], (a - 2400) / 400);
    }
    if (L === 3) { ['HOORAY!', 'HAPPY NEW YEAR!', 'YAY!'].forEach((w, i) => { const u = reduceMotion ? 1 : (t / 520 + i * 1.1) % 3.3; if (u < 2.3) bubble(g, [58, 124, 196][i], [94, 82, 108][i], w, Math.min(1, u * 5), ['#b01828', '#1f5f8f', '#2f7a3a'][i]); }); if (!reduceMotion) for (let i = 0; i < 5; i++) { const q = (t / 1900 + i / 5) % 1; g.globalAlpha = Math.sin(q * 3.14); note(g, 88 + i * 30 + Math.sin(t / 300 + i) * 4, 92 - q * 46, ['#ffe34a', '#ff8fb8', '#8af0ff'][i % 3]); g.globalAlpha = 1; } }
  }
  if (ask) sheet(g, 160, 50, 140, [['AT MIDNIGHT...', '#7a3a10', 15], ['? ? ?', '#b01828', 22]], 1);
  if (ok) sheet(g, 160, 50, 150, [['HAPPY NEW YEAR!', '#c4202c', 21]], ok / 400);
}
/* Cảnh 2: mùng 1 ở nhà ông bà. Mặc áo dài, chúc Tết, nhận lì xì rồi đi chơi */
const balloon = (g, x, y, c) => { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 0.4, y + 9, 0.9, 17); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 7, 9, 0, 0, 7); g.fill(); g.fillRect(x - 1.5, y + 8, 3, 2.5); g.fillStyle = 'rgba(255,255,255,.65)'; g.fillRect(x - 3.5, y - 5, 2.4, 3.6); };
function kite(g, x, y, t) { const r = reduceMotion ? 0 : Math.sin(t / 500) * 0.2; g.save(); g.translate(x, y); g.rotate(0.35 + r); [['#ffd23f', 0, -13, -10, 0], ['#ff5a5a', 0, -13, 10, 0], ['#4ab0ff', 0, 15, -10, 0], ['#5ad07a', 0, 15, 10, 0]].forEach(([c, a, b, e, f]) => { g.fillStyle = c; g.beginPath(); g.moveTo(a, b); g.lineTo(e, f); g.lineTo(0, 0); g.fill(); }); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#ff5a5a' : '#ffd23f'; g.fillRect(-2 + Math.sin(t / 200 + i) * 2.5, 17 + i * 4, 4, 2); } g.restore(); }
function artHome(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 1); petals(g, t, 22); const out = L === 6 && !all, goal = out ? 118 : 92; if (G.x === 200) G.x = -18;
  const mv = Math.abs(G.x - goal) > 0.5; G.x = near(G.x, goal, dt * (out ? 0.03 : 0.05)); const gp = L >= 5 || all ? 1 : 0.0, q5 = L === 5 && !all ? ease(k01(a / 600)) : gp;
  if (out) { [[36, 62, '#ff5a7a'], [54, 48, '#ffd23f'], [286, 58, '#5ab8ff'], [268, 44, '#7ae08a']].forEach(([x, y, c], i) => balloon(g, x + (reduceMotion ? 0 : Math.sin(t / 700 + i) * 3), y + (reduceMotion ? 0 : Math.sin(t / 520 + i * 2) * 4), c)); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(G.x + 12, 130); g.quadraticCurveTo(168, 110, 206, 78); g.stroke(); kite(g, 206, 74, t); }
  if (q5 > 0) { g.save(); g.globalAlpha = q5; folk(g, 1, 176 + (1 - q5) * 16, 168, 68, t, ok ? 3 : 0); g.restore(); }
  kid(g, G.who, G.x, 173, 64, t, { walk: mv, happy: !!ok || L >= 5, hop: ok || (out && !mv) ? Math.abs(Math.sin(t / 170)) * (reduceMotion ? 0 : 5) : 0 }); leo(g, I, 254, 175, 74, t, pose(s));
  if (!all) {
    if (L === 4) { sheet(g, 160, 26, 160, [['NEW YEAR’S DAY', '#c4202c', 20], ['WE DRESS BEAUTIFULLY', '#7a3a10', 14]], a / 500); if (!reduceMotion) sparkles(g, t, G.x, 140, 30, 10); }
    if (L === 5) { bubble(g, G.x, 86, 'HAPPY NEW YEAR!', a / 300, '#b01828'); if (a > 1700) bubble(g, 186, 74, 'LUCKY MONEY FOR YOU!', (a - 1700) / 300, '#2f6a3a'); if (a > 1500) { const q = reduceMotion ? 0.5 : (t / 1500) % 1, e = q * q * (3 - 2 * q); prop(g, 4, 154 - e * 46, 146 - Math.sin(q * 3.14) * 10, 17, reduceMotion ? 0 : Math.sin(t / 200) * 0.3); } }
    if (out) sheet(g, 160, 24, 150, [['A DAY FULL OF FUN!', '#b01828', 19]], a / 500);
  }
  if (ask) sheet(g, 160, 26, 164, [['OUR GRANDPARENTS GIVE US', '#7a3a10', 14], ['? ? ?', '#b01828', 22]], 1);
  if (ok) { sheet(g, 160, 26, 130, [['LUCKY MONEY!', '#c4202c', 23]], ok / 400); for (let i = 0; i < 9; i++) { const u = reduceMotion ? 0.5 : (t / 2600 + i * 0.37) % 1; prop(g, 4, 16 + i * 36 + (reduceMotion ? 0 : Math.sin(t / 380 + i) * 6), u * 200 - 10, 15, reduceMotion ? 0 : Math.sin(t / 260 + i * 2) * 0.5); } sparkles(g, t, 160, 40, 70, 12); }
}
/* Cảnh 3: góc chợ quê chiều Tết. Gạo và muối, chó và mèo; đúng thì pháo hoa */
const LANT = [[27.8, 14, 9], [49.4, 23, 9], [69, 28.5, 8], [86, 33, 7.5], [123, 38, 6.5], [143, 42, 6.5], [161.5, 45, 6.5], [181, 45.5, 6.5], [200, 45, 6.5], [243.5, 38.6, 7.5], [260, 34.4, 7.5], [278, 28.5, 8], [301, 17, 9], [45.5, 88.8, 7], [83.8, 92.5, 7]];
/* Thẻ phong tục: món đồ và lời cầu mong */
function card(g, x, y, w, top, i, i2, bot, q) {
  if (q <= 0) return; const e = ease(k01(q)); g.save(); g.globalAlpha = k01(q * 1.5); g.translate(x, y + (1 - e) * 14); g.fillStyle = 'rgba(20,8,20,.4)'; g.fillRect(-w / 2 + 2, 3, w, 76); g.fillStyle = '#c4202c'; g.fillRect(-w / 2, 0, w, 76); g.fillStyle = '#ffd24a'; g.fillRect(-w / 2 + 2, 2, w - 4, 72); g.fillStyle = '#fff6dc'; g.fillRect(-w / 2 + 3, 3, w - 6, 70);
  g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#7a3a10'; g.font = FONT(14); g.fillText(top, 0, 4); if (i2 == null) prop(g, i, 0, 59, 40); else { prop(g, i, -w * 0.2, 59, 38); prop(g, i2, w * 0.22, 58, 30); } g.fillStyle = '#b01828'; g.font = FONT(14); g.fillText(bot, 0, 59); g.restore();
}
const tick = (g, x, y, ok) => { g.fillStyle = '#ffffff'; g.fillRect(x - 9, y - 9, 18, 18); g.fillStyle = ok ? '#1f9a4a' : '#d0282e'; g.fillRect(x - 7.5, y - 7.5, 15, 15); g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.beginPath(); if (ok) { g.moveTo(x - 4.5, y); g.lineTo(x - 1, y + 3.8); g.lineTo(x + 5, y - 4); } else { g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); } g.stroke(); };
function artLane(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 2);
  if (isDef(I.tetCustomsBg, 'tetCustomsBg')) LANT.forEach(([x, y, r], i) => glow(g, x, y, r * 2.1 * (ok ? 1.3 : 1), '255,214,120', reduceMotion ? 0.4 : 0.36 + 0.16 * Math.sin(t / 420 + i * 1.9)));
  petals(g, t, 14); if (ok > 400) skyFire(g, t, G.okT + 400);
  const pets = L >= 9 || all, hp = ok ? 5 : 0;
  if (!pets) { if (L === 7) folk(g, 0, 132, 168, 66, t, 0); }
  else { const q = L === 9 && !all ? ease(k01(a / 600)) : 1, cat = L === 10 || all; g.save(); g.globalAlpha = q; pet(g, 0, cat ? 122 : 128, 170, 48, t, hp || (L === 9 ? 3 : 0)); pet(g, 1, cat ? 186 : 192, 170, cat ? 50 : 44, t, hp); g.restore(); if (L === 9 && !all) { const u = ease(k01((a - 700) / 300)), v = ease(k01((a - 1900) / 300)); if (u > 0) { tick(g, 128, 108, 1); } if (v > 0) tick(g, 192, 112, 0); } }
  kid(g, G.who, 58, 173, 62, t, { happy: !!ok || L === 9, hop: ok ? Math.abs(Math.sin(t / 170)) * (reduceMotion ? 0 : 5) : 0 }); leo(g, I, 264, 175, 72, t, pose(s));
  if (!all) {
    if (L === 7) sheet(g, 160, 52, 136, [['TET CUSTOMS', '#b01828', 22]], a / 500);
    if (L === 8) { card(g, 118, 54, 78, 'GIVE RICE', 0, 2, 'ENOUGH FOOD', a / 500); card(g, 204, 54, 78, 'BUY SALT', 1, null, 'GOOD LUCK', (a - 2300) / 500); if (a > 2900) sparkles(g, t, 204, 92, 34, 8); }
    if (L === 9) sheet(g, 160, 52, 136, [['LUCKY ANIMALS?', '#b01828', 20]], a / 500);
    if (L === 10) { bubble(g, 186, 100, 'MEO... MEO...', a / 250, '#5a5a6a'); sheet(g, 160, 46, 150, [['“MEO” ~ “NGHÈO”', '#b01828', 21], ['NGHÈO = POOR', '#7a3a10', 15]], (a - 900) / 450); }
  }
  if (ask) { sheet(g, 160, 48, 156, [['WHY AREN’T CATS LUCKY?', '#7a3a10', 14], ['? ? ?', '#b01828', 22]], 1); bubble(g, 186, 102, '?', 1, '#b01828'); }
  if (ok) sheet(g, 160, 48, 150, [['HAPPY NEW YEAR!', '#c4202c', 21]], ok / 400);
}
const ART = [artSquare, artHome, artLane];
