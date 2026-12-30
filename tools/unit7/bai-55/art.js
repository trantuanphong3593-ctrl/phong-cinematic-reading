const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Khung chữ trên ảnh nền (toạ độ 320x180): 1 màn hình sân vận động, 2 bảng đèn rạp phim */
const SCR = { 1: [101.5, 20.5, 117.5, 53], 2: [84, 46, 152, 32] };
/* Đồ vật: 0 cúp vàng, 1 phong bì có cánh, 2 bắp rang. Đội: 0 cười nhạo, 1 reo mừng, 2 bạn ở nông trại. Will: 0 đứng, 1 cầm thư, 2 buồn, 3 chạy, 4 chiến thắng */
const prop = (g, i, x, by, h, rot = 0) => frame(g, SPR.prop, 3, i, x, by, h, 1, 0, rot);
const team = (g, i, x, by, h, t, up = 0) => { shadow(g, x, by, h * 0.4); frame(g, SPR.team, 3, i, x, by - (reduceMotion ? 0 : Math.abs(Math.sin(t / 180 + i)) * up), h, 1, breathe(t, i)); };
const will = (g, i, x, by, h, t, o = {}) => { shadow(g, x, by, h * 0.3); frame(g, SPR.will, 5, i, x, by - (o.hop || 0), h, o.flip || 1, i === 3 ? 0 : breathe(t, 5), o.rot || 0); };
/* Bảng áp phích viền xanh lá, vàng, thả xuống theo q (0..1); rows = [[chữ, màu, cỡ]] tự thu vừa bề ngang */
function sheet(g, x, y, w, rows, q = 1) {
  const h = rows.reduce((a, r) => a + r[2] * 0.9, 0) + 9, Y = y - (1 - ease(k01(q))) * 24; g.save(); g.globalAlpha = k01(q * 1.6); g.fillStyle = 'rgba(20,8,20,.35)'; g.fillRect(x - w / 2 + 2, Y + 3, w, h);
  g.fillStyle = '#1f6a3a'; g.fillRect(x - w / 2, Y, w, h); g.fillStyle = '#ffd24a'; g.fillRect(x - w / 2 + 2, Y + 2, w - 4, h - 4); g.fillStyle = '#fff6dc'; g.fillRect(x - w / 2 + 3, Y + 3, w - 6, h - 6);
  g.textAlign = 'center'; g.textBaseline = 'top'; let yy = Y + 4; rows.forEach(([s, c, z]) => { g.font = FONT(z); const m = g.measureText(s).width, f = Math.min(1, (w - 12) / m); g.save(); g.translate(x, yy + (1 - f) * z * 0.4); g.scale(f, f); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); yy += z * 0.9; }); g.restore();
}
/* Bóng lời chúc trên đầu người nói */
function bubble(g, x, y, s, q = 1, c = '#1d2b53') {
  if (q <= 0) return; g.save(); g.globalAlpha = k01(q); g.font = FONT(11.5); const w = g.measureText(s).width + 12, X = Math.max(3, Math.min(W - w - 3, x - w / 2)); g.fillStyle = '#1d2b53'; g.fillRect(X - 1, y - 1, w + 2, 15); g.fillStyle = '#ffffff'; g.fillRect(X, y, w, 13); g.fillStyle = '#1d2b53'; g.fillRect(x - 3, y + 14, 6, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y + 12, 4, 3); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(s, X + w / 2, y + 1); g.restore();
}
/* Chữ sáng trên màn hình / bảng đèn, tự thu vừa khung */
function screen(g, k, rows, q = 1) {
  const [x, y, w, h] = SCR[k], tot = rows.reduce((a, r) => a + r[2] * 0.9, 0); let Y = y + (h - tot) / 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = k01(q); g.textAlign = 'center'; g.textBaseline = 'top';
  rows.forEach(([s, c, z]) => { g.font = FONT(z); const m = g.measureText(s).width, f = Math.min(1, (w - 8) / m); g.save(); g.translate(x + w / 2, Y + (1 - f) * z * 0.4); g.scale(f, f); if (k === 1) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(s, 0.8, 0.8); } g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); Y += z * 0.9; }); g.restore();
}
const heart = (g, x, y, z, c) => { g.fillStyle = c; g.fillRect(x - 2 * z, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x + z / 2, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x - 2 * z, y, 4 * z, z); g.fillRect(x - z, y + z, 2 * z, z); };
const hop = ok => (ok && ok < 1700 && !reduceMotion ? Math.abs(Math.sin(ok / 150)) * 5 : 0);
const state = (t, G) => ({ ok: G.okT ? t - G.okT : 0, ask: G.step === 'ask', bad: G.wrongT && t - G.wrongT < 1500, L: G.ln, a: t - G.lnT });
const pose = s => (s.ok ? 2 : s.bad ? 3 : s.ask ? 1 : 0);
function confetti(g, t, t0) { const c = ['#ffd23f', '#ff5a6a', '#5ac8ff', '#7ee08a', '#ffffff']; for (let k = 0; k < 46; k++) { const v = reduceMotion ? 60 + (k * 31) % 90 : ((t - t0) * (0.05 + (k % 5) * 0.008) - (k * 23) % 160); if (v < 0) continue; const y = v % 190, x = (k * 47 + Math.sin(t / 300 + k) * 8) % 322; g.fillStyle = c[k % 5]; g.fillRect(x, y, 2.4, 1.2 + Math.abs(Math.sin(t / 110 + k)) * 2.6); } }
/* Bướm, phấn hoa bay ở nông trại */
function motes(g, t) { if (reduceMotion) return; for (let k = 0; k < 14; k++) { const q = (t / 7000 + k * 0.137) % 1; g.fillStyle = `rgba(255,248,190,${0.75 * Math.sin(q * 3.14)})`; g.fillRect((k * 53 + Math.sin(t / 900 + k) * 10) % 320, 158 - q * 110, 1.6, 1.6); } [[0, '#ffd23f'], [1, '#ff8fb0']].forEach(([i, c]) => { const x = 130 + i * 70 + Math.sin(t / 1100 + i * 2) * 34, y = 112 + Math.sin(t / 620 + i) * 10, f = Math.abs(Math.sin(t / 90 + i)) * 3; g.fillStyle = c; g.fillRect(x - f, y - 1, f, 2.4); g.fillRect(x + 1, y - 1, f, 2.4); g.fillStyle = '#3a2a1a'; g.fillRect(x, y - 1.4, 1, 3); }); }

