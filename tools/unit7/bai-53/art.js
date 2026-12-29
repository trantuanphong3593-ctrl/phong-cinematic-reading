/* Khung trống trên ảnh nền (toạ độ 320x180): 0 = bảng phim ở sảnh, 2 = màn chiếu */
/*SCR*/
const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
/* Viết các dòng chữ vừa khít trong khung r: rows = [[chữ, màu, cỡ]], hiện dần theo k (0..1 cho dòng cuối) */
function board(g, r, rows, t, k = 1) {
  const [x, y, w, h] = r, tot = rows.reduce((a, q) => a + q[2] * 0.92, 0); let Y = y + (h - tot) / 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.textAlign = 'center'; g.textBaseline = 'top';
  rows.forEach(([s, c, z], i) => { g.font = FONT(z); const m = g.measureText(s).width, f = Math.min(1, (w - 6) / m), end = i === rows.length - 1; g.save(); g.globalAlpha = end ? k : 1; g.translate(x + w / 2, Y + (1 - f) * z * 0.4 + (end ? (1 - k) * 5 : 0)); g.scale(f, f); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); Y += z * 0.92; });
  g.restore();
}
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
/* Đồ vật: 0 sách phép, 1 đũa phép, 2 bảng gõ phim, 3 bắp rang */
function prop(g, i, x, by, h, rot = 0) { if (okImg(SPR.prop)) frame(g, SPR.prop, 4, i, x, by, h, 1, 0, rot); }
/* Bảng gõ phim đập xuống: q = 0 mở, 1 khép */
function slate(g, x, y, s, q, txt) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#14141c'; g.fillRect(-24, -8, 48, 30); g.fillStyle = '#ffffff'; g.fillRect(-24, 1, 48, 1); g.font = FONT(11); g.textAlign = 'center'; g.fillText(txt, 0, 15);
  g.translate(-24, -8); g.rotate(-0.55 * (1 - q)); g.fillStyle = '#ffffff'; g.fillRect(0, -7, 48, 7); g.fillStyle = '#14141c'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 12 + 2, 0); g.lineTo(i * 12 + 8, 0); g.lineTo(i * 12 + 12, -7); g.lineTo(i * 12 + 6, -7); g.fill(); } g.restore();
}
const clap = (g, t, t0, txt) => { const a = t - t0; if (a > 1500) return; const q = reduceMotion ? 1 : a < 260 ? 0 : Math.min(1, (a - 260) / 90); g.save(); g.globalAlpha = a > 1200 ? (1500 - a) / 300 : 1; slate(g, 160, 128, 1.5, q, txt); g.restore(); };
/* Bóng đèn quanh bảng phim chạy sáng */
function bulbs(g, t) { if (reduceMotion) return; const [x, y, w, h] = SCR[0]; for (let i = 0; i < 22; i++) { if ((i + Math.floor(t / 260)) % 3) continue; const per = 2 * (w + h) + 24, d = i / 22 * per; let px, py; const W1 = w + 6, H1 = h + 6; if (d < W1) { px = x - 3 + d; py = y - 3.5; } else if (d < W1 + H1) { px = x + w + 3.5; py = y - 3 + d - W1; } else if (d < 2 * W1 + H1) { px = x + w + 3 - (d - W1 - H1); py = y + h + 3.5; } else { px = x - 3.5; py = y + h + 3 - (d - 2 * W1 - H1); } glow(g, px, py, 7, '255,230,140', 0.55); } }
function artTitle(g, I, t, G) {
  drawBg(g, I, 0); bulbs(g, t);
  ['mina', 'ben'].forEach((k, i) => { const x = i ? 226 : 94; if (!reduceMotion) glow(g, x, 128, 32, '255,235,150', 0.2 + 0.1 * Math.sin(t / 300 + i * 3)); kid(g, k, x, 160, 60, t, { happy: Math.sin(t / 900 + i * 2) > 0.3 }); });
  leo(g, I, 160, 172, 74, t, Math.sin(t / 1300) > 0.55 ? 2 : 0);
}
/* Cảnh 1: sảnh rạp, từng thông tin phim hiện lên bảng đèn; lúc hỏi thì che tên đạo diễn */
const INFO = [[1, 'MON, APR 20TH', '#ffd97a'], [2, 'KIND: FANTASY', '#8fe0ff'], [3, 'DIRECTOR: CHRIS COLUMBUS', '#ffffff'], [4, 'FILM 1 OF THE SERIES', '#a8f0b0'], [5, 'WITH DANIEL RADCLIFFE', '#ffb0c8']];
function artLobby(g, I, t, G, dt) {
  drawBg(g, I, 0); bulbs(g, t); const ok = G.okT ? t - G.okT : 0, ask = G.step === 'ask', bad = G.wrongT && t - G.wrongT < 1500, n = ask || ok ? 5 : Math.max(0, G.ln);
  const rows = INFO.filter(r => r[0] <= n).map(r => [r[0] === 3 && ask ? 'DIRECTOR: ? ? ?' : r[1], r[0] === 3 && (ask || ok) ? '#ffe14d' : r[2], 12.5]);
  if (rows.length) board(g, SCR[0], rows, t, ask || ok ? 1 : Math.min(1, (t - G.lnT) / 500));
  const goal = G.ln < 3 && !ask && !ok ? 70 + Math.max(0, G.ln) * 8 : 112; if (G.x === 200) G.x = -14; const mv = Math.abs(G.x - goal) > 0.5; G.x = near(G.x, goal, dt * 0.045);
  kid(g, G.who, G.x, 166, 60, t, { walk: mv, happy: !!ok, hop: ok && ok < 1600 && !reduceMotion ? Math.abs(Math.sin(ok / 150)) * 5 : 0 });
  leo(g, I, 238, 170, 70, t, ok ? 2 : bad ? 3 : ask ? 1 : 0); if (!ok) prop(g, 3, 160, 172, 24);
  if (ok) { sparkles(g, t, SCR[0][0] + SCR[0][2] / 2, SCR[0][1] + 28, 60, 12); clap(g, t, G.okT, 'TAKE 1'); }
}
/* Cảnh 2: trong phim, trường phép thuật; sách mở, đũa phép bay, ba điều Harry tìm hiểu */
const LEARN = [['HIMSELF', '🔍', 92], ['HIS FAMILY', '🏡', 160], ['BAD THINGS', '🌩️', 228]];
function artMagic(g, I, t, G) {
  drawBg(g, I, 1); const ok = G.okT ? t - G.okT : 0, ask = G.step === 'ask', bad = G.wrongT && t - G.wrongT < 1500, L = G.ln, a = t - G.lnT, f = reduceMotion ? 0 : Math.sin(t / 600) * 4, R0 = pen(g).R;
  if (!reduceMotion) for (let k = 0; k < 16; k++) { const q = (t / 5200 + k * 0.137) % 1; g.fillStyle = `rgba(255,244,190,${0.8 * Math.sin(q * 3.14)})`; g.fillRect((k * 53 + Math.sin(t / 900 + k) * 8) % 320, 150 - q * 120, 1.6, 1.6); }
  if (L <= 6 && !ask && !ok) { glow(g, 156, 66 + f, 46, '255,230,150', 0.5); prop(g, 0, 156, 92 + f, 50); sparkles(g, t, 156, 60 + f, 34, 8); }
  if (ok) [[97, 66, 26], [29, 59, 18], [276, 66, 18], [160, 128, 24]].forEach(([x, y, r], i) => glow(g, x, y, r * (reduceMotion ? 1 : 1 + 0.2 * Math.sin(t / 180 + i * 2)), '255,235,140', 0.85));   // cửa sổ bừng sáng
  if (L === 7 || ask || ok) { // đũa phép vẫy quanh tay cầm, đầu đũa toả sáng và để lại vệt sao
    const s = ok ? 1.5 : 1, X = 146, Y = 112 + f, turn = q => 0.32 + (reduceMotion ? 0 : Math.sin(q / 420) * 0.3), r = turn(t), tip = (q, h = 80) => [X + Math.sin(turn(q)) * h, Y - Math.cos(turn(q)) * h], [tx, ty] = tip(t);
    glow(g, 156, 74 + f, 54, '150,130,255', 0.4); if (!reduceMotion) for (let i = 1; i < 9; i++) { const [a, b] = tip(t - i * 45); g.fillStyle = `rgba(255,236,150,${0.75 - i * 0.085})`; g.fillRect(a - 1, b - 1 + i * 0.5, 2.6 - i * 0.2, 2.6 - i * 0.2); }
    prop(g, 1, X, Y, 86, r); glow(g, tx, ty, 20 * s, '255,226,120', 0.8); sparkles(g, t, tx, ty, 20 * s, ok ? 18 : 10); }
  if (L === 8 && !ask && !ok) LEARN.forEach(([w, e, x], i) => { const q = Math.max(0, Math.min(1, (a - 1600 - i * 1300) / 420)); if (q <= 0) return; g.save(); g.globalAlpha = q; const y = 78 + (i === 1 ? -8 : 0) + f * (i % 2 ? 1 : -1) * 0.6; R0(x - 30, y - 20, 60, 40, '#fff8e0'); R0(x - 28, y - 18, 56, 36, i === 2 ? '#3a2a5a' : '#2a4a78'); g.textAlign = 'center'; g.font = '17px sans-serif'; g.fillStyle = '#fff'; g.fillText(e, x, y + 3); g.font = FONT(11.5); g.fillText(w, x, y + 14); g.restore(); });
  kid(g, G.who, 66, 168, 60, t, { happy: !!ok || L === 7, hop: ok && ok < 1600 && !reduceMotion ? Math.abs(Math.sin(ok / 150)) * 5 : 0 }); leo(g, I, 252, 171, 68, t, ok ? 2 : bad ? 3 : ask ? 1 : 0);
  R0(0, 0, W, 5, '#000000'); R0(0, 175, W, 5, '#000000');   // hai dải đen: đang ở trong phim
  if (ok) clap(g, t, G.okT, 'TAKE 2');
}
/* Cảnh 3: phòng chiếu, màn hình hiện từng ý trong bài của Mark; chọn đúng thì năm sao và pháo hoa */
const VIEW = { 9: ['A LOT OF', 'GOOD REVIEWS'], 10: ['A MUST-SEE', 'FOR TEENS'], 11: ['STORY: GRIPPING', 'ACTING: EXCELLENT'], 12: ['MUSIC:', 'AMAZING ♪'], 13: ['A LITTLE FRIGHTENING', 'BUT FULL OF ACTION'], 14: ['GO AND SEE IT', 'IF YOU CAN!'], 15: ['POSTED BY MARK', '5.30 P.M.'] };
function star(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, d = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
function artRoom(g, I, t, G) {
  drawBg(g, I, 2); const ok = G.okT ? t - G.okT : 0, ask = G.step === 'ask', bad = G.wrongT && t - G.wrongT < 1500, [x, y, w, h] = SCR[2], L = G.ln, k = Math.min(1, (t - G.lnT) / 450), cx = x + w / 2;
  if (!reduceMotion) { const q = 0.1 + 0.05 * Math.sin(t / 90) * Math.sin(t / 310); glow(g, cx, y + h / 2, 90, '255,250,220', q); }
  const v = ok ? ['INTERESTING AND', 'FULL OF ACTION!'] : ask ? ['MARK THINKS IT IS', '? ? ?'] : VIEW[L], z = Math.min(20, h * 0.26);
  if (v) board(g, [x, y + h * 0.14, w, h * 0.6], [[v[0], '#2a2a48', z], [v[1], ok ? '#b8142c' : '#7a1a8a', z * 1.12]], t, ask || ok ? 1 : k);
  const n = ok ? 5 : ask ? 0 : L >= 9 ? Math.min(5, L - 8) : 0; for (let i = 0; i < 5; i++) { const X = cx + (i - 2) * h * 0.21, Y = y + h * 0.84, on = i < n, pop = on && ok && !reduceMotion ? 1 + 0.25 * Math.max(0, Math.sin(t / 160 - i)) : 1; star(g, X, Y, h * 0.095 * pop + 0.8, '#5a4a30'); star(g, X, Y, h * 0.085 * pop, on ? '#ffc62e' : '#cfc8b8'); }
  if (L === 12 && !ask && !ok && !reduceMotion) { g.font = FONT(15); g.fillStyle = '#ffd97a'; for (let i = 0; i < 5; i++) { const q = (t / 1900 + i / 5) % 1; g.globalAlpha = Math.sin(q * 3.14); g.fillText('♪', x + w * (i + 0.5) / 5 + Math.sin(t / 300 + i) * 4, y + h - q * h * 0.9); } g.globalAlpha = 1; }
  if (L === 13 && !ask && !ok) { g.font = '18px sans-serif'; g.textAlign = 'center'; g.fillText('👻', x + 34 + (reduceMotion ? 0 : Math.sin(t / 200) * 2), y + h * 0.84 + 7); g.fillText('💥', x + w - 34, y + h * 0.84 + 7); g.textAlign = 'start'; }
  if (ok > 500) fireworks(g, t, G.okT + 500);
  kid(g, G.who, 84, 170, 58, t, { happy: !!ok || L === 14, hop: ok && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0 }); if (!ok) prop(g, 3, 118, 174, 24); leo(g, I, 244, 173, 68, t, ok ? 2 : bad ? 3 : ask ? 1 : 0);
  if (ok) clap(g, t, G.okT, 'TAKE 3');
}
const ART = [artLobby, artMagic, artRoom];
