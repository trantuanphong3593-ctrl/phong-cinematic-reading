const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Hình nhỏ: 0 đèn ông sao, 1 voi con, 2 đĩa than, 3 băng cát-xét, 4 bản nhạc, 5 huy chương, 6 nến và hoa trắng, 7 chim bồ câu */
const icon = (g, i, x, by, h, rot = 0, a = 1) => { g.save(); g.globalAlpha *= a; frame(g, SPR.icon, 8, i, x, by, h, 1, 0, rot); g.restore(); };
/* Bảng giấy nâu viền vàng, thả xuống theo q (0..1); rows = [[chữ, màu, cỡ]] tự thu vừa bề ngang */
function sheet(g, x, y, w, rows, q = 1) {
  const h = rows.reduce((a, r) => a + r[2] * 0.9, 0) + 9, Y = y - (1 - ease(k01(q))) * 24; g.save(); g.globalAlpha = k01(q * 1.6); g.fillStyle = 'rgba(20,8,20,.35)'; g.fillRect(x - w / 2 + 2, Y + 3, w, h);
  g.fillStyle = '#5a2a10'; g.fillRect(x - w / 2, Y, w, h); g.fillStyle = '#ffd24a'; g.fillRect(x - w / 2 + 2, Y + 2, w - 4, h - 4); g.fillStyle = '#fff6dc'; g.fillRect(x - w / 2 + 3, Y + 3, w - 6, h - 6);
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
const pop = (a, d) => ease(k01((a - d) / 380));
/* Thẻ giấy viền vàng */
function board(g, x, y, w, h, q = 1, c = '#c89a30', p = '#fff8e6') { g.globalAlpha *= k01(q); g.fillStyle = 'rgba(10,6,20,.4)'; g.fillRect(x + 2, y + 3, w, h); g.fillStyle = '#2c1608'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); g.fillStyle = p; g.fillRect(x + 3.5, y + 3.5, w - 7, h - 7); }
/* Hình có khung, chữ ở dưới */
function card(g, i, x, y, w, h, s, q, z, sub) { if (q <= 0) return; g.save(); g.translate(0, (1 - q) * -8); board(g, x - w / 2, y, w, h, q); icon(g, i, x, y + h - (sub ? 24 : 15), z); txt(g, s, x, y + h - (sub ? 24 : 15), 12.5, '#7a2410', w - 9); if (sub) txt(g, sub, x, y + h - 14, 10.5, '#4a3a2a', w - 9); g.restore(); }
/* Đĩa than quay quanh tâm */
function dia(g, x, y, h, t) { g.save(); g.translate(x, y); g.rotate(reduceMotion ? 0 : t / 1400 % 6.283); icon(g, 2, 0, h / 2, h); g.restore(); }
/* Tờ lịch */
function lich(g, x, y, top, big, sub, q) { if (q <= 0) return; g.save(); g.translate(0, (1 - q) * -8); board(g, x - 42, y, 84, 66, q, '#8a6a30', '#ffffff'); g.fillStyle = '#b0282c'; g.fillRect(x - 38.5, y + 3.5, 77, 16); txt(g, top, x, y + 3.5, 14, '#ffffff', 72); txt(g, big, x, y + 18, 32, '#2c1608', 74); txt(g, sub, x, y + 47, 14, '#7a2410', 74); g.restore(); }
/* Nốt nhạc bay chậm lên từ đàn; mỗi nốt là hình vẽ bằng ô, không phải giai điệu có thật */
function notes(g, t, x, y, n = 6, a = 1) {
  if (reduceMotion) t = 2600; for (let k = 0; k < n; k++) { const q = ((t / 4200 + k / n) % 1), X = x + Math.sin(q * 6 + k * 2) * 12 + q * (k % 2 ? 26 : -12), Y = y - q * 70, z = 1.5; g.save(); g.globalAlpha *= a * Math.sin(q * 3.14); g.fillStyle = ['#ffe58a', '#ffffff', '#ffc46a'][k % 3];
    if (k % 2) { g.fillRect(X - 3 * z, Y + 3 * z, 3 * z, 2 * z); g.fillRect(X - z, Y - 3 * z, z, 7 * z); g.fillRect(X, Y - 3 * z, 2 * z, z); g.fillRect(X + 2 * z, Y - 2 * z, z, 2 * z); } else { g.fillRect(X - 4 * z, Y + 3 * z, 3 * z, 2 * z); g.fillRect(X + z, Y + 2 * z, 3 * z, 2 * z); g.fillRect(X - 2 * z, Y - 3 * z, z, 7 * z); g.fillRect(X + 3 * z, Y - 4 * z, z, 7 * z); g.fillRect(X - 2 * z, Y - 4 * z, 6 * z, 2 * z); } g.restore(); }
}
/* Ngôi sao năm cánh */
function star5(g, x, y, r, c, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.62832, d = i % 2 ? r * 0.42 : r; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fill(); g.restore(); }
/* Ánh sao vàng: bụi sao rơi thật chậm, không nổ, không chớp */
function saoVang(g, t, t0, n = 34) {
  const q0 = k01((t - t0) / 1600), tt = reduceMotion ? 5000 : t; for (let k = 0; k < n; k++) { const v = 0.005 + (k % 5) * 0.0016, y = (k * 53 + tt * v) % 190 - 6, x = (k * 71 + Math.sin(tt / 1500 + k) * 9) % 324 - 2, r = 1.8 + (k % 3) * 1.1; g.save(); g.globalAlpha *= q0 * (0.68 + 0.3 * Math.sin(tt / 700 + k * 1.7)); star5(g, x, y, r, k % 4 ? '#ffe08a' : '#fffbe0', tt / 2600 + k); g.restore(); }
}
/* Đèn ông sao cầm trên tay: cây cầm + đèn đung đưa */
function denSao(g, x, y, h, t, k = 0) { const r = reduceMotion ? 0 : Math.sin(t / 620 + k) * 0.1; glow(g, x, y - h * 0.5, h * 0.85, '255,190,90', 0.32 + (reduceMotion ? 0 : 0.06 * Math.sin(t / 300 + k))); icon(g, 0, x, y, h, r); }
const hai = (g, I, t, m, b, o = {}) => { const hop = k => (o.hop ? jump(t, k, o.hop) : 0); mate(g, 'mina', m[0], m[1], m[2], t, { happy: o.happy, hop: hop(1) }); mate(g, 'ben', b[0], b[1], b[2], t, { happy: o.happy, hop: hop(2.2) }); };
function artTitle(g, I, t, G) { drawBg(g, I, 0); notes(g, t, 78, 74, 6); hai(g, I, t, [131, 160, 52], [246, 160, 52], { happy: true }); host(g, I, 190, 162, 74, t, Math.sin(t / 1500) > 0 ? 0 : 2); dust(g, t, 10); }
const KHUONG = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO'];
/* Cảnh 1: sân khấu; ngày sinh, quê, học nhạc lý, 700 ca khúc */
function artStage(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); notes(g, t, 78, 72, 5, 0.9);
  hai(g, I, t, [38, 170, 54], [74, 172, 54], { happy: !!ok || (L === 4 && !all), hop: ok ? 3 : 0 }); host(g, I, 226, 170, 72, t, s.bad ? 3 : ok ? 4 : all || L === 1 ? 0 : 1);
  if (!all) {
    if (L === 1) { sheet(g, 162, 26, 150, [['PHAM TUYEN', '#b0282c', 27], ['ONE OF THE MOST FAMOUS', '#5a3a20', 13], ['MUSICIANS IN VIET NAM', '#5a3a20', 13]], a / 500); dia(g, 162, 104, 42 * pop(a, 1300), t); }
    if (L === 2) { lich(g, 162, 26, 'JANUARY', '12', '1930', pop(a, 700)); if (a > 2700) sheet(g, 162, 98, 90, [['HA NOI', '#b0282c', 18]], (a - 2700) / 400); }
    if (L === 3) { sheet(g, 162, 30, 140, [['HIS FAMILY CAME FROM', '#5a3a20', 13], ['HAI DUONG PROVINCE', '#b0282c', 18]], a / 500); nha(g, 156, 122, pop(a, 700)); }
    if (L === 4) {   // bảng nhạc lý: gam Do đi lên từng nốt
      const q = pop(a, 1300); g.save(); board(g, 92, 24, 140, 74, q, '#8a5a2a', '#1f4a38'); txt(g, 'MUSIC THEORY', 162, 28, 14, '#ffe98a', 120); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(100, 52 + i * 6, 124, 1); }
      KHUONG.forEach((n, i) => { const p = pop(a, 1700 + i * 230), x = 108 + i * 15.2, y = 79 - i * 3; if (p <= 0) return; g.save(); g.globalAlpha *= p; g.fillStyle = i % 2 ? '#ffd23f' : '#ffffff'; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x + 2, y - 15, 1.4, 14); txt(g, n, x, 82, 10, '#d8f0e0', 14); g.restore(); }); g.restore();
    }
    if (L === 5) { const n = Math.round(700 * ease(k01((a - 1700) / 1500))); if (a < 5400) { sheet(g, 162, 26, 142, [['DURING HIS LONG CAREER', '#5a3a20', 13], ['ABOUT ' + n, '#b0282c', 32], ['SONGS', '#5a3a20', 17]], pop(a, 300)); icon(g, 4, 162, 124, 34 * pop(a, 2400)); } else { card(g, 2, 126, 26, 68, 70, 'REVOLUTIONARY', pop(a, 5450), 40, 'SONGS'); card(g, 0, 198, 26, 68, 70, 'CHILDREN’S', pop(a, 7000), 40, 'SONGS'); } }
  }
  if (ask) { sheet(g, 162, 30, 146, [['HE WROTE ABOUT', '#5a3a20', 14], ['? ? ?  SONGS', '#b0282c', 23]], 1); marks(g, t, [38, 74], 98); }
  if (ok) { sheet(g, 162, 28, 146, [['ABOUT 700 SONGS!', '#b0282c', 23], ['FOR ALL OF US', '#5a3a20', 14]], ok / 400); saoVang(g, t, G.okT, 26); }
}
/* Mái nhà quê vẽ bằng ô */
function nha(g, x, y, q) { if (q <= 0) return; g.save(); g.globalAlpha *= q; const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); }; board(g, x - 48, y - 50, 96, 54, 1, '#c89a30', '#bfe4f0'); R(-44, -10, 88, 10, '#6ab050'); R(-20, -26, 40, 17, '#e8c890'); for (let i = 0; i < 6; i++) R(-26 + i * 2, -27 - i * 2, 52 - i * 4, 2.4, i % 2 ? '#a8482c' : '#8c3820'); R(-4, -20, 9, 11, '#6a3c1c'); R(-15, -20, 7, 6, '#6a3c1c'); R(10, -20, 7, 6, '#6a3c1c'); R(33, -30, 3, 21, '#7a5230'); R(26, -36, 17, 9, '#3f8a48'); R(-37, -27, 3, 18, '#7a5230'); R(-44, -34, 17, 9, '#3f8a48'); g.restore(); }
/* Cảnh 2: đêm Trung thu; lúc nhắc bài Chú voi con thì nền chuyển sang Bản Đôn */
function artMoon(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok, r = L === 7 && !all, bd = r ? Math.min(k01((a - 4700) / 450), 1 - k01((a - 8350) / 450)) : 0; drawBg(g, I, 1);
  const joy = !!ok || L === 8 || L === 7, wk = L === 8 && !all && !reduceMotion ? Math.sin(t / 900) * 10 : 0, y = 170, hp = ok ? 3 : L === 8 && !all ? 2 : 0;
  if (bd < 1) { denSao(g, 68 + wk, y - 24, 36, t, 0); denSao(g, 132 + wk, y - 24, 36, t, 2); hai(g, I, t, [46 + wk, y, 56], [110 + wk, y + 2, 56], { happy: joy, hop: hp }); }
  if (bd > 0) { g.save(); g.globalAlpha = bd; drawBg(g, I, 2); const x = 60 + Math.min(1, Math.max(0, (a - 4700) / 3700)) * 84, b = reduceMotion ? 0 : Math.abs(Math.sin(t / 210)) * 2; shadow(g, x, 168, 26); icon(g, 1, x, 168 - b, 66, reduceMotion ? 0 : Math.sin(t / 210) * 0.03); g.restore(); }
  host(g, I, 270, 172, 78, t, s.bad ? 3 : ok ? 4 : L === 6 && !all && a > 3300 ? 2 : 1);
  if (!all) {
    if (L === 6) { if (a < 3300) sheet(g, 150, 60, 150, [['ABOUT 200 SONGS', '#b0282c', 23], ['FOR KIDS', '#5a3a20', 15]], a / 500); else sheet(g, 150, 60, 170, [['‘MUSICIAN OF CHILDHOOD’', '#b0282c', 20], ['NHẠC SĨ CỦA TUỔI THƠ', '#5a3a20', 13]], (a - 3300) / 450); }
    if (r && a > 1900) { if (a < 4700) sheet(g, 150, 60, 164, [['CHIEC DEN ONG SAO', '#b0282c', 21], ['THE STAR-SHAPED LANTERN', '#5a3a20', 13]], (a - 1900) / 450); else if (a < 8400) sheet(g, 150, 24, 174, [['CHU VOI CON O BAN DON', '#1f6a3a', 19], ['THE LITTLE ELEPHANT IN BAN DON', '#5a3a20', 12]], (a - 4900) / 450); else sheet(g, 150, 60, 130, [['CO VA ME', '#b0282c', 25], ['CÔ VÀ MẸ', '#5a3a20', 13]], (a - 8500) / 450); }
    if (L === 8) sheet(g, 150, 60, 166, [['CHIEC DEN ONG SAO', '#b0282c', 21], ...(a > 3300 ? [['EVERY MID-AUTUMN FESTIVAL', '#5a3a20', 13]] : [['CHILDREN STILL SING IT', '#5a3a20', 13]])], a / 450);
  }
  if (ask) { sheet(g, 150, 58, 168, [['AT THE MID-AUTUMN FESTIVAL,', '#5a3a20', 13], ['WE SING ? ? ?', '#b0282c', 23]], 1); marks(g, t, [46, 110], 96); }
  if (ok) { for (let k = 0; k < 6; k++) { const q = reduceMotion ? 0.4 + k * 0.08 : ((ok / 5200 + k / 6) % 1); g.save(); g.globalAlpha *= Math.min(1, ok / 500) * Math.sin(q * 3.14); icon(g, 0, 22 + k * 40 + Math.sin(q * 5 + k) * 6, 132 - q * 96, 20); g.restore(); } sheet(g, 150, 58, 166, [['CHIEC DEN ONG SAO!', '#b0282c', 23], ['ĐÈN ÔNG SAO, TẾT TRUNG THU', '#5a3a20', 12]], ok / 400); saoVang(g, t, G.okT, 20); }
}
/* Cảnh 3: sân khấu tri ân; đèn dịu lại, nến và hoa trắng, cuối cùng là ánh sao vàng */
function artThanks(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok, end = L === 12 && !all, dim = end ? 0.34 * k01((a - 1400) / 1600) : all ? 0.24 : 0.14; drawBg(g, I, 0); g.fillStyle = `rgba(14,8,34,${dim})`; g.fillRect(0, 0, W, H);
  if (ok) { const q = k01(ok / 1400); [60, 162, 264].forEach((x, i) => { g.fillStyle = `rgba(255,220,130,${0.11 * q})`; g.beginPath(); g.moveTo(x - 8, 0); g.lineTo(x + 8, 0); g.lineTo(x + 52, 180); g.lineTo(x - 52, 180); g.closePath(); g.fill(); }); }
  [[101, 173], [262, 173]].forEach(([x, y], i) => { glow(g, x, y - 22, 26, '255,200,110', 0.3 + (reduceMotion ? 0 : 0.06 * Math.sin(t / 240 + i * 2))); icon(g, 6, x, y, 30); }); if (L === 9 || L === 10 || ok) notes(g, t, 78, 72, 5, 0.9);
  hai(g, I, t, [38, 170, 54], [74, 172, 54], { happy: L === 10 || !!ok }); host(g, I, 226, 170, 72, t, s.bad ? 3 : ok || end ? 2 : 1);
  if (!all) {
    if (L === 9) sheet(g, 162, 26, 184, [['NHU CO BAC TRONG NGAY DAI THANG', '#b0282c', 17], ...(a > 5400 ? [['AS IF UNCLE HO WERE PRESENT ON THE', '#5a3a20', 11.5], ['JOYOUS DAY OF GREAT VICTORY', '#5a3a20', 11.5]] : [['A HISTORICAL SONG', '#5a3a20', 13]])], pop(a, 1800));
    if (L === 10) { if (a < 2700) lich(g, 162, 28, 'HE WROTE IT IN', '1975', 'VIET NAM', pop(a, 300)); else { sheet(g, 162, 30, 150, [['A SYMBOL OF', '#5a3a20', 14], ['JOY AND PEACE', '#b0282c', 25]], (a - 2700) / 450); [[112, 0], [202, 1.6]].forEach(([x, k]) => icon(g, 7, x, 106 + (reduceMotion ? 0 : Math.sin(t / 600 + k) * 4), 32 * pop(a, 3100), 0)); } }
    if (L === 11) { glow(g, 162, 98, 40, '255,214,110', 0.35 * pop(a, 1300)); sheet(g, 162, 24, 164, [['2012', '#b0282c', 25], ['HO CHI MINH PRIZE', '#5a3a20', 17], ['FOR LITERATURE AND ARTS', '#5a3a20', 12]], a / 450); icon(g, 5, 162, 128, 48 * pop(a, 1500)); if (a > 1900) sparkles(g, t, 162, 106, 28, 7); }
    if (end) { if (a < 5200) sheet(g, 162, 34, 146, [['PHAM TUYEN', '#5a3a20', 22], ['1930 – 2026', '#7a2410', 19]], pop(a, 600)); else { sheet(g, 162, 34, 178, [['HIS WONDERFUL MELODIES', '#5a3a20', 15], ['WILL LIVE FOREVER', '#b0282c', 23]], (a - 5200) / 600); saoVang(g, t, G.lnT + 5200, 18); } }
  }
  if (ask) { sheet(g, 162, 28, 156, [['HO CHI MINH PRIZE', '#5a3a20', 16], ['IN  ? ? ?', '#b0282c', 23]], 1); icon(g, 5, 162, 118, 38); }
  if (ok) { sheet(g, 162, 28, 170, [['2012 · HO CHI MINH PRIZE', '#5a3a20', 15], ['THANK YOU, MR. PHAM TUYEN', '#b0282c', 18]], ok / 500); icon(g, 5, 162, 114, 38); saoVang(g, t, G.okT, 46); }
}
const ART = [artStage, artMoon, artThanks];