function artTitle(g, I, t, G) {
  drawBg(g, I, 0); motes(g, t); const up = reduceMotion ? 0 : Math.abs(Math.sin(t / 320)) * 4, win = Math.sin(t / 1500) > 0;
  ['mina', 'ben'].forEach((k, i) => { const x = i ? 268 : 52; if (!reduceMotion) glow(g, x, 134, 30, '255,235,150', 0.2 + 0.1 * Math.sin(t / 300 + i * 3)); kid(g, k, x, 172, 64, t, { happy: Math.sin(t / 900 + i * 2) > 0.3 }); });
  leo(g, I, 122, 174, 70, t, Math.sin(t / 1300) > 0.55 ? 2 : 0); will(g, win ? 4 : 0, 196, 174, 60, t, { hop: win ? up : 0 });
}
/* Cảnh 1: nông trại. Áp phích phim, Will và các bạn, phong bì có cánh bay tới */
function artFarm(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); motes(g, t);
  const goal = 36; if (G.x === 200) G.x = -16; const mv = Math.abs(G.x - goal) > 0.5; G.x = near(G.x, goal, dt * 0.05);
  const f = all || L >= 3 ? (L === 3 && !all ? ease(k01(a / 700)) : 1) : 0; if (f > 0) { g.save(); g.globalAlpha = f; team(g, 2, 106 - (1 - f) * 26, 170, 84, t, ok || L === 3 ? 4 : 0); g.restore(); }
  const got = L === 4 && a > 2300 || all, W0 = 184, wp = ok ? 4 : got ? 1 : !all && L === 0 ? 4 : 0;
  if (!all && L === 2 || got && !ok) glow(g, W0, 142, 40, '255,240,160', 0.5); will(g, wp, W0, 173, 52, t, { hop: ok ? hop(ok) : !all && L === 0 && !reduceMotion ? Math.abs(Math.sin(t / 220)) * 5 : 0 });
  if (!all && L === 2) sparkles(g, t, W0, 140, 34, 10);
  if (!all && L === 4 && a < 2300) { const q = ease(k01(a / 2200)), x = 330 - q * (330 - W0), y = 40 + q * 78 + (reduceMotion ? 0 : Math.sin(t / 150) * 4); sparkles(g, t, x, y - 10, 16, 6); prop(g, 1, x, y, 26, reduceMotion ? 0 : Math.sin(t / 200) * 0.12); }
  kid(g, G.who, G.x, 172, 62, t, { walk: mv, happy: !!ok || L === 0 || L === 4, hop: hop(ok) }); leo(g, I, 252, 175, 68, t, pose(s));
  if (!all) {
    if (L <= 0) sheet(g, 160, 24, 160, [['GET READY FOR', '#7a3a10', 14], ['WILL THE PIG', '#c4202c', 27]], L < 0 ? 1 : a / 450);
    if (L === 1) { sheet(g, 160, 24, 166, [['ONE OF THE MOST EXCITING', '#7a3a10', 13], ['ANIMATED FILMS', '#c4202c', 20], ['THIS SUMMER', '#1f5f8f', 13]], a / 450); prop(g, 2, 138, 174, 30, reduceMotion ? 0 : Math.sin(t / 200) * 0.05); }
    if (L === 2) sheet(g, 160, 24, 150, [['AN INSPIRING STORY', '#c4202c', 17], ['A SMALL PIG NAMED WILL', '#7a3a10', 13]], a / 450);
    if (L === 3) sheet(g, 160, 24, 166, [['A FARM', '#1f6a3a', 20], ['WITH MANY OTHER ANIMALS', '#7a3a10', 13]], a / 450);
    if (L === 4) { if (a < 5000) sheet(g, 160, 24, 166, [['ONCE-IN-A-LIFETIME', '#c4202c', 18], ['INVITATION', '#1f5f8f', 16]], a / 450); else { sheet(g, 160, 24, 176, [['SPORTS COMPETITION', '#c4202c', 18], ['ONLY THE STRONGEST & FASTEST', '#1f5f8f', 13]], (a - 5000) / 450); prop(g, 0, 214, 174, 30); sparkles(g, t, 214, 158, 18, 6); } }
  }
  if (ask) sheet(g, 160, 26, 130, [['WHERE DOES WILL LIVE?', '#7a3a10', 14], ['? ? ?', '#c4202c', 22]], 1);
  if (ok) sheet(g, 160, 24, 150, [['WILL LIVES', '#7a3a10', 14], ['ON A FARM!', '#1f6a3a', 24]], ok / 400);
}
/* Cảnh 2: sân vận động. Đồng đội cười nhạo, Will buồn, rồi đứng lên chạy hết sức */
function dust(g, x, by, t) { if (reduceMotion) return; for (let k = 0; k < 7; k++) { const u = (t / 420 + k / 7) % 1; g.fillStyle = `rgba(240,210,190,${0.8 * (1 - u)})`; const z = 2 + u * 4; g.fillRect(x - 12 - u * 24 - k, by - u * 8 - (k % 3), z, z * 0.7); } for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 40 - k * 9 - (t / 14 + k * 5) % 12, by - 12 - k * 8, 13, 1.3); } }
function artStadium(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 1);
  if (!reduceMotion) for (let k = 0; k < 10; k++) { const q = Math.sin(t / 130 + k * 5.3); if (q > 0.9) glow(g, (k * 71 + Math.floor(t / 900) * 37) % 320, 84 + (k * 13) % 28, 6, '255,255,255', 0.9); }   // đèn chụp ảnh trên khán đài
  const run = !all && L === 8 || ok > 0 && ok < 2600, x = run ? (ok ? -20 + ease(k01(ok / 2300)) * 116 : (reduceMotion ? 140 : -30 + (a * 0.085) % 380)) : 96;
  const mock = !all && L <= 6, cheer = ok || !all && L === 8;
  team(g, cheer ? 1 : 0, 188, 170, 116, t, mock || cheer ? 4 : 0);
  if (!run) { const w = ok ? 4 : !all && L <= 6 || all && !ok ? 2 : 0; if (!all && L === 7) { glow(g, 96, 148, 36, '255,240,150', 0.6); sparkles(g, t, 96, 146, 28, 10); } will(g, w, 96, 173, 44, t, { hop: ok ? hop(ok - 2600 || 1) : 0 }); if (w === 2 && !reduceMotion && !ask) { const u = (t / 900) % 1; g.fillStyle = '#8fd4ff'; g.fillRect(99, 142 + u * 18, 1.6, 2.6); } }
  if (mock && L >= 5) [['HA HA!', 152, 88, 0], ['HA HA HA!', 214, 78, 700]].forEach(([w, X, Y, d]) => { const u = reduceMotion ? 1 : ((t + d) % 1700) / 1700; if (u < 0.72) bubble(g, X, Y - u * 3, L === 6 && d === 0 ? 'TOO SMALL!' : w, Math.min(1, u * 6), '#c4202c'); });
  if (run) { const up = reduceMotion ? 0 : Math.abs(Math.sin(t / 85)) * 4; dust(g, x, 175, t); will(g, 3, x, 176, 44, t, { hop: up, rot: 0.05 }); }
  kid(g, G.who, 34, 171, 62, t, { happy: !!cheer || L === 7, hop: cheer && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0 }); leo(g, I, 284, 173, 66, t, pose(s));
  const q = a / 350; if (!all) {
    if (L === 5) screen(g, 1, [['TEAMMATES', '#9fd0ff', 16], ['LAUGH AT WILL', '#ff8a8a', 18]], q); if (L === 6) screen(g, 1, [['TOO SMALL', '#ff8a8a', 22], ['TO HELP THE TEAM?', '#ffffff', 15]], q);
    if (L === 7) screen(g, 1, [['WILL DOES NOT', '#ffffff', 17], ['GIVE UP!', '#ffe14d', 27]], q); if (L === 8) screen(g, 1, [['HE TRIES HIS BEST!', '#7ee08a', 18], ['SMALL BUT A WINNER', '#ffffff', 14]], q);
  }
  if (ask) screen(g, 1, [['WHAT DOES WILL DO?', '#ffffff', 16], ['? ? ?', '#ffe14d', 26]]);
  if (ok) { screen(g, 1, [['WINNER!', '#ffe14d', 32]], reduceMotion ? 1 : 0.86 + 0.14 * Math.sin(t / 110)); if (ok > 2300) { prop(g, 0, 126, 176, 28); sparkles(g, t, 126, 162, 16, 8); } confetti(g, t, G.okT); }
}
/* Cảnh 3: đêm công chiếu. Bảng đèn rạp hiện tên phim, nơi chiếu rồi ngày chiếu */
function lights(g, t) { if (reduceMotion) return; const [x, y, w, h] = SCR[2]; for (let i = 0; i < 34; i++) { if ((i + Math.floor(t / 200)) % 3) continue; const n = i % 17, px = x - 2 + (w + 4) * n / 16; glow(g, px, i < 17 ? y - 3.6 : y + h + 3.2, 6, '255,232,150', 0.7); } }
function artCinema(g, I, t, G) {
  const s = state(t, G), { ok, ask, a } = s; drawBg(g, I, 2); lights(g, t); if (ok > 500) fireworks(g, t, G.okT + 500);
  if (!reduceMotion) for (let k = 0; k < 5; k++) if (Math.sin(t / 95 + k * 9.1) > 0.93) glow(g, 40 + k * 60, 150 - (k % 2) * 8, 14, '255,255,255', 0.75);   // đèn máy ảnh
  team(g, 1, 100, 167, 92, t, ok ? 5 : 1.5); team(g, 2, 220, 167, 78, t, ok ? 5 : 1.5); will(g, ok ? 4 : 0, 161, 175, 50, t, { hop: ok && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 6 : 0 });
  kid(g, G.who, 36, 174, 62, t, { happy: !!ok || !ask, hop: ok && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0 }); leo(g, I, 286, 175, 66, t, pose(s));
  if (ok) screen(g, 2, [['IN CINEMAS', '#7a3a10', 14], ['20TH MARCH!', '#c4202c', 24]]); else if (ask) screen(g, 2, [['IN CINEMAS ACROSS THE USA', '#7a3a10', 14], ['ON ? ? ?', '#c4202c', 21]]);
  else if (a < 2600) screen(g, 2, [['WILL THE PIG', '#c4202c', 28]], a / 350); else if (a < 4700) screen(g, 2, [['ON THE BIG SCREEN', '#7a3a10', 15], ['ACROSS THE USA', '#1f5f8f', 20]], (a - 2600) / 300); else screen(g, 2, [['ON', '#7a3a10', 12], ['20TH MARCH', '#c4202c', 25]], (a - 4700) / 300);
  if (ok) confetti(g, t, G.okT);
}
const ART = [artFarm, artStadium, artCinema];
