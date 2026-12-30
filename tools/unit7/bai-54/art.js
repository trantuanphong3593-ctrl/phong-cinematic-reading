const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Đồ vật: 0 giỏ cá, 1 thuyền buồm nhỏ, 2 bao lì xì, 3 mâm bánh chưng. Dân làng: 0 ông bà chúc Tết, 1 nhóm cổ vũ, 2 nhóm cổ vũ khác. Thuyền đua: 0 đỏ, 1 xanh */
const prop = (g, i, x, by, h, rot = 0) => frame(g, SPR.prop, 4, i, x, by, h, 1, 0, rot);
const folk = (g, i, x, by, h, t, hop = 0) => { shadow(g, x, by, h * 0.42); frame(g, SPR.folk, 3, i, x, by - (reduceMotion ? 0 : Math.abs(Math.sin(t / 190 + i * 1.3)) * hop), h, 1, breathe(t, i * 2)); };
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
/* Mặt nước lấp lánh trong vùng [x0, x1, y0, y1] */
function ripple(g, t, x0, x1, y0, y1, n = 26) {
  if (reduceMotion) return; for (let k = 0; k < n; k++) { const a = Math.sin(t / 420 + k * 1.7); if (a < 0) continue; const y = y0 + ((k * 29) % 100) / 100 * (y1 - y0), w = 4 + (y - y0) / (y1 - y0) * 7, x = x0 + ((k * 53) % 100) / 100 * (x1 - x0 - w) + Math.sin(t / 700 + k) * 2; g.fillStyle = `rgba(255,255,255,${0.5 * a})`; g.fillRect(x, y, w, 1); }
}
const heart = (g, x, y, z, c) => { g.fillStyle = c; g.fillRect(x - 2 * z, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x + z / 2, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x - 2 * z, y, 4 * z, z); g.fillRect(x - z, y + z, 2 * z, z); };
const hop = ok => (ok && ok < 1700 && !reduceMotion ? Math.abs(Math.sin(ok / 150)) * 5 : 0);
const state = (t, G) => ({ ok: G.okT ? t - G.okT : 0, ask: G.step === 'ask', bad: G.wrongT && t - G.wrongT < 1500, L: G.ln, a: t - G.lnT });
const pose = s => (s.ok ? 2 : s.bad ? 3 : s.ask ? 1 : 0);

