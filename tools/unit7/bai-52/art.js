/* Màn chào: Leo ở giữa, Mina và Ben hai bên; người được chọn sáng lên */
function artTitle(g, I, t, G) {
  drawBg(g, I, 0); const w = G.step === 'title' ? '' : G.who;
  ['mina', 'ben'].forEach((k, i) => { const x = i ? 236 : 84; if (!reduceMotion) glow(g, x, 118, 34, '255,235,150', 0.22 + 0.12 * Math.sin(t / 300 + i * 3)); kid(g, k, x, 145, 60, t, { happy: Math.sin(t / 900 + i * 2) > 0.3 }); });
  leo(g, I, 160, 166, 82, t, Math.sin(t / 1300) > 0.55 ? 2 : 0);
}
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
/* Cảnh 1: đi trên vỉa hè, tới vạch kẻ thì dừng vì đèn đỏ; chọn đúng → đèn xanh, xe dừng, bạn nhỏ qua đường */
function artWalk(g, I, t, G, dt) {
  drawBg(g, I, 0); const ok = G.okT ? t - G.okT : 0, green = ok > 300, ask = G.step === 'ask', bad = G.wrongT && t - G.wrongT < 1500;
  walkLight(g, 160, 146, green, t);
  const goal = { 1: 236, 2: 236, 4: 236, 5: 186, 6: 104, 7: 104 }[G.ln] || (G.ln < 0 ? 236 : 104); if (G.x === 200) G.x = 236; const moving = !ok && Math.abs(G.x - goal) > 0.5; G.x = ok ? 104 : near(G.x, goal, dt * 0.034);
  /* làn gần: ô tô chạy sang phải khi đèn đỏ; đèn xanh thì dừng trước vạch */
  if (G.carN !== G.sT) { G.carN = G.sT; G.carX = -70; } const HOLD = 12;
  if (!green) { G.carX += dt * 0.085; if (G.carX > 400) G.carX = -80 - Math.random() * 120; } else if (G.carX <= HOLD) G.carX = Math.min(HOLD, G.carX + dt * 0.1); else { G.carX += dt * 0.2; if (G.carX > 400) G.carX = -80; }
  const run = !green || G.carX !== HOLD;
  const cross = ok > 1100 ? Math.min(1, (ok - 1100) / 2600) : 0, look = G.ln === 4 && !moving, x = G.x - cross * 10, by = 145 + cross * 60, h = 47 + cross * 20;   // đi hết sang vỉa hè bên này
  const me = () => { kid(g, G.who, x, by, h, t, { walk: moving || (cross > 0 && cross < 1), flip: moving ? -1 : look && Math.sin(t / 420) > 0 ? -1 : 1, happy: green, hop: bad && !reduceMotion ? Math.abs(Math.sin(t / 90)) * 3 : 0 });
    if (look) { g.fillStyle = '#ffffff'; g.font = 'bold 13px VT323, monospace'; g.fillText(Math.sin(t / 420) > 0 ? '👀 ◀' : '▶ 👀', x - 14, by - h - 4); } };
  leo(g, I, 278, 146, 58, t, green ? 2 : bad ? 3 : ask || G.ln === 7 ? 1 : 0, -1);
  if (cross > 0.45) { drive(g, SPR.car, G.carX, 177, 46, 1, run, t); me(); } else { me(); drive(g, SPR.car, G.carX, 177, 46, 1, run, t); }
  if (green && cross >= 1) sparkles(g, t, x, by - 26, 26, 8);
}
/* Cảnh 2: đạp xe trong làn riêng, nền trôi; tới ngã rẽ thì dừng; chọn đúng → đưa tay xin đường rồi rẽ */
function artBike(g, I, t, G, dt) {
  const ok = G.okT ? t - G.okT : 0, ask = G.step === 'ask', bad = G.wrongT && t - G.wrongT < 1500, ride = G.step === 'read' || (ok > 2600);
  const v = ride && !reduceMotion ? 0.045 : 0; G.off2 = (G.off2 || 0) + dt * v; drawBg(g, I, 1, G.off2);
  const sig = G.ln === 11 && !ask && !bad ? t - G.lnT > 500 : ok > 200 && ok < 2600, i = (G.who === 'ben' ? 2 : 0) + (sig ? 1 : 0), x = 132, by = 170, bob = ride && !reduceMotion ? Math.sin(t / 110) * 0.8 : 0;
  leo(g, I, 270, 143 - (ride && !reduceMotion ? Math.abs(Math.sin(t / 130)) * 2.5 : 0), 58, t, ok ? 2 : bad ? 3 : ask ? 1 : 0, -1);   // Leo chạy theo trên vỉa hè
  shadow(g, x, by, 34); frame(g, SPR.bike, 4, i, x, by + bob, 82, 1, 0, bad ? Math.sin(t / 60) * 0.05 : 0);
  if (ride && !reduceMotion) [-18.5, 18.3].forEach(wx => { const r = 7, a = t / 90; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.7; g.beginPath(); for (let k = 0; k < 3; k++) { const q = a + k * 1.047; g.moveTo(x + wx - Math.cos(q) * r, by + bob - 11.4 - Math.sin(q) * r); g.lineTo(x + wx + Math.cos(q) * r, by + bob - 11.4 + Math.sin(q) * r); } g.stroke(); });   // nan hoa quay
  if (ride && !reduceMotion) for (let k = 0; k < 5; k++) { const q = (t / 420 + k * 0.37) % 1; g.fillStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; g.fillRect(x - 46 - q * 60, 118 + k * 11, 14, 1.5); }
  if (sig) { const a = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(t / 150); g.globalAlpha = a; g.fillStyle = '#ffd23f'; const X = x - 62, Y = 112; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 14, Y - 10); g.lineTo(X + 14, Y - 4); g.lineTo(X + 28, Y - 4); g.lineTo(X + 28, Y + 4); g.lineTo(X + 14, Y + 4); g.lineTo(X + 14, Y + 10); g.fill(); g.globalAlpha = 1; }
  if ((G.ln === 9 || G.ln === 10) && !ask && !ok) sparkles(g, t, x + (G.ln === 9 ? 20 : 2), by - (G.ln === 9 ? 46 : 72), 13, 6);
}
/* Cảnh 3: đứng trên vỉa hè phía trước. Ô tô chạy qua (thắt dây an toàn); xe buýt tới từ bên trái, dừng hẳn, bạn nhỏ lên cửa trước, pháo hoa */
function artBus(g, I, t, G, dt) {
  drawBg(g, I, 2); const ok = G.okT ? t - G.okT : 0, ask = G.step === 'ask', bad = G.wrongT && t - G.wrongT < 1500, STOP = 134, BY = 147, BH = 80, DOOR = 80, OUT = -112;
  if (G.busN !== G.sT) { G.busN = G.sT; G.bx = OUT; G.cx = -60; G.stopT = 0; G.ask3 = 0; }
  if (G.ln === 14 && !ask) G.cx = Math.min(G.cx + dt * 0.075, 400); else if (G.cx < 390) G.cx += dt * 0.16;
  let mv = false; const to = v => { const n = near(G.bx, STOP, dt * v); mv = n !== G.bx; G.bx = n; };
  if (G.ln >= 15 && !ask && !ok) to(0.1);   // câu 15: xe tới rồi dừng hẳn
  if (ask) { if (!G.ask3) { G.ask3 = 1; G.bx = OUT; } if (reduceMotion) G.bx = 0; else { G.bx += dt * 0.026; if (G.bx > 62) G.bx = OUT; } mv = true; }
  if (ok) { to(0.11); if (!mv && !G.stopT) { G.stopT = t; Sound.play('bell'); } }
  const st = G.stopT ? t - G.stopT : 0, up = Math.min(1, st / 1500), x = 214, by = 172 - up * 24, h = 58 - up * 8;
  if (st > 300) fireworks(g, t, G.stopT + 300);
  drive(g, SPR.car, G.cx, BY, 52, 1, true, t); if (G.ln === 14 && G.cx > 0 && G.cx < 330) sparkles(g, t, G.cx + 2, BY - 34, 20, 7);
  if (mv) puffs(g, G.bx - 108, BY - 6, t); drive(g, SPR.bus, G.bx, BY, BH, 1, mv, t);
  if (G.ln === 16 && !ask && !ok && !mv) { const q = reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(t / 200); g.globalAlpha = q; g.font = '15px VT323, monospace'; g.fillText('🤫', G.bx + 84, BY - BH - 3); g.globalAlpha = 1; }
  if (G.ln === 17 && !ask && !ok) { g.font = '15px VT323, monospace'; g.fillText('🙅', G.bx - 10, BY - BH - 3); }
  if (up < 1) { g.save(); g.globalAlpha = up > 0.75 ? 1 - (up - 0.75) / 0.25 : 1; kid(g, G.who, x, by, h, t, { walk: up > 0, happy: !!ok || G.ln === 14, hop: bad && !reduceMotion ? Math.abs(Math.sin(t / 90)) * 3 : 0 }); g.restore(); }
  else if (st > 1500) {   // đã ngồi trong xe: thấy bạn nhỏ vẫy sau cửa kính
    const bw = BH * 448 / 170, l = G.bx - bw / 2; g.save(); g.beginPath(); g.rect(l + bw * 0.563, BY - BH * 0.812, bw * 0.25, BH * 0.33); g.clip(); kid(g, G.who, l + bw * 0.655, BY - BH + 62, 50, t, { happy: true }); const cx = l + bw * 0.655, cy = BY - BH + 62; g.strokeStyle = '#2b2b38'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx + 6, cy - 27); g.lineTo(cx - 5, cy - 15); g.stroke(); g.fillStyle = 'rgba(190,230,255,.22)'; g.fillRect(l, BY - BH, bw, BH); g.restore(); }
  leo(g, I, 284, 173, 64, t, ok ? 2 : bad ? 3 : ask || G.ln === 16 ? 1 : 0, -1);
}
const ART = [artWalk, artBike, artBus];
