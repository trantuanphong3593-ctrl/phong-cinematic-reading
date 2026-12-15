/* ========================= TRANH PIXEL BÀI 40 ========================= */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);
const SEA_Y = { def: 96, fb: 118 };   // mép trên mặt biển (ảnh mặc định đo trên ảnh Gemini / tranh tự vẽ)
// Ảnh Gemini: bờ cát chéo từ (132, 100) xuống (0, 160) — sóng chỉ vẽ ở phía biển (bên phải đường bờ)
const SHORE_DEF = y => 132 - (y - 100) * 2.2;
const seaY = I => (isDef(I.phuQuocBeachBg, 'phuQuocBeachBg') ? SEA_Y.def : SEA_Y.fb);
const shoreOf = I => (isDef(I.phuQuocBeachBg, 'phuQuocBeachBg') ? SHORE_DEF : null);

/* --- Bãi biển Phú Quốc (dự phòng): trời xanh, đồi rừng, dừa, bãi cát trắng, biển xanh ngọc --- */
function drawBeach(p) {
  const { R, disc } = p;
  p.sky(0, 100, '#5ab4f0', '#d8f2ff');
  disc(60, 30, 18, 6, '#fff'); disc(78, 27, 12, 5, '#fff'); disc(240, 22, 20, 6, '#fff');
  for (let x = 0; x < W; x += 4) { const h = 26 + Math.sin(x / 40) * 10 + Math.sin(x / 13) * 3; R(x, 100 - h, 4, h, x % 8 ? '#3a8a4a' : '#2e7a40'); }
  p.sky(100, 118, '#f6e8c0', '#e8d4a0');
  p.sky(118, H, '#4ad0d8', '#1a7ab0');
  [[30, 100], [62, 104], [262, 100], [292, 103]].forEach(([x, y]) => { R(x, y - 34, 3, 34, '#8a5a32'); for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.55; for (let d = 2; d < 14; d += 2) R(x + 1 + Math.cos(a) * d, y - 34 + Math.sin(a) * d * 0.6 + d * 0.15, 3, 2, '#3aa84a'); } });
  R(200, 124, 14, 3, '#8a5a32'); R(206, 114, 1, 10, '#6a4a2a'); R(207, 114, 7, 6, '#fff');
}
/* --- Chợ đêm (dự phòng): trời đêm, dãy sạp mái bạt, dây đèn lồng --- */
function drawMarket(p) {
  const { R, disc } = p;
  p.sky(0, 110, '#0a0a2a', '#3a2a5a');
  for (let i = 0; i < 30; i++) R(hash(i, 1) * W, hash(1, i) * 60, 1, 1, '#fff6c0');
  const C = ['#e83a4a', '#f8a020', '#3aa8d8', '#5ab85a', '#c84ad8'];
  for (let i = 0; i < 6; i++) { const x = i * 54 - 4; R(x, 70, 50, 50, '#3a2a2a'); for (let k = 0; k < 5; k++) R(x + k * 10, 62, 10, 10, k % 2 ? '#fff' : C[i % 5]); R(x + 4, 92, 42, 8, '#8a5a32'); for (let k = 0; k < 4; k++) disc(x + 9 + k * 10, 90, 3, 2, C[(i + k) % 5]); }
  for (let x = 0; x < W; x += 16) disc(x + 8, 52 + Math.sin(x / 30) * 4, 3, 3, x % 32 ? '#ffd84a' : '#ff6a4a');
  R(0, 120, W, 60, '#2a2430'); for (let x = 0; x < W; x += 20) R(x, 140, 10, 1, '#4a4050');
}
// Đèn lồng trong ảnh chợ đêm Gemini (đo trên ảnh, khung 320x180) / trong tranh tự vẽ
const LANTERNS_DEF = [[19, 20], [49, 27], [77, 30], [108, 80], [182, 38], [201, 36], [222, 32], [245, 29], [270, 25], [299, 16]];
const LANTERNS_FB = Array.from({ length: 20 }, (_, k) => [k * 16 + 8, 52 + Math.sin((k * 16) / 30) * 4]);
function beachBg(p, I) { if (I.phuQuocBeachBg) cover(p.g, I.phuQuocBeachBg, 0, 0, W, H); else bgDraw(p.g, 'beach', drawBeach); }
function marketBg(p, I) { if (I.nightMarketBg) cover(p.g, I.nightMarketBg, 0, 0, W, H); else bgDraw(p.g, 'market', drawMarket); }
function waves(g, t, y0, shore) {
  if (reduceMotion) return;
  for (let y = y0 + 3; y < H; y += 6) {
    const sp = 10 + (y - y0) * 0.3, off = (t / (1000 - (y - y0) * 4)) * sp % 36, x0 = shore ? Math.max(0, shore(y) + 6) : 0;
    for (let x = -36 + off + (y % 12) * 2; x < W; x += 36) { if (x < x0) continue; g.fillStyle = `rgba(255,255,255,${0.16 + (y - y0) / 320})`; g.fillRect(x, y, 8 + (y - y0) / 7, 1); }
  }
  const s = (Math.sin(t / 900) + 1) / 2;
  if (shore) {   // bọt sóng vỗ theo đường bờ chéo
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * s})`;
    for (let y = 100; y < H; y += 2) g.fillRect(shore(y) + 1 + s * 3, y, 3, 2);
  } else { g.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * s})`; g.fillRect(0, y0 - 1 + s * 2, W, 1); }   // mép sóng vỗ bờ
}
/* --- Ảnh dải N ô bằng nhau; k = ô thứ mấy --- */
function cellS(g, im, n, k, cx, by, h) {
  const cw = im.naturalWidth / n, ch = im.naturalHeight, r = h / ch;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, by - ch * r, cw * r, ch * r); g.imageSmoothingEnabled = false;
}
/* Đồ lặn / bình nước / biển báo sứa (dự phòng) */
function drawGear(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-12, -26, 24, 10, '#2a6ad8'); R(-10, -24, 9, 6, '#bfe8ff'); R(1, -24, 9, 6, '#bfe8ff'); R(10, -30, 3, 14, '#f8c840'); R(-14, -10, 12, 10, '#f8c840'); R(2, -10, 12, 10, '#f8c840'); }
  else if (k === 1) { R(-5, -30, 10, 4, '#2a6ad8'); R(-7, -26, 14, 26, '#bfe8ff'); R(-6, -18, 12, 17, '#5ac0f0'); R(-4, -24, 2, 20, '#fff'); }
  else { R(-1, -14, 2, 14, '#888'); R(-12, -30, 24, 18, '#f8d040'); R(-10, -28, 20, 14, '#f8e070'); R(-5, -26, 10, 5, '#f07ab0'); for (let i = 0; i < 4; i++) R(-4 + i * 3, -21, 1, 5, '#f07ab0'); }
}
function gearS(g, I, k, cx, by, h) { if (I.beachGearSprite) cellS(g, I.beachGearSprite, 3, k, cx, by, h); else drawGear(g, k, cx, by, h); }
/* Mâm hải sản / quà lưu niệm (dự phòng) */
function drawFood(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-20, -8, 40, 8, '#b8864a'); R(-18, -14, 36, 7, '#4ab84a'); R(-14, -20, 10, 7, '#e8402a'); R(-2, -18, 10, 5, '#f8905a'); R(8, -20, 8, 6, '#e8e0c8'); R(-8, -24, 6, 5, '#e8402a'); }
  else { for (let i = 0; i < 7; i++) R(-14 + i * 4, -18 + Math.abs(3 - i), 3, 3, '#fff6f0'); R(-12, -10, 10, 8, '#f0c8a0'); R(2, -10, 8, 8, '#e8a0c0'); R(10, -14, 4, 12, '#8a5a32'); }
}
function foodS(g, I, k, cx, by, h) { if (I.seafoodSouvenirSprite) cellS(g, I.seafoodSouvenirSprite, 2, k, cx, by, h); else drawFood(g, k, cx, by, h); }
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* Dưới nước khi lặn: phủ xanh, tia nắng, bọt khí, cá nhỏ */
function underwater(g, t, a) {
  g.fillStyle = `rgba(10,90,140,${0.55 * a})`; g.fillRect(0, 0, W, H);
  if (reduceMotion) return;
  for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(200,240,255,${0.08 * a})`; g.beginPath(); const x = 40 + k * 80 + Math.sin(t / 900 + k) * 10; g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 40, H); g.lineTo(x + 10, H); g.fill(); }
  for (let k = 0; k < 14; k++) { const q = ((t / 2200) + k / 14) % 1, x = 30 + (k * 23) % 260 + Math.sin(t / 300 + k) * 3; g.strokeStyle = `rgba(255,255,255,${0.7 * a})`; g.beginPath(); g.arc(x, H - q * H, 1.2 + (k % 3), 0, 7); g.stroke(); }
  for (let k = 0; k < 5; k++) { const x = ((t / 30) * (k % 2 ? 1 : -1) + k * 90) % (W + 40), xx = x < -20 ? x + W + 40 : x, y = 60 + k * 18; g.fillStyle = ['#f8a020', '#f8e040', '#f06a8a', '#5ad0f8', '#f8a020'][k]; g.fillRect(xx, y, 8, 4); g.fillRect(xx + (k % 2 ? -3 : 8), y - 1, 3, 6); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Phu Quoc Island', v: 'v1', en: 'Phu Quoc is a large and beautiful island in Vietnam. It has [clear blue waters], [sandy beaches], and [green forests]. Many people visit to enjoy nature, relax, or have fun.', vi: 'Phú Quốc là một hòn đảo lớn và đẹp ở Việt Nam. Đảo có [nước biển trong xanh], [bãi cát] và [rừng xanh]. Nhiều người đến đây để tận hưởng thiên nhiên, thư giãn hoặc vui chơi.' },
  go: { who: 'TripXL', v: 'n0', en: 'Welcome to Phu Quoc! Let’s [plan your trip] with TripXL!', vi: 'Chào mừng đến Phú Quốc! Cùng [lên kế hoạch chuyến đi] với TripXL nhé!' },
  q1: { who: 'Things to do', v: 'n1', en: 'Hold the button to [swim], [dive] and [rest on the beach]!', vi: 'Nhấn giữ nút để [bơi], [lặn] và [nằm nghỉ trên bãi biển]!' },
  a1: { who: 'Things to do', v: 'v2', en: 'There are many things to do, like [swimming], [diving], or [resting on the beach]. The weather is [warm], and the island has a [peaceful] feeling.', vi: 'Có rất nhiều việc để làm như [bơi], [lặn] hoặc [nằm nghỉ trên bãi biển]. Thời tiết [ấm áp] và hòn đảo mang cảm giác [yên bình].' },
  a2: { who: 'Night markets', v: 'v3', en: '[Fresh seafood] is very popular, and people can try different local dishes. Explore [night markets] for delicious seafood and [unique souvenirs].', vi: '[Hải sản tươi] rất được ưa chuộng và mọi người có thể thử nhiều món địa phương. Hãy khám phá [chợ đêm] để thưởng thức hải sản ngon và mua [quà lưu niệm độc đáo].' },
  q2: { who: 'Tips for travellers', v: 'n2', en: 'Tips for travellers! Visiting [temples and villages] — what should you do?', vi: 'Lời khuyên cho du khách! Khi đến [chùa chiền và làng mạc] — em nên làm gì?' },
  w0: { who: 'Gợi ý', v: 'w1', en: 'Not swimwear! [Dress modestly] at temples and villages.', vi: 'Không mặc đồ bơi! Hãy [ăn mặc kín đáo] khi đến chùa và làng.' },
  a3: { who: 'Tip 1 · Local customs', v: 'v4', en: 'Respect [local customs] by [dressing modestly] when visiting temples and villages.', vi: 'Tôn trọng [phong tục địa phương] bằng cách [ăn mặc kín đáo] khi đến chùa chiền và làng mạc.' },
  q3: { who: 'Tips for travellers', v: 'n3', en: 'At the beach in [certain seasons] — what should you do?', vi: 'Ở bãi biển vào [một số mùa nhất định] — em nên làm gì?' },
  w1: { who: 'Gợi ý', v: 'w2', en: 'No! Always follow the [safety guidelines] at beaches.', vi: 'Không được! Luôn tuân theo [hướng dẫn an toàn] ở bãi biển.' },
  a4: { who: 'Tip 2 · Safety', v: 'v5', en: 'Be [cautious of jellyfish] during certain seasons and follow [safety guidelines] at beaches.', vi: 'Hãy [cẩn thận với sứa biển] vào một số mùa và tuân theo [hướng dẫn an toàn] ở bãi biển.' },
  q4: { who: 'Tips for travellers', v: 'n4', en: 'The tropical climate is [humid] — what should you do?', vi: 'Khí hậu nhiệt đới rất [ẩm] — em nên làm gì?' },
  w2: { who: 'Gợi ý', v: 'w3', en: 'No! [Drink plenty of water] in the humid climate.', vi: 'Không được! Hãy [uống nhiều nước] trong khí hậu ẩm.' },
  a5: { who: 'Tip 3 · Climate', v: 'v6', en: 'The tropical climate can be [humid], so [drink plenty of water] while exploring the island.', vi: 'Khí hậu nhiệt đới có thể rất [ẩm], vì vậy hãy [uống nhiều nước] khi khám phá hòn đảo.' },
  fin: { who: 'TripXL postcard', v: 'v7', en: 'This island is full of [hidden beauty] waiting to be discovered. Plan your trip today with TripXL and experience the best of Phu Quoc!', vi: 'Hòn đảo đầy [vẻ đẹp ẩn giấu] đang chờ được khám phá. Hãy lên kế hoạch chuyến đi cùng TripXL và trải nghiệm những điều tuyệt vời nhất của Phú Quốc!' },
  fin2: { who: 'TripXL postcard', v: 'n5', en: 'Great! Your [Phu Quoc trip] is ready. Let’s go to the lesson game!', vi: 'Tuyệt! Chuyến đi [Phú Quốc] của em đã sẵn sàng. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const ACTS = [{ q: 0, en: 'Swimming', icon: '🏊' }, { q: 0.34, en: 'Diving', icon: '🤿' }, { q: 0.67, en: 'Resting on the beach', icon: '🏖️' }];
const TIPS = [
  { place: '🛕 Temples & villages', ok: 'DRESS MODESTLY', bad: 'WEAR SWIMWEAR', ask: 'q2', wrong: 'w0', sub: 'a3', tag: '👕 Dress modestly — respect local customs', gear: -1 },
  { place: '🏖️ At beaches in certain seasons', ok: 'BE CAUTIOUS OF JELLYFISH', bad: 'IGNORE SAFETY GUIDELINES', ask: 'q3', wrong: 'w1', sub: 'a4', tag: '🪼 Be cautious of jellyfish — follow safety guidelines', gear: 2 },
  { place: '☀️ Humid tropical climate', ok: 'DRINK PLENTY OF WATER', bad: 'SKIP WATER ALL DAY', ask: 'q4', wrong: 'w2', sub: 'a5', tag: '💧 Drink plenty of water', gear: 1 }
];
const POSTCARD = [
  { icon: '🏝️', en: 'Nature', vi: 'nước trong xanh, bãi cát, rừng xanh · ấm áp, yên bình' },
  { icon: '🤿', en: 'Things to do', vi: 'bơi, lặn, nằm nghỉ trên bãi biển · khách sạn & khu nghỉ dưỡng' },
  { icon: '🦀', en: 'Night markets', vi: 'hải sản tươi, món địa phương, quà lưu niệm độc đáo' },
  { icon: '🛡️', en: 'Tips for travellers', vi: 'ăn mặc kín đáo · cẩn thận sứa · uống nhiều nước' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, marketT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('dive');   // explore: dive → dived → market → done | tips: 0, 1, 2 → done
  const [tip, setTip] = useState(0);
  const [okTips, setOkTips] = useState([]);
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const [sub, setSub] = useState(SUBS.t1);
  const chain = (list, done) => { let t = 0; list.forEach(s => { later(t, () => say(s)); t += (s.v ? (DUR[s.v] || 1800) : 1500) + 300; }); if (done) later(t, done); };
  const go = useCallback(name => { clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'explore') { g.prog = 0; g.holding = false; g.fullT = 0; g.marketT = 0; setPct(0); setStep('dive'); setLocked(false); chain([SUBS.q1]); }
    if (scene === 'tips') { g.okT = 0; setTip(0); setOkTips([]); setStep('0'); setLocked(false); setWrong(''); chain([SUBS.q2]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin, SUBS.fin2]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, lastT = 0, lastPct = -1, bub = 0, surf = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'explore' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5400);
        bub += dt; if (bub > 380) { bub = 0; Sound.play(g.prog > 0.34 && g.prog < 0.67 ? 'bubble' : 'splash'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) {
          g.holding = false; g.fullT = now; Sound.play('sparkle'); setStep('dived'); setLocked(true);
          chain([SUBS.a1], () => { g.marketT = performance.now(); Sound.play('unlock'); setStep('market'); chain([SUBS.a2], () => { setLocked(false); setStep('done'); }); });
        }
      }
      if (g.prog === 0) lastPct = -1;
      surf += dt; if ((S === 'title') && started.current && surf > 3200) { surf = 0; Sound.play('seaWave'); }
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || (S === 'explore' && !g.marketT) || S === 'tips') {
        ctx.save(); ctx.translate(sh, 0); beachBg(p, I); ctx.restore();
        waves(ctx, now, seaY(I), shoreOf(I)); softClouds(ctx, now, [14, 30, 22], 0.35);
        if (S === 'explore') {
          const q = g.prog, dive = q > 0.34 && q < 0.67 ? Math.min(1, (q - 0.34) / 0.05, (0.67 - q) / 0.05) : 0;
          if (dive > 0) underwater(ctx, now, dive);
          gearS(ctx, I, 0, 290, 172, 26);
          if (g.fullT) sparkles(ctx, now, 160, 100, 50, 10);
        } else if (S === 'tips') {
          ctx.fillStyle = 'rgba(8,20,30,.35)'; ctx.fillRect(0, 0, W, H);
          const T = TIPS[st === 'done' ? 2 : Math.min(2, Number(st) || 0)];
          if (T && T.gear >= 0) { glow(ctx, 270, 130, 40, '255,240,170', 0.35); gearS(ctx, I, T.gear, 270, 168 + (reduceMotion ? 0 : Math.sin(now / 500)), 56); }
          if (g.okT && now - g.okT < 1800) sparkles(ctx, now, 160, 90, 50, 10);
        }
      } else if (S === 'explore') {   // chợ đêm mở khoá
        marketBg(p, I);
        const a = Math.min(1, (now - g.marketT) / 700);
        const LP = isDef(I.nightMarketBg, 'nightMarketBg') ? LANTERNS_DEF : LANTERNS_FB;   // đèn lồng lung linh đúng chỗ đèn trong ảnh
        if (!reduceMotion) LP.forEach(([x, y], k) => { const q = (now / 1200 + k * 0.29) % 1; glow(ctx, x, y, 7 + 3 * Math.sin(q * 6.28), '255,200,110', 0.35); });
        ctx.fillStyle = `rgba(8,6,20,${0.35 * a})`; ctx.fillRect(0, 110, W, H - 110);
        glow(ctx, 110, 140, 44 * a, '255,220,140', 0.45 * a); glow(ctx, 220, 140, 40 * a, '255,200,230', 0.45 * a);
        foodS(ctx, I, 0, 110, 172 - (1 - a) * 8, 56 * a); foodS(ctx, I, 1, 222, 172 - (1 - a) * 8, 50 * a);
        if (!reduceMotion) for (let k = 0; k < 4; k++) { const q = ((now / 1500) + k / 4) % 1; ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; ctx.fillRect(100 + k * 6 + Math.sin(now / 300 + k) * 2, 128 - q * 22, 2, 3); }   // khói hải sản nướng
        sparkles(ctx, now, 166, 140, 70, 8);
      } else if (S === 'finish') {
        marketBg(p, I); ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H);
      }
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; }
        const q = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade));
        ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < q) ctx.fillRect(x, y, 8, 8);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickTip = ok => {
    touch(); if (locked) return; clearLater(); const T = TIPS[tip];
    if (!ok) { G.current.wrongT = performance.now(); setWrong(T.bad); Sound.play('wrong'); say(SUBS[T.wrong]); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setOkTips(o => [...o, tip]); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS[T.sub]], () => {
      setLocked(false);
      if (tip < 2) { setTip(tip + 1); setStep(String(tip + 1)); say(SUBS[TIPS[tip + 1].ask]); } else setStep('done');
    });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-cyan-800 text-white shadow-[inset_-3px_-3px_0_#083344,inset_3px_3px_0_#67e8f9,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const tagS = okTag.replace('absolute ', '');
  const actOn = q => (step === 'dive' ? pct / 100 : 1) >= q;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: lên kế hoạch chuyến đi Phú Quốc — lặn biển, chợ đêm và lời khuyên cho du khách" />
        {scene === 'title' && <div className="absolute left-[14%] right-[14%] top-[6%] bg-black/60 border-4 border-cyan-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#0e7490]" style={{ fontSize: 'min(4.4vw, 34px)' }}>PHU QUOC ISLAND</p>
          <p className="text-cyan-200" style={{ fontSize: 'min(3vw, 22px)' }}>— TRIPXL GUIDE —</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.3vw, 16px)' }} lang="en">🌊 Clear blue waters · 🏖️ Sandy beaches · 🌴 Green forests · 🕊️ Peaceful feeling</p>
        </div>}
        {scene === 'explore' && <div className="absolute left-[3%] top-[4%] flex flex-col gap-1 items-start pointer-events-none font-pixel" data-acts style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          {ACTS.map(a => <span key={a.en} data-act={a.en} data-on={actOn(a.q) ? 1 : 0} className={`px-2 border-2 leading-tight ${actOn(a.q) ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800/80 text-slate-300 border-slate-500'}`}>{a.icon} {a.en}</span>)}
        </div>}
        {scene === 'explore' && (step === 'dive' || step === 'dived') && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={step === 'dive' ? pct : 100} style={{ right: '3%', top: '4%', fontSize: 'min(2.4vw, 17px)' }} lang="en">🤿 EXPLORE · {step === 'dive' ? pct : 100}%</p>}
        {scene === 'explore' && (step === 'market' || step === 'done') && <p className={`${okTag} right-[3%] top-[4%] max-w-[56%]`} data-tag="market" style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">🦀 Night Markets: Fresh seafood & unique souvenirs</p>}
        {scene === 'tips' && <div className="absolute left-[3%] top-[4%] right-[3%] flex flex-col gap-1 items-start pointer-events-none" data-tips>
          <p className={`${tagS} bg-white`} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🧳 TIPS FOR TRAVELLERS · {step === 'done' ? 3 : tip + 1}/3</p>
          {step !== 'done' && <p className={`${tagS} bg-cyan-200 text-cyan-950`} data-place style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">{TIPS[tip].place}</p>}
          {okTips.map(i => <p key={i} className={tagS} data-tag={'tip' + i} style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">✅ {TIPS[i].tag}</p>)}
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] border-4 border-slate-900 shadow-[4px_4px_0_#000] pointer-events-none font-pixel" data-board
            style={{ backgroundImage: 'repeating-linear-gradient(45deg,#0891b2 0 8px,#fffaf0 8px 16px,#f59e0b 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-cyan-800" style={{ fontSize: 'min(3.2vw, 24px)' }} lang="en">📮 Full of hidden beauty</p>
              <p className="text-center leading-none text-amber-700" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">Experience the best of Phu Quoc with TripXL!</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
                {POSTCARD.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b><br /><span className="text-slate-600">{it.vi}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-cyan-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-cyan-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('seaWave'); go('explore'); })}>PLAN YOUR TRIP 🏝️</button>}
          {scene === 'explore' && step === 'dive' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để lặn và khám phá">
              <span className="relative">HOLD TO DIVE & EXPLORE 🤿 · {pct}%</span>
            </button>)}
          {scene === 'explore' && step === 'done' && <button className={gold} onClick={click(() => go('tips'))}>TIPS FOR TRAVELLERS 🧳 ▶</button>}
          {scene === 'tips' && step !== 'done' && !locked && [[TIPS[tip].ok, true], [TIPS[tip].bad, false]].sort((a, b) => (tip % 2 ? (a[1] ? 1 : -1) : (a[1] ? -1 : 1))).map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickTip(ok)}>{label}</button>)}
          {scene === 'tips' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}