function artTitle(g, I, t, G) {
  drawBg(g, I, 0); ripple(g, t, 100, 224, 88, 112, 16); const bx = reduceMotion ? 160 : 100 + (t / 60) % 128; g.save(); g.beginPath(); g.rect(106, 60, 112, 60); g.clip(); prop(g, 1, bx, 101, 20, reduceMotion ? 0 : Math.sin(t / 600) * 0.05); g.restore(); petals(g, t);
  ['mina', 'ben'].forEach((k, i) => { const x = i ? 228 : 92; if (!reduceMotion) glow(g, x, 134, 30, '255,235,150', 0.2 + 0.1 * Math.sin(t / 300 + i * 3)); kid(g, k, x, 170, 66, t, { happy: Math.sin(t / 900 + i * 2) > 0.3 }); });
  leo(g, I, 160, 174, 76, t, Math.sin(t / 1300) > 0.55 ? 2 : 0);
}
/* Cảnh 1: sáng Tết ở làng chài. Đi vào làng, ông bà chúc Tết, trao lì xì; lời chúc hiện thành con thuyền và giỏ cá */
function artVillage(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); ripple(g, t, 100, 224, 88, 112, 16);
  if (ok || L === 5 && !ask) { const q = ok ? k01(ok / 4200) : k01(a / 4600); g.save(); g.beginPath(); g.rect(104, 50, 116, 70); g.clip(); prop(g, 1, 96 + q * 118, 99, 26, reduceMotion ? 0 : Math.sin(t / 480) * 0.06); g.restore(); }   // thuyền ra khơi êm ả
  petals(g, t, L === 2 ? 40 : 18);
  const goal = L <= 1 && !all ? 74 : 84; if (G.x === 200) G.x = -16; const mv = Math.abs(G.x - goal) > 0.5; G.x = near(G.x, goal, dt * 0.05);
  const f = all || L >= 3 ? 1 : 0, fq = L === 3 && !all ? ease(k01(a / 700)) : f; if (fq > 0) { g.save(); g.globalAlpha = fq; folk(g, 0, 160 + (1 - fq) * 30, 170, 64, t, ok ? 3 : 0); g.restore(); }
  kid(g, G.who, G.x, 170, 64, t, { walk: mv, happy: !!ok || L === 2 || L === 4, hop: hop(ok) }); leo(g, I, 250, 174, 72, t, pose(s));
  if (!all) {
    if (L === 1) sheet(g, 160, 26, 150, [['A FISHING VILLAGE', '#1f5f8f', 17], ['CENTRAL VIET NAM', '#b01828', 14]], a / 500);
    if (L === 2) { sheet(g, 160, 26, 176, [['TET', '#c4202c', 26], ['THE MOST LONGED-FOR FESTIVAL', '#7a3a10', 13]], a / 500); if (!reduceMotion) [0, 1, 2].forEach(i => { const q = (t / 1700 + i / 3) % 1; g.globalAlpha = 1 - q; heart(g, G.x - 10 + i * 11 + Math.sin(t / 260 + i) * 2, 96 - q * 34, 1.6, '#ff4f7d'); g.globalAlpha = 1; }); }
    if (L === 3) sheet(g, 160, 26, 156, [['VISIT', '#7a3a10', 13], ['RELATIVES & NEIGHBOURS', '#b01828', 15]], a / 500);
    if (L === 4) { bubble(g, G.x, 78, 'HAPPY NEW YEAR!', a / 300, '#b01828'); bubble(g, 176, 62, 'HAPPY NEW YEAR!', (a - 900) / 300, '#1f5f8f'); const q = reduceMotion ? 0.5 : (t / 1500) % 1, e = q * q * (3 - 2 * q); prop(g, 2, 130 - e * 32, 148 - Math.sin(q * 3.14) * 9, 14, reduceMotion ? 0 : Math.sin(t / 200) * 0.3); }
  }
  if (ask) sheet(g, 160, 30, 150, [['THE MOST POPULAR WISH', '#7a3a10', 14], ['? ? ?', '#b01828', 22]], 1);
  if (L === 5 && !ask && !ok || ok) {
    const q = ok ? 1 : k01(a / 500); sheet(g, 160, ok ? 24 : 22, 168, [['SMOOTH & SAFE SAILINGS', '#1f5f8f', 16], ['PLENTIFUL CATCHES', '#b01828', 16]], q);
    const p = ok ? 1 : ease(k01((a - 2600) / 500)); if (p > 0) { g.save(); g.globalAlpha = p; if (ok) glow(g, 206, 160, 34, '255,232,140', 0.6); prop(g, 0, 206, 176 + (1 - p) * 8, 36); g.restore(); if (ok) sparkles(g, t, 206, 156, 24, 10);
      if (!reduceMotion) [0, 1, 2].forEach(i => { const u = (t / 1100 + i / 3) % 1; if (u < 0.75) { const v = u / 0.75; g.save(); g.translate(206 + (i - 1) * 16 * v, 150 - Math.sin(v * 3.14) * 24); g.rotate((v - 0.5) * 2 * (i - 1 || 0.4)); g.fillStyle = '#7fb8d8'; g.fillRect(-4, -1.5, 7, 3); g.fillRect(3, -2.5, 2, 5); g.fillStyle = '#e8f6ff'; g.fillRect(-3, 0.3, 5, 1); g.fillStyle = '#10243a'; g.fillRect(-3, -1, 1, 1); g.restore(); } }); }
  }
}
/* Cảnh 2: mùng Bốn, hội đua thuyền và đấu vật bên sông */
function racer(g, i, x, by, w, t, splash) {   // thuyền đua dập dềnh, bọt nước ở mái chèo và sóng sau lái
  const b = reduceMotion ? 0 : Math.sin(t / 150 + i * 2) * 1.2; g.fillStyle = 'rgba(14,60,84,.28)'; g.beginPath(); g.ellipse(x, by - 1, w * 0.46, 3.4, 0, 0, 7); g.fill();
  frame(g, SPR.boat, 2, i, x, by + b, w, 1, 0, reduceMotion ? 0 : Math.sin(t / 260 + i) * 0.012);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - w * 0.44, by + b * 0.4 - 1, w * 0.88, 1.2); if (!splash || reduceMotion) return;
  for (let k = 0; k < 7; k++) { const q = (t / 420 + k * 0.31 + i * 0.5) % 1, X = x - w * 0.32 + k * w * 0.105; g.fillStyle = `rgba(255,255,255,${0.9 * (1 - q)})`; g.fillRect(X - q * 7, by - 1 - Math.sin(q * 3.14) * 6, 2, 2); }
  for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,255,255,${0.55 - k * 0.1})`; g.fillRect(x - w * 0.48 - 8 - k * 9, by - 1 + (k % 2), 7, 1.2); }
}
function wrestlers(g, x, by, h, t, on) { const q = reduceMotion || !on ? 0 : Math.sin(t / 330); shadow(g, x, by, h * 0.5); frame(g, SPR.wres, 1, 0, x + q * 3, by, h, 1, breathe(t), q * 0.05); if (on && !reduceMotion) for (let k = 0; k < 6; k++) { const u = (t / 700 + k / 6) % 1; g.fillStyle = `rgba(214,176,112,${0.7 * (1 - u)})`; const z = 2 + u * 4; g.fillRect(x + (k - 2.5) * h * 0.17 + (k < 3 ? -u : u) * 8, by - u * 7, z, z * 0.7); } }
function artRace(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok, dflt = isDef(I.boatRaceBg, 'boatRaceBg'); drawBg(g, I, 1); ripple(g, t, 0, 320, 102, 146, 34); petals(g, t, 12);
  const show = all || L === 8;
  if (show) { const v = ok ? 0.075 : 0.04, u = reduceMotion ? 150 : ((t - G.sT) * v) % 520 - 100, u2 = reduceMotion ? 190 : ((t - G.sT) * v * 0.93 + 60) % 520 - 100; racer(g, 1, u2, 120, 108, t, 1); racer(g, 0, u, 140, 132, t, 1); }
  else if (L === 7) { racer(g, 1, 120, 120, 108, t, 0); racer(g, 0, 170, 140, 132, t, 0); }
  if (dflt && (ok || L === 7) && !reduceMotion) { const q = (t / 330) % 1; g.strokeStyle = `rgba(255,214,90,${0.9 * (1 - q)})`; g.lineWidth = 1.6; [0, 0.5].forEach(o => { const r = 10 + ((q + o) % 1) * 20; g.beginPath(); g.arc(264, 141, r, 2.2, 4.1); g.stroke(); }); }   // tiếng trống lan ra
  if (all || L >= 7) { const q = L === 7 && !all ? ease(k01(a / 700)) : 1; g.save(); g.globalAlpha = q; folk(g, 1, 92 - (1 - q) * 40, 172, 50, t, ok ? 6 : 3); g.restore(); }
  if (show) { const q = L === 8 && !all ? ease(k01(a / 600)) : 1; g.save(); g.globalAlpha = q; wrestlers(g, 152, 175, 44, t, 1); g.restore(); }
  kid(g, G.who, 36, 174, 62, t, { happy: !!ok || L >= 7, hop: ok || L === 7 ? Math.abs(Math.sin(t / 180)) * (reduceMotion ? 0 : 4) : 0 }); leo(g, I, 212, 175, 68, t, pose(s));
  if (!all) {
    if (L === 6) { const d = Math.min(4, 1 + Math.floor(a / 750)), z = reduceMotion ? 1 : 1 + 0.18 * Math.max(0, 1 - ((a % 750) / 200)) * (a < 3000 ? 1 : 0); g.save(); g.translate(160, 58); g.scale(z, z); g.translate(-160, -58); sheet(g, 160, 24, 104, [['LUNAR NEW YEAR', '#7a3a10', 13], ['DAY ' + d, '#c4202c', 30]], a / 400); g.restore(); if (d === 4) sparkles(g, t, 160, 48, 54, 10); }
    if (L === 7) sheet(g, 160, 26, 150, [['WATCH & TAKE PART!', '#b01828', 17]], a / 500);
    if (L === 8) sheet(g, 160, 26, 164, [['THE BIGGEST ATTRACTIONS', '#7a3a10', 13], ['WRESTLING + BOAT RACES', '#b01828', 15]], a / 500);
  }
  if (all) { sheet(g, 160, 26, 128, [[ok ? 'SPRING FESTIVALS BEGIN' : 'THE FESTIVALS BEGIN ON', '#7a3a10', 13], [ok ? 'DAY 4!' : 'DAY ?', '#c4202c', 28]], 1); if (ok) sparkles(g, t, 160, 50, 64, 14); }
}
/* Cảnh 3: sân đình hoàng hôn, đèn lồng, mọi người cổ vũ; đúng thì pháo hoa */
const LANT = [[8.5, 53.6, 9], [22, 59, 8], [34.6, 63, 7], [46.5, 65, 6.5], [273.5, 65, 6.5], [285, 63, 7], [298, 59, 8], [311.5, 53.5, 9], [89.8, 101, 6], [106, 102, 6], [139.6, 101.5, 6], [180, 101.5, 6], [214, 101.5, 6], [230, 102, 6]];
function artEvening(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 2);
  if (isDef(I.festivalEveningBg, 'festivalEveningBg')) { const hot = ok || L === 11 ? 1.35 : 1; LANT.forEach(([x, y, r], i) => glow(g, x, y, r * 2.1 * hot, '255,214,120', (reduceMotion ? 0.45 : 0.4 + 0.16 * Math.sin(t / 420 + i * 1.9)) * hot)); }
  petals(g, t, 16); if (ok > 500) fireworks(g, t, G.okT + 500);
  const c = all || L >= 10, q = L === 10 && !all ? ease(k01(a / 700)) : 1;
  if (c) { g.save(); g.globalAlpha = q; folk(g, 2, 112 - (1 - q) * 30, 166, 50, t, ok || L === 10 ? 6 : 2); folk(g, 1, 208 + (1 - q) * 30, 166, 50, t, ok || L === 10 ? 6 : 2); wrestlers(g, 160, 172, 42, t, !all || !!ok); g.restore(); }
  kid(g, G.who, 48, 174, 64, t, { happy: !!ok || L === 10 || L === 11, hop: ok || L === 10 ? Math.abs(Math.sin(t / 170)) * (reduceMotion ? 0 : 5) : 0 }); leo(g, I, 268, 175, 70, t, pose(s));
  if (!all) {
    if (L === 9) { sheet(g, 160, 22, 128, [['GET UP EARLY', '#b01828', 18], ['TO ATTEND THE EVENTS', '#7a3a10', 13]], a / 500); const z = ease(k01((a - 500) / 900)); g.save(); g.fillStyle = '#7a3a10'; g.fillRect(126, 52, 68, 36); g.beginPath(); g.rect(128, 54, 64, 32); g.clip(); for (let i = 0; i < 8; i++) { g.fillStyle = ['#ff9a5a', '#ffa862', '#ffb86c', '#ffc878', '#ffd688', '#ffe29a', '#ffeab0', '#fff0c4'][i]; g.fillRect(128, 54 + i * 4, 64, 4); } glow(g, 160, 84 - z * 16, 26, '255,226,120', 0.8); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(160, 86 - z * 16, 9, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { const u = 3.14 + i * 0.3927 + (reduceMotion ? 0 : Math.sin(t / 500) * 0.1); g.fillRect(160 + Math.cos(u) * 14 - 1, 86 - z * 16 + Math.sin(u) * 14 - 1, 2.4, 2.4); } g.fillStyle = '#4a8a4a'; g.fillRect(128, 82, 64, 4); g.fillStyle = '#6aaa5a'; for (let i = 0; i < 8; i++) g.fillRect(128 + i * 8, 80 + (i % 2), 8, 2); g.restore(); }
    if (L === 10) ['HOORAY!', 'COME ON!', 'GO, GO!'].forEach((w, i) => { const u = reduceMotion ? 1 : (t / 500 + i * 1.1) % 3.3; if (u < 2.2) bubble(g, [112, 208, 160][i], [98, 98, 110][i] - (u < 0.2 ? 0 : 2), w, Math.min(1, u * 5), ['#b01828', '#1f5f8f', '#2f7a3a'][i]); });
    if (L === 11) { sheet(g, 160, 22, 150, [['WARM & JOYFUL', '#b01828', 20], ['ATMOSPHERE', '#7a3a10', 14]], a / 500); if (!reduceMotion) for (let i = 0; i < 9; i++) { const u = (t / 2600 + i / 9) % 1; g.globalAlpha = Math.sin(u * 3.14); heart(g, 24 + i * 34 + Math.sin(t / 400 + i) * 5, 158 - u * 90, 1.5 + (i % 2) * 0.6, i % 2 ? '#ff6b9d' : '#ffb03a'); g.globalAlpha = 1; } }
    if (L === 12) { sheet(g, 160, 18, 160, [['CUSTOMS & TRADITIONS', '#b01828', 17]], a / 400); [[104, 2, 'WISHES'], [160, -1, 'WRESTLING'], [216, -2, 'BOAT RACES']].forEach(([x, k, w], i) => { const u = k01((a - 500 - i * 650) / 350); if (u <= 0) return; g.save(); g.globalAlpha = u; const y = 46 + (1 - ease(u)) * 10; g.fillStyle = '#7a3a10'; g.fillRect(x - 25, y, 50, 40); g.fillStyle = '#ffe9b0'; g.fillRect(x - 23, y + 2, 46, 36); if (k === 2) prop(g, 2, x, y + 28, 24); else if (k === -1) frame(g, SPR.wres, 1, 0, x, y + 29, 26); else frame(g, SPR.boat, 2, 0, x, y + 28, 44); g.font = FONT(10.5); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#5a1a10'; g.fillText(w, x, y + 28); g.restore(); }); }
  }
  if (ask) sheet(g, 160, 24, 140, [['ON THE FESTIVAL DAYS', '#7a3a10', 14], ['? ? ?', '#b01828', 22]], 1);
  if (ok) sheet(g, 160, 22, 140, [['HAPPY NEW YEAR!', '#c4202c', 21]], ok / 400);
}
const ART = [artVillage, artRace, artEvening];
